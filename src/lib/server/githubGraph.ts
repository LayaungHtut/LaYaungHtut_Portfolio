/**
 * Builds the skills "brain" graph from curated GitHub repos. Pure function —
 * no I/O — so it's cheap to run per request and easy to test.
 *
 * Shape: a core node (you) → skill nodes (languages by bytes of code, plus
 * topics shared by 2+ repos) → repo nodes (sized by last-year commits).
 */
import type { GithubRepo } from '$lib/server/db/schema';
import type { SkillGraphData, SkillLink, SkillNode } from '$lib/types/github';
import { languageColor } from '$lib/languageColor';

type GraphRepo = Pick<
	GithubRepo,
	| 'name'
	| 'htmlUrl'
	| 'description'
	| 'customDescription'
	| 'language'
	| 'languages'
	| 'topics'
	| 'commitCount'
	| 'stars'
	| 'pushedAt'
	| 'isFork'
>;

const MAX_LANGUAGES = 12;
/** A language must be at least this share of a repo's code to link to it. */
const REPO_LANGUAGE_MIN_SHARE = 0.1;

export const CORE_COLOR = '#6ee7b7';
const TOPIC_COLOR = '#a1a1aa';

export function buildSkillGraph(repos: GraphRepo[], owner: string): SkillGraphData {
	const own = repos.filter((r) => !r.isFork);

	// Aggregate bytes per language across all curated repos.
	const bytesByLanguage = new Map<string, number>();
	for (const repo of own) {
		for (const [lang, bytes] of Object.entries(repo.languages)) {
			bytesByLanguage.set(lang, (bytesByLanguage.get(lang) ?? 0) + bytes);
		}
	}
	const totalBytes = [...bytesByLanguage.values()].reduce((a, b) => a + b, 0);
	const topLanguages = [...bytesByLanguage.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, MAX_LANGUAGES);
	const maxLangBytes = topLanguages[0]?.[1] ?? 1;

	const topicCounts = new Map<string, number>();
	for (const repo of repos) {
		for (const topic of repo.topics) topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1);
	}
	const languageIds = new Set(topLanguages.map(([l]) => l.toLowerCase()));
	const sharedTopics = [...topicCounts.entries()]
		.filter(([t, n]) => n >= 2 && !languageIds.has(t.toLowerCase()))
		.sort((a, b) => b[1] - a[1])
		.slice(0, 10);
	const maxTopic = sharedTopics[0]?.[1] ?? 1;

	const maxCommits = Math.max(1, ...repos.map((r) => r.commitCount));

	const nodes: SkillNode[] = [
		{ id: 'core', kind: 'core', label: owner, weight: 1, color: CORE_COLOR }
	];
	const links: SkillLink[] = [];

	for (const [lang, bytes] of topLanguages) {
		const id = `lang:${lang}`;
		nodes.push({
			id,
			kind: 'skill',
			label: lang,
			weight: Math.sqrt(bytes / maxLangBytes),
			color: languageColor(lang),
			share: totalBytes > 0 ? bytes / totalBytes : 0
		});
		links.push({ source: 'core', target: id, strength: Math.sqrt(bytes / maxLangBytes) });
	}

	for (const [topic, count] of sharedTopics) {
		const id = `topic:${topic}`;
		nodes.push({
			id,
			kind: 'skill',
			label: `#${topic}`,
			weight: 0.35 * (count / maxTopic) + 0.15,
			color: TOPIC_COLOR
		});
		links.push({ source: 'core', target: id, strength: 0.2 });
	}

	const langNodeIds = new Set(topLanguages.map(([l]) => l));
	const topicNodeIds = new Set(sharedTopics.map(([t]) => t));

	for (const repo of repos) {
		const id = `repo:${repo.name}`;
		nodes.push({
			id,
			kind: 'repo',
			label: repo.name,
			// log scale so one huge repo doesn't dwarf everything else
			weight: 0.2 + 0.8 * (Math.log1p(repo.commitCount) / Math.log1p(maxCommits)),
			color: languageColor(repo.language ?? ''),
			url: repo.htmlUrl,
			description: repo.customDescription || repo.description,
			commits: repo.commitCount,
			stars: repo.stars,
			pushedAt: repo.pushedAt ? repo.pushedAt.toISOString() : null
		});

		const repoBytes = Object.values(repo.languages).reduce((a, b) => a + b, 0);
		let linked = false;
		for (const [lang, bytes] of Object.entries(repo.languages)) {
			const share = repoBytes > 0 ? bytes / repoBytes : 0;
			if (langNodeIds.has(lang) && share >= REPO_LANGUAGE_MIN_SHARE) {
				links.push({ source: `lang:${lang}`, target: id, strength: share });
				linked = true;
			}
		}
		// Forks / empty repos have no byte data: fall back to the primary language.
		if (!linked && repo.language && langNodeIds.has(repo.language)) {
			links.push({ source: `lang:${repo.language}`, target: id, strength: 0.5 });
			linked = true;
		}
		for (const topic of repo.topics) {
			if (topicNodeIds.has(topic)) {
				links.push({ source: `topic:${topic}`, target: id, strength: 0.25 });
				linked = true;
			}
		}
		if (!linked) links.push({ source: 'core', target: id, strength: 0.2 });
	}

	return {
		nodes,
		links,
		stats: {
			repos: repos.length,
			skills: topLanguages.length,
			commits: repos.reduce((a, r) => a + r.commitCount, 0),
			topSkill: topLanguages[0]?.[0] ?? null
		}
	};
}
