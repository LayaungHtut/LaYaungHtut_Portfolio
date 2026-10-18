import type { PageServerLoad } from './$types';
import { listPublishedProjects } from '$lib/server/db/repositories/projects';
import { listVisibleGithubRepos } from '$lib/server/db/repositories/github';
import { githubUsername } from '$lib/server/github';

export const load: PageServerLoad = async () => {
	const [projects, repos] = await Promise.all([listPublishedProjects(), listVisibleGithubRepos()]);

	return {
		projects,
		githubUsername: githubUsername(),
		repos: repos.map((r) => ({
			id: r.id,
			name: r.name,
			htmlUrl: r.htmlUrl,
			homepage: r.homepage,
			description: r.customDescription || r.description,
			language: r.language,
			topics: r.topics,
			stars: r.stars,
			commitCount: r.commitCount,
			featured: r.featured,
			pushedAt: r.pushedAt
		}))
	};
};
