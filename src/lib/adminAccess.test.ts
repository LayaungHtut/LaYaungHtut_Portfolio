import { describe, it, expect } from 'vitest';
import { canAccessAdminPath } from './adminAccess';

describe('canAccessAdminPath', () => {
	it('lets admins everywhere', () => {
		expect(canAccessAdminPath('admin', '/admin/settings')).toBe(true);
	});

	it('blocks editors from admin-only areas and their children', () => {
		expect(canAccessAdminPath('editor', '/admin/settings')).toBe(false);
		expect(canAccessAdminPath('editor', '/admin/github')).toBe(false);
		expect(canAccessAdminPath('editor', '/admin/github/sync')).toBe(false);
	});

	it('leaves content areas open to editors', () => {
		expect(canAccessAdminPath('editor', '/admin')).toBe(true);
		expect(canAccessAdminPath('editor', '/admin/projects')).toBe(true);
		// Not a prefix match on a sibling route with the same start.
		expect(canAccessAdminPath('editor', '/admin/settings-help')).toBe(true);
	});
});
