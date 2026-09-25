import { describe, expect, it } from 'vitest';
import { fetchGitHubRepos, getBrainNeuralGraph } from './github';

describe('GitHub & Neural Brain Graph', () => {
	it('fetches or falls back to public repositories for LayaungHtut', async () => {
		const repos = await fetchGitHubRepos();
		expect(repos.length).toBeGreaterThan(0);

		const repoNames = repos.map((r) => r.name);
		expect(repoNames).toContain('LaYaungHtut_Portfolio');
		expect(repoNames).toContain('Multi-Agent_Software_Engineer');
		expect(repoNames).toContain('yangon-route-wiz');
	});

	it('builds a complete neural brain graph with nodes and synapses', async () => {
		const graph = await getBrainNeuralGraph();

		expect(graph.nodes.length).toBeGreaterThan(0);
		expect(graph.links.length).toBeGreaterThan(0);
		expect(graph.stats.totalNeurons).toBe(graph.nodes.length);
		expect(graph.stats.totalSynapses).toBe(graph.links.length);
		expect(graph.stats.dominantLanguage).toBeDefined();

		// Every node has valid coordinates and an anatomical brain lobe
		for (const node of graph.nodes) {
			expect(typeof node.x).toBe('number');
			expect(typeof node.y).toBe('number');
			expect(node.radius).toBeGreaterThan(0);
			expect([
				'nucleus',
				'frontal',
				'left-hemisphere',
				'right-hemisphere',
				'temporal',
				'occipital'
			]).toContain(node.lobe);
		}
	});

	it('assigns appropriate lobes to specific domains', async () => {
		const graph = await getBrainNeuralGraph();

		const portfolioNode = graph.nodes.find((n) => n.name === 'LaYaungHtut_Portfolio');
		expect(portfolioNode?.lobe).toBe('nucleus');

		const agentNode = graph.nodes.find((n) => n.name === 'Multi-Agent_Software_Engineer');
		expect(agentNode?.lobe).toBe('left-hemisphere');

		const vfxNode = graph.nodes.find((n) =>
			n.name.includes('Real-Time_Computer_Vision_Anime_VFX_Engine')
		);
		expect(vfxNode?.lobe).toBe('right-hemisphere');
	});
});
