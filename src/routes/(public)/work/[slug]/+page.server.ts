import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getPublishedProjectBySlug } from '$lib/server/db/repositories/projects';

export const load: PageServerLoad = async ({ params }) => {
	const project = await getPublishedProjectBySlug(params.slug);
	if (!project) error(404, 'Project not found');
	return { project };
};
