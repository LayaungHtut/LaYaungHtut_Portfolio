/**
 * Data-access + sync for GitHub repositories. Sync overwrites only
 * GitHub-owned columns; curation columns are admin-only (see schema).
 */
import { and, asc, desc, eq, notInArray, sql } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { githubRepos, type NewGithubRepo } from '$lib/server/db/schema';
import { getSetting, setSetting } from './content';
import {
	fetchContributions,
	fetchLanguages,
	fetchReadmeHtml,
	fetchRepos,
	type RemoteRepo
} from '$lib/server/github';
import type { ContributionSnapshot } from '$lib/types/github';

const CONTRIBUTIONS_KEY = 'github_contributions';

export async function listAllGithubRepos() {
	return db.query.githubRepos.findMany({
		orderBy: [desc(githubRepos.visible), asc(githubRepos.order), desc(githubRepos.pushedAt)]
	});
}

/** Repos the admin chose to show, in public display order. */
export async function listVisibleGithubRepos() {
	return db.query.githubRepos.findMany({
		where: and(eq(githubRepos.visible, true), eq(githubRepos.missing, false)),
		orderBy: [desc(githubRepos.featured), asc(githubRepos.order), desc(githubRepos.pushedAt)]
	});
}

export async function getVisibleGithubRepoByName(name: string) {
	return db.query.githubRepos.findFirst({
		where: and(
			eq(githubRepos.name, name),
			eq(githubRepos.visible, true),
			eq(githubRepos.missing, false)
		)
	});
}

export async function getGithubRepo(id: number) {
	return db.query.githubRepos.findFirst({ where: eq(githubRepos.id, id) });
}

export async function updateGithubRepo(
	id: number,
	data: Partial<Pick<NewGithubRepo, 'visible' | 'featured' | 'customDescription' | 'order'>>
) {
	await db.update(githubRepos).set(data).where(eq(githubRepos.id, id));
}

export async function setAllGithubReposVisible(visible: boolean) {
	await db.update(githubRepos).set({ visible }).where(eq(githubRepos.missing, false));
}

export async function getContributionSnapshot(): Promise<ContributionSnapshot | null> {
	const raw = await getSetting(CONTRIBUTIONS_KEY);
	if (!raw) return null;
	try {
		return JSON.parse(raw) as ContributionSnapshot;
	} catch {
		return null;
	}
}

/** Runs `fn` over `items` with at most `limit` in flight. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
	const results: R[] = new Array(items.length);
	let next = 0;
	async function worker() {
		while (next < items.length) {
			const i = next++;
			results[i] = await fn(items[i]);
		}
	}
	await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
	return results;
}

export interface SyncResult {
	total: number;
	added: number;
	missing: number;
	contributions: boolean;
	warnings: string[];
}

export async function syncGithubRepos(): Promise<SyncResult> {
	const warnings: string[] = [];
	const remote = await fetchRepos();
	const existing = await db.query.githubRepos.findMany();
	const byGithubId = new Map(existing.map((r) => [r.githubId, r]));

	let contributions: Awaited<ReturnType<typeof fetchContributions>> = null;
	try {
		contributions = await fetchContributions();
		if (!contributions) warnings.push('GITHUB_TOKEN not set: skipped contribution data.');
	} catch (err) {
		warnings.push(`Contributions: ${(err as Error).message}`);
	}

	// Language breakdowns and READMEs only change when code is pushed, so reuse
	// stored ones for untouched repos — keeps unauthenticated syncs under the
	// rate limit. Forks are skipped: their code isn't the owner's work.
	const details = await mapLimit(remote, 5, async (repo: RemoteRepo) => {
		if (repo.fork) return { languages: {}, readmeHtml: null };
		const prev = byGithubId.get(repo.id);
		const unchanged =
			prev &&
			Object.keys(prev.languages).length > 0 &&
			prev.pushedAt?.toISOString() === (repo.pushed_at && new Date(repo.pushed_at).toISOString());
		const [languages, readmeHtml] = await Promise.all([
			unchanged
				? prev.languages
				: fetchLanguages(repo.full_name).catch((err: Error) => {
						warnings.push(`${repo.name}: ${err.message}`);
						return prev?.languages ?? {};
					}),
			unchanged && prev.readmeHtml !== null
				? prev.readmeHtml
				: fetchReadmeHtml(repo.full_name).catch((err: Error) => {
						warnings.push(`${repo.name}: ${err.message}`);
						return prev?.readmeHtml ?? null;
					})
		]);
		return { languages, readmeHtml };
	});

	const rows: NewGithubRepo[] = remote.map((repo, i) => ({
		githubId: repo.id,
		name: repo.name,
		fullName: repo.full_name,
		htmlUrl: repo.html_url,
		homepage: repo.homepage || null,
		description: repo.description,
		language: repo.language,
		languages: details[i].languages,
		readmeHtml: details[i].readmeHtml,
		topics: repo.topics ?? [],
		stars: repo.stargazers_count,
		forks: repo.forks_count,
		isFork: repo.fork,
		isArchived: repo.archived,
		// Without a token keep the last known count rather than zeroing it.
		commitCount: contributions
			? (contributions.commitsByRepo.get(repo.name) ?? 0)
			: (byGithubId.get(repo.id)?.commitCount ?? 0),
		pushedAt: repo.pushed_at ? new Date(repo.pushed_at) : null,
		repoCreatedAt: new Date(repo.created_at),
		missing: false,
		syncedAt: new Date()
	}));

	if (rows.length > 0) {
		const excluded = (col: string) => sql.raw(`excluded."${col}"`);
		await db
			.insert(githubRepos)
			.values(rows)
			.onConflictDoUpdate({
				target: githubRepos.githubId,
				set: {
					name: excluded('name'),
					fullName: excluded('full_name'),
					htmlUrl: excluded('html_url'),
					homepage: excluded('homepage'),
					description: excluded('description'),
					language: excluded('language'),
					languages: excluded('languages'),
					readmeHtml: excluded('readme_html'),
					topics: excluded('topics'),
					stars: excluded('stars'),
					forks: excluded('forks'),
					isFork: excluded('is_fork'),
					isArchived: excluded('is_archived'),
					commitCount: excluded('commit_count'),
					pushedAt: excluded('pushed_at'),
					repoCreatedAt: excluded('repo_created_at'),
					missing: excluded('missing'),
					syncedAt: excluded('synced_at')
				}
			});
	}

	const remoteIds = remote.map((r) => r.id);
	const missingRows = await db
		.update(githubRepos)
		.set({ missing: true })
		.where(
			remoteIds.length > 0
				? and(notInArray(githubRepos.githubId, remoteIds), eq(githubRepos.missing, false))
				: eq(githubRepos.missing, false)
		)
		.returning({ id: githubRepos.id });

	if (contributions) {
		await setSetting(CONTRIBUTIONS_KEY, JSON.stringify(contributions.snapshot), 'json');
	}

	return {
		total: remote.length,
		added: remote.filter((r) => !byGithubId.has(r.id)).length,
		missing: missingRows.length,
		contributions: Boolean(contributions),
		warnings
	};
}
