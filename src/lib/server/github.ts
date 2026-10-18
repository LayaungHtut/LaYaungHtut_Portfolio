/**
 * Thin GitHub API client. Only used by the admin "Sync" action — public pages
 * read from the database, so visitors never hit GitHub or its rate limits.
 *
 * GITHUB_TOKEN is optional: without it, repos + languages still sync (60 req/h
 * unauthenticated), but contribution data needs the GraphQL API, which
 * requires a token. A fine-grained token with no extra permissions is enough.
 */
import { env } from '$env/dynamic/private';
import type { ContributionSnapshot } from '$lib/types/github';

const API = 'https://api.github.com';

export function githubUsername() {
	return env.GITHUB_USERNAME || 'LayaungHtut';
}

export function hasGithubToken() {
	return Boolean(env.GITHUB_TOKEN);
}

function headers(): Record<string, string> {
	const h: Record<string, string> = {
		'User-Agent': 'LaYaungHtut-Portfolio',
		Accept: 'application/vnd.github+json',
		'X-GitHub-Api-Version': '2022-11-28'
	};
	if (env.GITHUB_TOKEN) h.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
	return h;
}

async function getJson<T>(url: string): Promise<T> {
	const res = await fetch(url, { headers: headers() });
	if (!res.ok) {
		const remaining = res.headers.get('x-ratelimit-remaining');
		const hint = remaining === '0' ? ' (rate limit reached — set GITHUB_TOKEN)' : '';
		throw new Error(`GitHub ${res.status} for ${url}${hint}`);
	}
	return res.json() as Promise<T>;
}

export interface RemoteRepo {
	id: number;
	name: string;
	full_name: string;
	html_url: string;
	homepage: string | null;
	description: string | null;
	language: string | null;
	topics?: string[];
	stargazers_count: number;
	forks_count: number;
	fork: boolean;
	archived: boolean;
	pushed_at: string | null;
	created_at: string;
}

/** All public repos owned by the user (paginated). */
export async function fetchRepos(): Promise<RemoteRepo[]> {
	const all: RemoteRepo[] = [];
	for (let page = 1; page <= 10; page++) {
		const batch = await getJson<RemoteRepo[]>(
			`${API}/users/${githubUsername()}/repos?type=owner&per_page=100&page=${page}`
		);
		all.push(...batch);
		if (batch.length < 100) break;
	}
	return all;
}

/** Bytes of code per language for one repo. */
export async function fetchLanguages(fullName: string): Promise<Record<string, number>> {
	return getJson<Record<string, number>>(`${API}/repos/${fullName}/languages`);
}

/** README rendered to HTML by GitHub (already sanitized there), or null if the repo has none. */
export async function fetchReadmeHtml(fullName: string): Promise<string | null> {
	const res = await fetch(`${API}/repos/${fullName}/readme`, {
		headers: { ...headers(), Accept: 'application/vnd.github.html+json' }
	});
	if (res.status === 404) return null;
	if (!res.ok) throw new Error(`GitHub ${res.status} for ${fullName} README`);
	return absolutizeReadmeLinks(await res.text(), fullName);
}

/** Relative links/images in a README point into the repo, so make them absolute GitHub URLs. */
export function absolutizeReadmeLinks(html: string, fullName: string): string {
	return html.replace(
		/\b(src|href)="(?![a-z][a-z0-9+.-]*:|\/\/|#)\/?([^"]*)"/gi,
		(_, attr: string, path: string) =>
			attr.toLowerCase() === 'src'
				? `${attr}="https://raw.githubusercontent.com/${fullName}/HEAD/${path}"`
				: `${attr}="https://github.com/${fullName}/blob/HEAD/${path}"`
	);
}

interface ContributionsResponse {
	data?: {
		user: {
			contributionsCollection: {
				totalCommitContributions: number;
				totalPullRequestContributions: number;
				totalIssueContributions: number;
				totalPullRequestReviewContributions: number;
				restrictedContributionsCount: number;
				contributionCalendar: {
					totalContributions: number;
					weeks: Array<{ contributionDays: Array<{ date: string; contributionCount: number }> }>;
				};
				commitContributionsByRepository: Array<{
					repository: { name: string; owner: { login: string } };
					contributions: { totalCount: number };
				}>;
			};
		} | null;
	};
	errors?: Array<{ message: string }>;
}

const CONTRIBUTIONS_QUERY = `
query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      totalPullRequestReviewContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        repository { name owner { login } }
        contributions { totalCount }
      }
    }
  }
}`;

/**
 * Last-year contribution summary plus per-repo commit counts (keyed by repo
 * name, own repos only). Returns null when no token is configured.
 */
export async function fetchContributions(): Promise<{
	snapshot: ContributionSnapshot;
	commitsByRepo: Map<string, number>;
} | null> {
	if (!env.GITHUB_TOKEN) return null;

	const res = await fetch(`${API}/graphql`, {
		method: 'POST',
		headers: { ...headers(), 'Content-Type': 'application/json' },
		body: JSON.stringify({ query: CONTRIBUTIONS_QUERY, variables: { login: githubUsername() } })
	});
	if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}`);

	const body = (await res.json()) as ContributionsResponse;
	if (body.errors?.length) throw new Error(`GitHub GraphQL: ${body.errors[0].message}`);
	const c = body.data?.user?.contributionsCollection;
	if (!c) throw new Error(`GitHub user "${githubUsername()}" not found`);

	const login = githubUsername().toLowerCase();
	const commitsByRepo = new Map<string, number>();
	for (const entry of c.commitContributionsByRepository) {
		if (entry.repository.owner.login.toLowerCase() !== login) continue;
		commitsByRepo.set(entry.repository.name, entry.contributions.totalCount);
	}

	return {
		commitsByRepo,
		snapshot: {
			totalContributions: c.contributionCalendar.totalContributions,
			commits: c.totalCommitContributions,
			pullRequests: c.totalPullRequestContributions,
			issues: c.totalIssueContributions,
			reviews: c.totalPullRequestReviewContributions,
			restricted: c.restrictedContributionsCount,
			calendar: c.contributionCalendar.weeks.flatMap((w) =>
				w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
			),
			fetchedAt: new Date().toISOString()
		}
	};
}
