/** Admin-only areas of the CMS; every other /admin route is open to editors too. */
const ADMIN_ONLY_PREFIXES = ['/admin/settings', '/admin/github'];

export function canAccessAdminPath(role: string | undefined, pathname: string): boolean {
	if (role === 'admin') return true;
	return !ADMIN_ONLY_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
