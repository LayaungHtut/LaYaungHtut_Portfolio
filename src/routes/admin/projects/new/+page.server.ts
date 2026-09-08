import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { projectSchema } from '$lib/validation/project';
import {
	createProject,
	isSlugTaken,
	setProjectTechnologies,
	listAllTechnologies
} from '$lib/server/db/repositories/projects';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const technologies = await listAllTechnologies();
	return { technologies };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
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
				message: 'Please check the form for errors.',
				errors: parsed.error.flatten().fieldErrors,
				values: raw
			});
		}

		if (await isSlugTaken(parsed.data.slug)) {
			const errors: Record<string, string[]> = { slug: ['Slug already in use'] };
			return fail(400, { message: 'That slug is already in use.', errors, values: raw });
		}

		const { technologyIds, ...projectData } = parsed.data;
		const created = await createProject({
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

		await setProjectTechnologies(created.id, technologyIds);
		await logActivity(locals.user!.id, `Created project ${created.title}`, 'project', created.id);

		throw redirect(303, `/admin/projects/${created.id}`);
	}
};
