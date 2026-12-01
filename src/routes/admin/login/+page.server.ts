import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
import { loginSchema } from '$lib/validation/auth';
import { verifyPassword } from '$lib/server/auth/password';
import { createSession, setSessionCookie } from '$lib/server/auth/session';
import { verifyTotp } from '$lib/server/auth/totp';
import { isRateLimited, recordLoginAttempt } from '$lib/server/auth/rateLimit';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(303, '/admin');
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress, url }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = loginSchema.safeParse({ ...formData, remember: formData.remember === 'on' });

		if (!parsed.success) {
			return fail(400, { message: 'Enter a valid email and password.', email: formData.email });
		}

		const { email, password, code } = parsed.data;
		const identifier = `${email}:${getClientAddress()}`;

		if (await isRateLimited(identifier)) {
			return fail(429, {
				message: 'Too many login attempts. Please wait 15 minutes and try again.',
				email
			});
		}

		await recordLoginAttempt(identifier);

		const user = await db.query.users.findFirst({ where: eq(users.email, email) });
		const valid = user ? await verifyPassword(password, user.passwordHash) : false;

		// Constant-shape error to avoid leaking which part (email/password) was wrong.
		if (!user || !valid) {
			return fail(400, { message: 'Invalid email or password.', email });
		}

		// Password alone is not enough once an account has a second factor.
		if (user.totpSecret && !verifyTotp(user.totpSecret, code)) {
			return fail(400, {
				message: code
					? 'That authenticator code is wrong or expired.'
					: 'Enter the 6-digit code from your authenticator app.',
				email
			});
		}

		const token = await createSession(user.id);
		setSessionCookie(cookies, token, new Date(Date.now() + 1000 * 60 * 60 * 24 * 30));
		await logActivity(user.id, 'Logged in');

		const redirectTo = url.searchParams.get('redirectTo');
		throw redirect(303, redirectTo && redirectTo.startsWith('/admin') ? redirectTo : '/admin');
	}
};
