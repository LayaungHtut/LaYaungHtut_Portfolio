import type { Handle } from '@sveltejs/kit';
import { redirect } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import {
	SESSION_COOKIE_NAME,
	validateSessionToken,
	setSessionCookie,
	deleteSessionCookie
} from '$lib/server/auth/session';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

/** Resolves the current session/user onto `event.locals`, if any. */
const handleAuth: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE_NAME);

	if (!token) {
		event.locals.user = null;
		return resolve(event);
	}

	const { session, user } = await validateSessionToken(token);

	if (session && user) {
		// Refresh the cookie's expiry to match the (possibly renewed) session.
		setSessionCookie(
			event.cookies,
			token,
			session.expiresAt ?? new Date(Date.now() + SESSION_DURATION_MS)
		);
		event.locals.user = { id: user.id, email: user.email, name: user.name, role: user.role };
	} else {
		deleteSessionCookie(event.cookies);
		event.locals.user = null;
	}

	return resolve(event);
};

/** Blocks unauthenticated/unauthorized access to /admin/**, except the login page. */
const handleAdminGuard: Handle = async ({ event, resolve }) => {
	const isAdminRoute = event.url.pathname.startsWith('/admin');
	const isLoginRoute = event.url.pathname === '/admin/login';

	if (isAdminRoute && !isLoginRoute) {
		if (!event.locals.user) {
			throw redirect(303, `/admin/login?redirectTo=${encodeURIComponent(event.url.pathname)}`);
		}
		// Both 'admin' and 'editor' may reach the dashboard; individual actions
		// perform their own finer-grained role checks server-side.
	}

	return resolve(event);
};

export const handle: Handle = sequence(handleAuth, handleAdminGuard);
