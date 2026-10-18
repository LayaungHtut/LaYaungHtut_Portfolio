import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import {
	getContributionSnapshot,
	getGithubRepo,
	listAllGithubRepos,
	setAllGithubReposVisible,
	syncGithubRepos,
	updateGithubRepo
} from '$lib/server/db/repositories/github';
import { githubUsername, hasGithubToken } from '$lib/server/github';
import { logActivity } from '$lib/server/activity';

export const load: PageServerLoad = async () => {
	const [repos, contributions] = await Promise.all([
		listAllGithubRepos(),
		getContributionSnapshot()
	]);
	const lastSyncedAt = repos.reduce<Date | null>(
		(latest, r) => (!latest || r.syncedAt > latest ? r.syncedAt : latest),
		null
	);
	return {
		repos,
		contributions,
		lastSyncedAt,
		username: githubUsername(),
		hasToken: hasGithubToken()
	};
};

async function repoFromForm(request: Request) {
	const formData = await request.formData();
	const repo = await getGithubRepo(Number(formData.get('id')));
	return { formData, repo };
}

export const actions: Actions = {
	sync: async ({ locals }) => {
		try {
			const result = await syncGithubRepos();
			await logActivity(
				locals.user!.id,
				`Synced GitHub (${result.total} repos, ${result.added} new)`,
				'github'
			);
			return { sync: result };
		} catch (err) {
			console.error('GitHub sync failed:', err);
			return fail(502, { message: `Sync failed: ${(err as Error).message}` });
		}
	},

	toggleVisible: async ({ request, locals }) => {
		const { repo } = await repoFromForm(request);
		if (!repo) return fail(404, { message: 'Repository not found' });
		await updateGithubRepo(repo.id, { visible: !repo.visible });
		await logActivity(
			locals.user!.id,
			`${repo.visible ? 'Hid' : 'Showed'} GitHub repo ${repo.name}`,
			'github_repo',
			repo.id
		);
		return { success: true };
	},

	toggleFeatured: async ({ request }) => {
		const { repo } = await repoFromForm(request);
		if (!repo) return fail(404, { message: 'Repository not found' });
		await updateGithubRepo(repo.id, { featured: !repo.featured });
		return { success: true };
	},

	saveDetails: async ({ request, locals }) => {
		const { formData, repo } = await repoFromForm(request);
		if (!repo) return fail(404, { message: 'Repository not found' });
		const customDescription = String(formData.get('customDescription') ?? '').trim();
		const order = Number(formData.get('order') ?? 0);
		if (!Number.isInteger(order)) return fail(400, { message: 'Order must be a whole number' });
		await updateGithubRepo(repo.id, { customDescription: customDescription || null, order });
		await logActivity(locals.user!.id, `Edited GitHub repo ${repo.name}`, 'github_repo', repo.id);
		return { success: true, savedId: repo.id };
	},

	showAll: async ({ locals }) => {
		await setAllGithubReposVisible(true);
		await logActivity(locals.user!.id, 'Showed all GitHub repos', 'github');
		return { success: true };
	},

	hideAll: async ({ locals }) => {
		await setAllGithubReposVisible(false);
		await logActivity(locals.user!.id, 'Hid all GitHub repos', 'github');
		return { success: true };
	}
};
