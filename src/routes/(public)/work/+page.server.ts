import type { PageServerLoad } from './$types';
import { listPublishedProjects } from '$lib/server/db/repositories/projects';

export const load: PageServerLoad = async () => {
	const projects = await listPublishedProjects();
	return { projects };
};
