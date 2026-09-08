import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { nowEntries } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { nowEntrySchema } from '$lib/validation/content';
import { listAllNowEntries } from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	return { entries: await listAllNowEntries() };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = nowEntrySchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.insert(nowEntries)
			.values({ ...parsed.data, content: parsed.data.content || null, updatedAt: new Date() });
		await logActivity(locals.user!.id, `Added now entry ${parsed.data.title}`);
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const id = Number(formData.id);
		const parsed = nowEntrySchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.update(nowEntries)
			.set({ ...parsed.data, content: parsed.data.content || null, updatedAt: new Date() })
			.where(eq(nowEntries.id, id));
		await logActivity(locals.user!.id, `Updated now entry ${parsed.data.title}`);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(nowEntries).where(eq(nowEntries.id, id));
		await logActivity(locals.user!.id, `Deleted now entry #${id}`);
		return { success: true };
	}
};
