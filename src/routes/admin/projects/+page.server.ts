import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { projects } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import {
	listAllProjects,
	deleteProject,
	duplicateProject,
	updateProject
} from '$lib/server/db/repositories/projects';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const items = await listAllProjects();
	return { projects: items };
};

export const actions: Actions = {
	togglePublish: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const project = await db.query.projects.findFirst({ where: eq(projects.id, id) });
		if (!project) return fail(404, { message: 'Project not found' });

		await updateProject(id, { published: !project.published });
		await logActivity(
			locals.user!.id,
			`${project.published ? 'Unpublished' : 'Published'} ${project.title}`,
			'project',
			id
		);
		return { success: true };
	},

	toggleFeature: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const project = await db.query.projects.findFirst({ where: eq(projects.id, id) });
		if (!project) return fail(404, { message: 'Project not found' });

		await updateProject(id, { featured: !project.featured });
		await logActivity(
			locals.user!.id,
			`${project.featured ? 'Unfeatured' : 'Featured'} ${project.title}`,
			'project',
			id
		);
		return { success: true };
	},

	duplicate: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const copy = await duplicateProject(id);
		if (!copy) return fail(404, { message: 'Project not found' });
		await logActivity(locals.user!.id, `Duplicated project → ${copy.title}`, 'project', copy.id);
		return { success: true };
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const project = await db.query.projects.findFirst({ where: eq(projects.id, id) });
		await deleteProject(id);
		if (project)
			await logActivity(locals.user!.id, `Deleted project ${project.title}`, 'project', id);
		return { success: true };
	}
};
