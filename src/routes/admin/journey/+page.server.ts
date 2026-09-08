import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { achievements, leadershipExperiences } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { achievementSchema } from '$lib/validation/content';
import { listAllAchievements } from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const [items, leadership] = await Promise.all([
		listAllAchievements(),
		db.select().from(leadershipExperiences)
	]);
	return { achievements: items, leadership };
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const parsed = achievementSchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db.insert(achievements).values({
			...parsed.data,
			category: parsed.data.category || null,
			description: parsed.data.description || null,
			whyItMattered: parsed.data.whyItMattered || null,
			whatILearned: parsed.data.whatILearned || null,
			image: parsed.data.image || null,
			link: parsed.data.link || null
		});
		await logActivity(locals.user!.id, `Added achievement ${parsed.data.title}`);
		return { success: true };
	},

	update: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		const id = Number(formData.id);
		const parsed = achievementSchema.safeParse({
			...formData,
			published: formData.published === 'on'
		});
		if (!parsed.success)
			return fail(400, {
				message: 'Please check the form.',
				errors: parsed.error.flatten().fieldErrors
			});

		await db
			.update(achievements)
			.set({
				...parsed.data,
				category: parsed.data.category || null,
				description: parsed.data.description || null,
				whyItMattered: parsed.data.whyItMattered || null,
				whatILearned: parsed.data.whatILearned || null,
				image: parsed.data.image || null,
				link: parsed.data.link || null
			})
			.where(eq(achievements.id, id));
		await logActivity(locals.user!.id, `Updated achievement ${parsed.data.title}`);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		await db.delete(achievements).where(eq(achievements.id, id));
		await logActivity(locals.user!.id, `Deleted achievement #${id}`);
		return { success: true };
	}
};
