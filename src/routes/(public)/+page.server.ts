import type { PageServerLoad } from './$types';
import { getHero, getProfile } from '$lib/server/db/repositories/content';
import { listFeaturedProjects, listAllProjects } from '$lib/server/db/repositories/projects';
import { listPublishedValues } from '$lib/server/db/repositories/content';
import { listAllExperiments } from '$lib/server/db/repositories/content';
import { getBrainNeuralGraph } from '$lib/server/github';

export const load: PageServerLoad = async () => {
	const [hero, profile, featuredProjects, allProjects, values, experiments, neuralGraph] =
		await Promise.all([
			getHero(),
			getProfile(),
			listFeaturedProjects(),
			listAllProjects(),
			listPublishedValues(),
			listAllExperiments(),
			getBrainNeuralGraph()
		]);

	return {
		hero,
		profile,
		featuredProjects,
		values,
		neuralGraph,
		status: {
			activeProjects: allProjects.filter((p) => p.published && p.status !== 'maintained').length,
			totalExperiments: experiments.filter((e) => e.published).length
		}
	};
};
