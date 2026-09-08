import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { values, leadershipExperiences, youthContent, socialLinks } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import {
	getProfile,
	upsertProfile,
	getHero,
	upsertHero
} from '$lib/server/db/repositories/content';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const [profile, hero, valuesList, leadership, youth, social] = await Promise.all([
		getProfile(),
		getHero(),
		db.select().from(values),
		db.select().from(leadershipExperiences),
		db.select().from(youthContent),
		db.select().from(socialLinks)
	]);
	return { profile, hero, values: valuesList, leadership, youth, social };
};

export const actions: Actions = {
	saveProfile: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await upsertProfile({
			name: String(formData.name ?? ''),
			headline: String(formData.headline ?? ''),
			shortBio: String(formData.shortBio ?? ''),
			longBio: String(formData.longBio ?? ''),
			location: String(formData.location ?? '') || null,
			availability: String(formData.availability ?? '') || null,
			status: String(formData.status ?? '') || null,
			profileImage: String(formData.profileImage ?? '') || null
		});
		await logActivity(locals.user!.id, 'Updated profile');
		return { section: 'profile', success: true };
	},

	saveHero: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await upsertHero({
			eyebrow: String(formData.eyebrow ?? '') || null,
			headline: String(formData.headline ?? ''),
			description: String(formData.description ?? ''),
			primaryCtaText: String(formData.primaryCtaText ?? '') || null,
			primaryCtaUrl: String(formData.primaryCtaUrl ?? '') || null,
			secondaryCtaText: String(formData.secondaryCtaText ?? '') || null,
			secondaryCtaUrl: String(formData.secondaryCtaUrl ?? '') || null
		});
		await logActivity(locals.user!.id, 'Updated hero');
		return { section: 'hero', success: true };
	},

	addValue: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await db.insert(values).values({
			title: String(formData.title ?? ''),
			description: String(formData.description ?? '') || null,
			order: Number(formData.order ?? 0),
			published: formData.published === 'on'
		});
		await logActivity(locals.user!.id, 'Added value');
		return { section: 'values', success: true };
	},
	deleteValue: async ({ request }) => {
		const formData = await request.formData();
		await db.delete(values).where(eq(values.id, Number(formData.get('id'))));
		return { section: 'values', success: true };
	},

	addLeadership: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await db.insert(leadershipExperiences).values({
			title: String(formData.title ?? ''),
			organization: String(formData.organization ?? '') || null,
			description: String(formData.description ?? '') || null,
			lessonsLearned: String(formData.lessonsLearned ?? '') || null,
			startDate: String(formData.startDate ?? '') || null,
			endDate: String(formData.endDate ?? '') || null,
			order: Number(formData.order ?? 0),
			published: formData.published === 'on'
		});
		await logActivity(locals.user!.id, 'Added leadership experience');
		return { section: 'leadership', success: true };
	},
	deleteLeadership: async ({ request }) => {
		const formData = await request.formData();
		await db
			.delete(leadershipExperiences)
			.where(eq(leadershipExperiences.id, Number(formData.get('id'))));
		return { section: 'leadership', success: true };
	},

	addYouth: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await db.insert(youthContent).values({
			section: String(formData.section ?? 'focus-area'),
			title: String(formData.title ?? '') || null,
			content: String(formData.content ?? '') || null,
			order: Number(formData.order ?? 0),
			published: formData.published === 'on'
		});
		await logActivity(locals.user!.id, 'Added YOUTHs content');
		return { section: 'youth', success: true };
	},
	deleteYouth: async ({ request }) => {
		const formData = await request.formData();
		await db.delete(youthContent).where(eq(youthContent.id, Number(formData.get('id'))));
		return { section: 'youth', success: true };
	},

	addSocial: async ({ request, locals }) => {
		const formData = Object.fromEntries(await request.formData());
		await db.insert(socialLinks).values({
			platform: String(formData.platform ?? ''),
			label: String(formData.label ?? ''),
			url: String(formData.url ?? ''),
			icon: String(formData.icon ?? '') || null,
			order: Number(formData.order ?? 0),
			published: formData.published === 'on'
		});
		await logActivity(locals.user!.id, 'Added social link');
		return { section: 'social', success: true };
	},
	deleteSocial: async ({ request }) => {
		const formData = await request.formData();
		await db.delete(socialLinks).where(eq(socialLinks.id, Number(formData.get('id'))));
		return { section: 'social', success: true };
	}
};
