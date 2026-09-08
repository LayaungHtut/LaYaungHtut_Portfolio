import type { LayoutServerLoad } from './$types';

/** hooks.server.ts already enforces auth for all /admin/** routes except /admin/login. */
export const load: LayoutServerLoad = async ({ locals }) => {
	return { user: locals.user };
};
