import type { PageServerLoad } from './$types';
import { listPublishedProjects } from '$lib/server/db/repositories/projects';
import { getBrainNeuralGraph } from '$lib/server/github';

export const load: PageServerLoad = async () => {
	const [projects, neuralGraph] = await Promise.all([
		listPublishedProjects(),
		getBrainNeuralGraph()
	]);

	return {
		projects,
		neuralGraph
	};
};
