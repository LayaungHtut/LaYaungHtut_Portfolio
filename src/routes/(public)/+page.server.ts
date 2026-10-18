import type { PageServerLoad } from './$types';
import { getHero, getProfile } from '$lib/server/db/repositories/content';
import { listFeaturedProjects, listAllProjects } from '$lib/server/db/repositories/projects';
import { listPublishedValues } from '$lib/server/db/repositories/content';
import { listAllExperiments } from '$lib/server/db/repositories/content';
import {
	getContributionSnapshot,
	listVisibleGithubRepos
} from '$lib/server/db/repositories/github';
import { buildSkillGraph } from '$lib/server/githubGraph';

export const load: PageServerLoad = async () => {
	const [hero, profile, featuredProjects, allProjects, values, experiments, repos, contributions] =
		await Promise.all([
			getHero(),
			getProfile(),
			listFeaturedProjects(),
			listAllProjects(),
			listPublishedValues(),
			listAllExperiments(),
			listVisibleGithubRepos(),
			getContributionSnapshot()
		]);

	return {
		hero,
		profile,
		featuredProjects,
		values,
		graph: repos.length > 0 ? buildSkillGraph(repos, 'La Yaung Htut') : null,
		contributions,
		status: {
			activeProjects: allProjects.filter((p) => p.published && p.status !== 'maintained').length,
			totalExperiments: experiments.filter((e) => e.published).length
		}
	};
};
