import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { aiKnowledge } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { aiKnowledgeSchema } from '$lib/validation/content';
import { listAllAiKnowledge } from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	return { items: await listAllAiKnowledge() };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = aiKnowledgeSchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db.insert(aiKnowledge).values(parsed.data);
		await logActivity(locals.user!.id, `Added AI knowledge: ${parsed.data.title}`);
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const id = Number(formData.id);
		const parsed = aiKnowledgeSchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.update(aiKnowledge)
			.set({ ...parsed.data, updatedAt: new Date() })
			.where(eq(aiKnowledge.id, id));
		await logActivity(locals.user!.id, `Updated AI knowledge: ${parsed.data.title}`);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(aiKnowledge).where(eq(aiKnowledge.id, id));
		await logActivity(locals.user!.id, `Deleted AI knowledge #${id}`);
		return { success: true };
	}
};
