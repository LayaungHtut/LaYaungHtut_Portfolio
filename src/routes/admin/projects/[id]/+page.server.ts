import type { Actions, PageServerLoad } from './$types';
import { error, fail, redirect } from '@sveltejs/kit';
import { projectSchema, caseStudySchema } from '$lib/validation/project';
import {
	getProjectById,
	isSlugTaken,
	updateProject,
	setProjectTechnologies,
	upsertCaseStudy,
	listAllTechnologies,
	deleteProject
} from '$lib/server/db/repositories/projects';
import { db } from '$lib/server/db';
import { projectImages } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	const [project, technologies] = await Promise.all([getProjectById(id), listAllTechnologies()]);
	if (!project) error(404, 'Project not found');
	return { project, technologies };
};

export const actions: Actions = {
	updateBasics: async ({ request, params, locals }) => {
		const id = Number(params.id);
		const formData = await request.formData();
		const raw = Object.fromEntries(formData);
		const parsed = projectSchema.safeParse({
			...raw,
			featured: raw.featured === 'on',
			published: raw.published === 'on',
			technologyIds: formData.getAll('technologyIds')
		});

		if (!parsed.success) {
			return fail(400, {
				section: 'basics',
				message: 'Please check the form for errors.',
				errors: parsed.error.flatten().fieldErrors
			});
		}

		if (await isSlugTaken(parsed.data.slug, id)) {
			const errors: Record<string, string[]> = { slug: ['Slug already in use'] };
			return fail(400, { section: 'basics', message: 'That slug is already in use.', errors });
		}

		const { technologyIds, ...projectData } = parsed.data;
		const updated = await updateProject(id, {
			...projectData,
			projectNumber: projectData.projectNumber || null,
			longDescription: projectData.longDescription || null,
			category: projectData.category || null,
			githubUrl: projectData.githubUrl || null,
			liveUrl: projectData.liveUrl || null,
			heroImage: projectData.heroImage || null,
			seoTitle: projectData.seoTitle || null,
			seoDescription: projectData.seoDescription || null,
			ogImage: projectData.ogImage || null
		});
		await setProjectTechnologies(id, technologyIds);
		await logActivity(locals.user!.id, `Updated ${updated.title}`, 'project', id);

		return { section: 'basics', success: true };
	},

	updateCaseStudy: async ({ request, params, locals }) => {
		const id = Number(params.id);
		const formData = await request.formData();
		const parsed = caseStudySchema.safeParse(Object.fromEntries(formData));
		if (!parsed.success) {
			return fail(400, {
				section: 'caseStudy',
				message: 'Please check the case study fields.',
				errors: parsed.error.flatten().fieldErrors
			});
		}

		await upsertCaseStudy(id, {
			problem: parsed.data.problem || null,
			goal: parsed.data.goal || null,
			process: parsed.data.process || null,
			architecture: parsed.data.architecture || null,
			technicalDecisions: parsed.data.technicalDecisions || null,
			challenges: parsed.data.challenges || null,
			solutions: parsed.data.solutions || null,
			result: parsed.data.result || null,
			lessonsLearned: parsed.data.lessonsLearned || null
		});
		await logActivity(locals.user!.id, `Updated case study for project #${id}`, 'project', id);

		return { section: 'caseStudy', success: true };
	},

	addImage: async ({ request, params, locals }) => {
		const id = Number(params.id);
		const formData = await request.formData();
		const url = String(formData.get('url') ?? '').trim();
		if (!url) return fail(400, { section: 'images', message: 'Image URL is required.' });

		await db.insert(projectImages).values({
			projectId: id,
			url,
			alt: String(formData.get('alt') ?? ''),
			caption: String(formData.get('caption') ?? ''),
			order: Number(formData.get('order') ?? 0)
		});
		await logActivity(locals.user!.id, `Added image to project #${id}`, 'project', id);
		return { section: 'images', success: true };
	},

	deleteImage: async ({ request }) => {
		const formData = await request.formData();
		const imageId = Number(formData.get('imageId'));
		await db.delete(projectImages).where(eq(projectImages.id, imageId));
		return { section: 'images', success: true };
	},

	togglePublish: async ({ params, locals }) => {
		const id = Number(params.id);
		const project = await getProjectById(id);
		if (!project) return fail(404, { message: 'Project not found' });
		await updateProject(id, { published: !project.published });
		await logActivity(
			locals.user!.id,
			`${project.published ? 'Unpublished' : 'Published'} ${project.title}`,
			'project',
			id
		);
		return { section: 'publish', success: true };
	},

	delete: async ({ params, locals }) => {
		const id = Number(params.id);
		const project = await getProjectById(id);
		await deleteProject(id);
		if (project)
			await logActivity(locals.user!.id, `Deleted project ${project.title}`, 'project', id);
		throw redirect(303, '/admin/projects');
	}
};
