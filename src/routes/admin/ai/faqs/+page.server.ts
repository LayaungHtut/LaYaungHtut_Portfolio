import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { faqs } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { faqSchema } from '$lib/validation/content';
import { listAllFaqs } from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	return { items: await listAllFaqs() };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = faqSchema.safeParse({ ...formData, published: formData.published === 'on' });
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db.insert(faqs).values({ ...parsed.data, category: parsed.data.category || null });
		await logActivity(locals.user!.id, 'Added FAQ');
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const id = Number(formData.id);
		const parsed = faqSchema.safeParse({ ...formData, published: formData.published === 'on' });
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.update(faqs)
			.set({ ...parsed.data, category: parsed.data.category || null })
			.where(eq(faqs.id, id));
		await logActivity(locals.user!.id, 'Updated FAQ');
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(faqs).where(eq(faqs.id, id));
		await logActivity(locals.user!.id, `Deleted FAQ #${id}`);
		return { success: true };
	}
};
