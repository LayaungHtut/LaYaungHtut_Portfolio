import type { Handle } from '@sveltejs/kit';
import { error, redirect } from '@sveltejs/kit';
import { canAccessAdminPath } from '$lib/adminAccess';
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
		// Both 'admin' and 'editor' may reach the dashboard; admin-only areas
		// (settings, GitHub integration) are gated here, for loads and actions alike.
		if (!canAccessAdminPath(event.locals.user.role, event.url.pathname)) {
			throw error(403, 'Admins only.');
		}
	}

	return resolve(event);
};

/** Baseline response headers. nosniff matters most: it stops a file in /uploads
 * from being re-interpreted as HTML and running as script on this origin. */
const handleSecurityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('X-Frame-Options', 'DENY');
	return response;
};

export const handle: Handle = sequence(handleSecurityHeaders, handleAuth, handleAdminGuard);
