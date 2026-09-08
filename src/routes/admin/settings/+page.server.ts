import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { siteSettings } from '$lib/server/db/schema';
import { setSetting } from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

const SETTING_KEYS = ['site_title', 'site_description', 'default_og_image'] as const;

export const load: PageServerLoad = async () => {
	const rows = await db.select().from(siteSettings);
	const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
	return { settings: Object.fromEntries(SETTING_KEYS.map((k) => [k, map[k] ?? ''])) };
};

export const actions: Actions = {
	save: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		for (const key of SETTING_KEYS) {
			await setSetting(key, String(formData[key] ?? ''));
		}
		await logActivity(locals.user!.id, 'Updated site settings');
		return { success: true };
	}
};
