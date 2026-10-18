import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getVisibleGithubRepoByName } from '$lib/server/db/repositories/github';

export const load: PageServerLoad = async ({ params }) => {
	const repo = await getVisibleGithubRepoByName(params.name);
	if (!repo) error(404, 'Project not found');

	const totalBytes = Object.values(repo.languages).reduce((a, b) => a + b, 0);
	return {
		repo: {
			name: repo.name,
			htmlUrl: repo.htmlUrl,
			homepage: repo.homepage,
			description: repo.customDescription || repo.description,
			topics: repo.topics,
			stars: repo.stars,
			forks: repo.forks,
			commitCount: repo.commitCount,
			pushedAt: repo.pushedAt,
			repoCreatedAt: repo.repoCreatedAt,
			readmeHtml: repo.readmeHtml,
			languages: Object.entries(repo.languages)
				.sort((a, b) => b[1] - a[1])
				.map(([name, bytes]) => ({ name, share: totalBytes > 0 ? bytes / totalBytes : 0 }))
		}
	};
};
