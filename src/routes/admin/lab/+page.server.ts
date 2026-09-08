import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { experiments } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { experimentSchema } from '$lib/validation/content';
import { listAllExperiments, setExperimentTechnologies } from '$lib/server/db/repositories/content';
import { listAllTechnologies } from '$lib/server/db/repositories/projects';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const [items, technologies] = await Promise.all([listAllExperiments(), listAllTechnologies()]);
	return { experiments: items, technologies };
};

function parse(formData: FormData) {
	const raw = Object.fromEntries(formData);
	return experimentSchema.safeParse({
		...raw,
		published: raw.published === 'on',
		technologyIds: formData.getAll('technologyIds')
	});
}

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = await request.formData();
		const parsed = parse(formData);
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		const { technologyIds, ...rest } = parsed.data;
		const [created] = await db
			.insert(experiments)
			.values({
				...rest,
				description: rest.description || null,
				category: rest.category || null,
				repositoryUrl: rest.repositoryUrl || null,
				demoUrl: rest.demoUrl || null,
				image: rest.image || null,
				lessonsLearned: rest.lessonsLearned || null
			})
			.returning();
		await setExperimentTechnologies(created.id, technologyIds);
		await logActivity(locals.user!.id, `Added experiment ${rest.title}`);
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const parsed = parse(formData);
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		const { technologyIds, ...rest } = parsed.data;
		await db
			.update(experiments)
			.set({
				...rest,
				description: rest.description || null,
				category: rest.category || null,
				repositoryUrl: rest.repositoryUrl || null,
				demoUrl: rest.demoUrl || null,
				image: rest.image || null,
				lessonsLearned: rest.lessonsLearned || null
			})
			.where(eq(experiments.id, id));
		await setExperimentTechnologies(id, technologyIds);
		await logActivity(locals.user!.id, `Updated experiment ${rest.title}`);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(experiments).where(eq(experiments.id, id));
		await logActivity(locals.user!.id, `Deleted experiment #${id}`);
		return { success: true };
	}
};
