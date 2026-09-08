/**
 * Data-access layer for projects. Keeps Drizzle queries out of routes/actions
 * so pages/actions stay thin and query shape stays consistent everywhere.
 */
import { and, asc, desc, eq, ne } from 'drizzle-orm';
import { db } from '$lib/server/db';
import {
	projects,
	projectCaseStudies,
	projectTechnologies,
	projectImages,
	technologies,
	type NewProject
} from '$lib/server/db/schema';

/** Published projects, ordered for public display. */
export async function listPublishedProjects() {
	return db.query.projects.findMany({
		where: eq(projects.published, true),
		orderBy: [asc(projects.order), desc(projects.createdAt)],
		with: {
			technologies: { with: { technology: true } }
		}
	});
}

export async function listFeaturedProjects() {
	return db.query.projects.findMany({
		where: and(eq(projects.published, true), eq(projects.featured, true)),
		orderBy: [asc(projects.order)],
		with: {
			technologies: { with: { technology: true } }
		}
	});
}

/** All projects (any status), for the admin list view. */
export async function listAllProjects() {
	return db.query.projects.findMany({
		orderBy: [asc(projects.order), desc(projects.createdAt)],
		with: {
			technologies: { with: { technology: true } }
		}
	});
}

export async function getPublishedProjectBySlug(slug: string) {
	return db.query.projects.findFirst({
		where: and(eq(projects.slug, slug), eq(projects.published, true)),
		with: {
			caseStudy: true,
			technologies: { with: { technology: true } },
			images: { orderBy: [asc(projectImages.order)] }
		}
	});
}

export async function getProjectById(id: number) {
	return db.query.projects.findFirst({
		where: eq(projects.id, id),
		with: {
			caseStudy: true,
			technologies: { with: { technology: true } },
			images: { orderBy: [asc(projectImages.order)] }
		}
	});
}

export async function isSlugTaken(slug: string, excludeId?: number) {
	const existing = await db.query.projects.findFirst({
		where: excludeId
			? and(eq(projects.slug, slug), ne(projects.id, excludeId))
			: eq(projects.slug, slug)
	});
	return Boolean(existing);
}

export async function createProject(data: NewProject) {
	const [created] = await db.insert(projects).values(data).returning();
	return created;
}

export async function updateProject(id: number, data: Partial<NewProject>) {
	const [updated] = await db
		.update(projects)
		.set({ ...data, updatedAt: new Date() })
		.where(eq(projects.id, id))
		.returning();
	return updated;
}

export async function deleteProject(id: number) {
	await db.delete(projects).where(eq(projects.id, id));
}

export async function duplicateProject(id: number) {
	const source = await getProjectById(id);
	if (!source) return null;

	const [copy] = await db
		.insert(projects)
		.values({
			slug: `${source.slug}-copy-${Date.now()}`,
			projectNumber: source.projectNumber,
			title: `${source.title} (Copy)`,
			shortDescription: source.shortDescription,
			longDescription: source.longDescription,
			category: source.category,
			status: source.status,
			featured: false,
			githubUrl: source.githubUrl,
			liveUrl: source.liveUrl,
			heroImage: source.heroImage,
			order: source.order,
			published: false
		})
		.returning();

	if (source.caseStudy) {
		await db
			.insert(projectCaseStudies)
			.values({ ...source.caseStudy, id: undefined, projectId: copy.id });
	}
	if (source.technologies.length) {
		await db
			.insert(projectTechnologies)
			.values(
				source.technologies.map((t) => ({ projectId: copy.id, technologyId: t.technologyId }))
			);
	}
	return copy;
}

export async function setProjectTechnologies(projectId: number, technologyIds: number[]) {
	await db.delete(projectTechnologies).where(eq(projectTechnologies.projectId, projectId));
	if (technologyIds.length > 0) {
		await db
			.insert(projectTechnologies)
			.values(technologyIds.map((technologyId) => ({ projectId, technologyId })));
	}
}

export async function upsertCaseStudy(
	projectId: number,
	data: Omit<typeof projectCaseStudies.$inferInsert, 'id' | 'projectId'>
) {
	const existing = await db.query.projectCaseStudies.findFirst({
		where: eq(projectCaseStudies.projectId, projectId)
	});
	if (existing) {
		await db
			.update(projectCaseStudies)
			.set(data)
			.where(eq(projectCaseStudies.projectId, projectId));
	} else {
		await db.insert(projectCaseStudies).values({ ...data, projectId });
	}
}

export async function listAllTechnologies() {
	return db.query.technologies.findMany({
		orderBy: [asc(technologies.order), asc(technologies.name)]
	});
}
