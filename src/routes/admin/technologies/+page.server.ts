import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { technologies } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { technologySchema } from '$lib/validation/content';
import { listAllTechnologies } from '$lib/server/db/repositories/projects';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	return { technologies: await listAllTechnologies() };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = technologySchema.safeParse({
			...formData,
			featured: formData.featured === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db.insert(technologies).values({
			...parsed.data,
			description: parsed.data.description || null,
			icon: parsed.data.icon || null
		});
		await logActivity(locals.user!.id, `Added technology ${parsed.data.name}`);
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const id = Number(formData.id);
		const parsed = technologySchema.safeParse({
			...formData,
			featured: formData.featured === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.update(technologies)
			.set({
				...parsed.data,
				description: parsed.data.description || null,
				icon: parsed.data.icon || null
			})
			.where(eq(technologies.id, id));
		await logActivity(locals.user!.id, `Updated technology ${parsed.data.name}`);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(technologies).where(eq(technologies.id, id));
		await logActivity(locals.user!.id, `Deleted technology #${id}`);
		return { success: true };
	}
};
