import type { PageServerLoad } from './$types';
import { getHero, getProfile } from '$lib/server/db/repositories/content';
import { listFeaturedProjects, listAllProjects } from '$lib/server/db/repositories/projects';
import { listPublishedValues } from '$lib/server/db/repositories/content';
import { listAllExperiments } from '$lib/server/db/repositories/content';

export const load: PageServerLoad = async () => {
	const [hero, profile, featuredProjects, allProjects, values, experiments] = await Promise.all([
		getHero(),
		getProfile(),
		listFeaturedProjects(),
		listAllProjects(),
		listPublishedValues(),
		listAllExperiments()
	]);

	return {
		hero,
		profile,
		featuredProjects,
		values,
		status: {
			activeProjects: allProjects.filter((p) => p.published && p.status !== 'maintained').length,
			totalExperiments: experiments.filter((e) => e.published).length
		}
	};
};
