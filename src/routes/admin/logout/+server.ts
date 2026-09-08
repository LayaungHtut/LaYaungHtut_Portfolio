import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
	SESSION_COOKIE_NAME,
	invalidateSession,
	deleteSessionCookie
} from '$lib/server/auth/session';
import { logActivity } from '$lib/server/activity';

export const POST: RequestHandler = async ({ cookies, locals }) => {
	const token = cookies.get(SESSION_COOKIE_NAME);
	if (token) await invalidateSession(token);
	deleteSessionCookie(cookies);
	if (locals.user) await logActivity(locals.user.id, 'Logged out');
	throw redirect(303, '/admin/login');
};
