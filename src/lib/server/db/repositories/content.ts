/**
 * Data-access layer for the smaller, mostly-list-shaped content entities:
 * achievements, experiments, now entries, values, leadership, YOUTHs,
 * social links, FAQs, AI knowledge, and singletons (profile/hero/settings).
 */
import { asc, desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import {
	achievements,
	experiments,
	experimentTechnologies,
	nowEntries,
	values,
	leadershipExperiences,
	youthContent,
	socialLinks,
	faqs,
	aiKnowledge,
	profile,
	hero,
	siteSettings
} from '$lib/server/db/schema';

// --- Profile / Hero / Settings (singletons) --------------------------------

export async function getProfile() {
	return db.query.profile.findFirst();
}

export async function upsertProfile(data: Omit<typeof profile.$inferInsert, 'id'>) {
	const existing = await getProfile();
	if (existing) {
		await db
			.update(profile)
			.set({ ...data, updatedAt: new Date() })
			.where(eq(profile.id, existing.id));
	} else {
		await db.insert(profile).values(data);
	}
}

export async function getHero() {
	return db.query.hero.findFirst();
}

export async function upsertHero(data: Omit<typeof hero.$inferInsert, 'id'>) {
	const existing = await getHero();
	if (existing) {
		await db
			.update(hero)
			.set({ ...data, updatedAt: new Date() })
			.where(eq(hero.id, existing.id));
	} else {
		await db.insert(hero).values(data);
	}
}

export async function getSetting(key: string) {
	const row = await db.query.siteSettings.findFirst({ where: eq(siteSettings.key, key) });
	return row?.value ?? null;
}

export async function setSetting(
	key: string,
	value: string,
	type: 'string' | 'number' | 'boolean' | 'json' = 'string'
) {
	const existing = await db.query.siteSettings.findFirst({ where: eq(siteSettings.key, key) });
	if (existing) {
		await db
			.update(siteSettings)
			.set({ value, type, updatedAt: new Date() })
			.where(eq(siteSettings.key, key));
	} else {
		await db.insert(siteSettings).values({ key, value, type });
	}
}

// --- Achievements / Journey --------------------------------------------------

export async function listPublishedAchievements() {
	return db.query.achievements.findMany({
		where: eq(achievements.published, true),
		orderBy: [desc(achievements.year), asc(achievements.order)]
	});
}

export async function listAllAchievements() {
	return db.query.achievements.findMany({
		orderBy: [desc(achievements.year), asc(achievements.order)]
	});
}

// --- Lab / Experiments -------------------------------------------------------

export async function listPublishedExperiments() {
	return db.query.experiments.findMany({
		where: eq(experiments.published, true),
		orderBy: [asc(experiments.order), desc(experiments.createdAt)],
		with: { technologies: { with: { technology: true } } }
	});
}

export async function listAllExperiments() {
	return db.query.experiments.findMany({
		orderBy: [asc(experiments.order), desc(experiments.createdAt)],
		with: { technologies: { with: { technology: true } } }
	});
}

export async function setExperimentTechnologies(experimentId: number, technologyIds: number[]) {
	await db
		.delete(experimentTechnologies)
		.where(eq(experimentTechnologies.experimentId, experimentId));
	if (technologyIds.length > 0) {
		await db
			.insert(experimentTechnologies)
			.values(technologyIds.map((technologyId) => ({ experimentId, technologyId })));
	}
}

// --- Now page ------------------------------------------------------------

export async function listPublishedNowEntries() {
	return db.query.nowEntries.findMany({
		where: eq(nowEntries.published, true),
		orderBy: [asc(nowEntries.category), asc(nowEntries.order)]
	});
}

export async function listAllNowEntries() {
	return db.query.nowEntries.findMany({
		orderBy: [asc(nowEntries.category), asc(nowEntries.order)]
	});
}

export async function lastNowUpdate() {
	const rows = await db.query.nowEntries.findMany({
		orderBy: [desc(nowEntries.updatedAt)],
		limit: 1
	});
	return rows[0]?.updatedAt ?? null;
}

// --- Values / Leadership / YOUTHs -----------------------------------------

export async function listPublishedValues() {
	return db.query.values.findMany({
		where: eq(values.published, true),
		orderBy: [asc(values.order)]
	});
}

export async function listPublishedLeadership() {
	return db.query.leadershipExperiences.findMany({
		where: eq(leadershipExperiences.published, true),
		orderBy: [asc(leadershipExperiences.order)]
	});
}

export async function listPublishedYouthContent() {
	return db.query.youthContent.findMany({
		where: eq(youthContent.published, true),
		orderBy: [asc(youthContent.order)]
	});
}

// --- Social links -------------------------------------------------------

export async function listPublishedSocialLinks() {
	return db.query.socialLinks.findMany({
		where: eq(socialLinks.published, true),
		orderBy: [asc(socialLinks.order)]
	});
}

// --- FAQs / AI knowledge --------------------------------------------------

export async function listPublishedFaqs() {
	return db.query.faqs.findMany({ where: eq(faqs.published, true), orderBy: [asc(faqs.order)] });
}

export async function listAllFaqs() {
	return db.query.faqs.findMany({ orderBy: [asc(faqs.order)] });
}

export async function listPublishedAiKnowledge() {
	return db.query.aiKnowledge.findMany({
		where: eq(aiKnowledge.published, true),
		orderBy: [desc(aiKnowledge.priority)]
	});
}

export async function listAllAiKnowledge() {
	return db.query.aiKnowledge.findMany({ orderBy: [desc(aiKnowledge.priority)] });
}
