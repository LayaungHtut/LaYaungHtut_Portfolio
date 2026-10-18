import { describe, expect, it } from 'vitest';
import { buildSkillGraph } from './githubGraph';

function repo(overrides: Partial<Parameters<typeof buildSkillGraph>[0][number]> = {}) {
	return {
		name: 'repo',
		htmlUrl: 'https://github.com/x/repo',
		description: null,
		customDescription: null,
		language: 'TypeScript',
		languages: { TypeScript: 1000 },
		topics: [],
		commitCount: 0,
		stars: 0,
		pushedAt: null,
		isFork: false,
		...overrides
	};
}

describe('buildSkillGraph', () => {
	it('aggregates language bytes into skill nodes ranked by share', () => {
		const graph = buildSkillGraph(
			[
				repo({ name: 'a', languages: { TypeScript: 3000, CSS: 1000 } }),
				repo({ name: 'b', language: 'Python', languages: { Python: 4000 } })
			],
			'me'
		);
		const skills = graph.nodes.filter((n) => n.kind === 'skill');
		expect(skills.map((s) => s.label)).toEqual(['Python', 'TypeScript', 'CSS']);
		expect(skills.find((s) => s.label === 'CSS')?.share).toBeCloseTo(1000 / 8000);
		expect(graph.stats.topSkill).toBe('Python');
	});

	it('links a repo only to languages above the minimum share', () => {
		const graph = buildSkillGraph(
			[repo({ name: 'a', languages: { TypeScript: 950, Shell: 50 } })],
			'me'
		);
		const targets = graph.links.filter((l) => l.target === 'repo:a').map((l) => l.source);
		expect(targets).toEqual(['lang:TypeScript']);
	});

	it('ignores fork code in skill totals but still shows the fork', () => {
		const graph = buildSkillGraph(
			[repo({ name: 'fork', isFork: true, language: 'Go', languages: { Go: 99999 } })],
			'me'
		);
		expect(graph.nodes.some((n) => n.id === 'lang:Go')).toBe(false);
		expect(graph.nodes.some((n) => n.id === 'repo:fork')).toBe(true);
		expect(graph.links).toContainEqual({ source: 'core', target: 'repo:fork', strength: 0.2 });
	});

	it('adds topics shared by two or more repos', () => {
		const graph = buildSkillGraph(
			[repo({ name: 'a', topics: ['ai', 'solo'] }), repo({ name: 'b', topics: ['ai'] })],
			'me'
		);
		expect(graph.nodes.some((n) => n.id === 'topic:ai')).toBe(true);
		expect(graph.nodes.some((n) => n.id === 'topic:solo')).toBe(false);
	});

	it('sizes repos by commits on a log scale', () => {
		const graph = buildSkillGraph(
			[repo({ name: 'big', commitCount: 500 }), repo({ name: 'none', commitCount: 0 })],
			'me'
		);
		const w = (id: string) => graph.nodes.find((n) => n.id === id)!.weight;
		expect(w('repo:big')).toBe(1);
		expect(w('repo:none')).toBe(0.2);
		expect(graph.stats.commits).toBe(500);
	});
});
