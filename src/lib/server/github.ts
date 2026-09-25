import type {
	GitHubRepo,
	NeuralNode,
	SynapseLink,
	NeuralGraphData,
	BrainLobe
} from '$lib/types/github';
import { FALLBACK_REPOS } from './githubFallback';
import { listPublishedProjects } from './db/repositories/projects';

interface CacheEntry {
	data: GitHubRepo[];
	timestamp: number;
}

let memoryCache: CacheEntry | null = null;
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Fetches public repositories from GitHub for LayaungHtut with intelligent caching
 * and automatic fallback.
 */
export async function fetchGitHubRepos(forceRefresh = false): Promise<GitHubRepo[]> {
	const now = Date.now();

	if (!forceRefresh && memoryCache && now - memoryCache.timestamp < CACHE_TTL_MS) {
		return memoryCache.data;
	}

	try {
		const headers: Record<string, string> = {
			'User-Agent': 'LaYaungHtut-Portfolio',
			Accept: 'application/vnd.github.v3+json'
		};

		if (process.env.GITHUB_TOKEN) {
			headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
		}

		const res = await fetch(
			'https://api.github.com/users/LayaungHtut/repos?per_page=100&sort=pushed',
			{ headers }
		);

		if (!res.ok) {
			console.warn(`[GitHub API] Returned ${res.status}: ${res.statusText}. Using fallback data.`);
			return memoryCache ? memoryCache.data : FALLBACK_REPOS;
		}

		const rawRepos = (await res.json()) as Array<{
			id: number;
			name: string;
			full_name: string;
			html_url: string;
			description: string | null;
			fork: boolean;
			created_at: string;
			updated_at: string;
			pushed_at: string;
			language: string | null;
			stargazers_count: number;
			forks_count: number;
			open_issues_count: number;
			topics?: string[];
			size: number;
		}>;

		if (!Array.isArray(rawRepos) || rawRepos.length === 0) {
			return memoryCache ? memoryCache.data : FALLBACK_REPOS;
		}

		const repos: GitHubRepo[] = rawRepos.map((r) => ({
			id: r.id,
			name: r.name,
			fullName: r.full_name,
			htmlUrl: r.html_url,
			description: r.description,
			fork: r.fork,
			createdAt: r.created_at,
			updatedAt: r.updated_at,
			pushedAt: r.pushed_at,
			language: r.language,
			stars: r.stargazers_count,
			forks: r.forks_count,
			openIssues: r.open_issues_count,
			topics: r.topics ?? [],
			size: r.size
		}));

		memoryCache = { data: repos, timestamp: now };
		return repos;
	} catch (err) {
		console.warn('[GitHub API] Network or parsing error, using fallback repos:', err);
		return memoryCache ? memoryCache.data : FALLBACK_REPOS;
	}
}

/** Clear memory cache (e.g. called from GitHub webhook) */
export function invalidateGitHubCache() {
	memoryCache = null;
}

/** Determine which anatomical brain lobe a repository belongs to */
function classifyLobe(repo: GitHubRepo): BrainLobe {
	const name = repo.name.toLowerCase();
	const lang = repo.language?.toLowerCase() ?? '';
	const desc = (repo.description ?? '').toLowerCase();

	if (name === 'layaunghtut_portfolio' || name === 'layaunghtut') {
		return 'nucleus';
	}

	// Frontal cortex: Flagship civic & routing & SaaS solutions
	if (
		name.includes('queue') ||
		name.includes('route') ||
		name.includes('vpn') ||
		name.includes('saas') ||
		name.includes('sentinel') ||
		name.includes('commission')
	) {
		return 'frontal';
	}

	// Left hemisphere: Logic, AI agents, Python, System tools, Data structures
	if (
		lang === 'python' ||
		name.includes('agent') ||
		name.includes('jarvis') ||
		name.includes('adsc') ||
		name.includes('n8n') ||
		desc.includes('agent') ||
		desc.includes('algorithm')
	) {
		return 'left-hemisphere';
	}

	// Right hemisphere: Graphics, VFX, Games, Creative, Computer Vision, Anime
	if (
		name.includes('vfx') ||
		name.includes('vision') ||
		name.includes('run') ||
		name.includes('anime') ||
		name.includes('lantern') ||
		name.includes('marigold') ||
		name.includes('mochi') ||
		name.includes('chout')
	) {
		return 'right-hemisphere';
	}

	// Temporal & Occipital lobes: Svelte components, Markdown, Starters, Exploration
	if (lang === 'svelte' || name.includes('svelte') || name.includes('markdown')) {
		return 'temporal';
	}

	return 'occipital';
}

/** Language color palette matching cinematic dark brand identity */
function getLanguageColor(language: string | null): string {
	switch (language?.toLowerCase()) {
		case 'typescript':
			return '#6ee7b7'; // Mint / Emerald bioluminescence
		case 'svelte':
			return '#fb923c'; // Warm Amber/Orange
		case 'python':
			return '#818cf8'; // Electric Indigo/Violet
		case 'html':
		case 'css':
			return '#2dd4bf'; // Teal / Cyan
		case 'markdown':
		case 'json':
			return '#f472b6'; // Soft Rose
		default:
			return '#38bdf8'; // Sky Blue
	}
}

/**
 * Builds the complete Brain Neural Graph: nodes (neurons), links (synaptic axons),
 * anatomical lobe target points, and statistics.
 */
export async function getBrainNeuralGraph(forceRefresh = false): Promise<NeuralGraphData> {
	const repos = await fetchGitHubRepos(forceRefresh);

	// Try loading published portfolio projects to cross-link
	let publishedProjects: Array<{ slug: string; title: string; githubUrl: string | null }> = [];
	try {
		publishedProjects = await listPublishedProjects();
	} catch {
		// Ignore if database is not reachable during build/preview
	}

	// Center reference: 900x600 canvas coordinate system
	const centerX = 450;
	const centerY = 300;

	// Target attractor coordinates for anatomical brain lobes
	const lobeCentroids: Record<BrainLobe, { x: number; y: number; rx: number; ry: number }> = {
		nucleus: { x: centerX, y: centerY, rx: 40, ry: 40 },
		frontal: { x: centerX, y: 155, rx: 190, ry: 65 },
		'left-hemisphere': { x: 250, y: 295, rx: 140, ry: 110 },
		'right-hemisphere': { x: 650, y: 295, rx: 140, ry: 110 },
		temporal: { x: 340, y: 440, rx: 120, ry: 75 },
		occipital: { x: 560, y: 440, rx: 120, ry: 75 }
	};

	const now = Date.now();
	const ONE_DAY_MS = 24 * 60 * 60 * 1000;

	// Build Neural Nodes
	const nodes: NeuralNode[] = repos.map((repo, index) => {
		const lobe = classifyLobe(repo);
		const centroid = lobeCentroids[lobe];

		// Distribute neurons organically within each lobe's elliptical cloud
		const angle = (index * 2.39996) % (2 * Math.PI); // Golden angle distribution
		const distanceFactor = Math.sqrt((index % 7) / 7 + 0.15);
		const targetX = centroid.x + Math.cos(angle) * (centroid.rx * distanceFactor);
		const targetY = centroid.y + Math.sin(angle) * (centroid.ry * distanceFactor);

		// Calculate recency & activity level
		const pushTime = new Date(repo.pushedAt).getTime();
		const daysSincePush = Math.max(0, (now - pushTime) / ONE_DAY_MS);
		const isRecentPush = daysSincePush <= 14;
		const activityLevel = Math.max(0.15, Math.min(1.0, 1 - daysSincePush / 90));

		// Sizing: base radius 12px, larger for nucleus/stars/recent push
		let radius = 13;
		if (lobe === 'nucleus') radius = 22;
		else if (isRecentPush) radius = 17;
		else if (repo.stars > 0) radius = 16;
		else if (repo.size > 300) radius = 15;

		// Match with local case study
		const matchedProject = publishedProjects.find(
			(p) =>
				p.slug === repo.name.toLowerCase() ||
				p.slug === repo.name.toLowerCase().replace(/_/g, '-') ||
				(p.githubUrl && p.githubUrl.toLowerCase().includes(repo.name.toLowerCase()))
		);

		return {
			id: repo.name,
			name: repo.name,
			repo,
			x: targetX + (Math.random() - 0.5) * 20,
			y: targetY + (Math.random() - 0.5) * 20,
			vx: 0,
			vy: 0,
			radius,
			color: lobe === 'nucleus' ? '#facc15' : getLanguageColor(repo.language),
			pulsePhase: Math.random() * Math.PI * 2,
			activityLevel,
			lobe,
			targetX,
			targetY,
			caseStudySlug: matchedProject?.slug,
			isRecentPush
		};
	});

	// Build Synapse Links (Axon pathways)
	const links: SynapseLink[] = [];
	const linkSet = new Set<string>();

	function addLink(source: string, target: string, reason: SynapseLink['reason'], strength = 1) {
		if (source === target) return;
		const key = [source, target].sort().join('--');
		if (linkSet.has(key)) return;
		linkSet.add(key);
		links.push({
			id: key,
			source,
			target,
			strength,
			reason,
			curvature: (Math.random() - 0.5) * 0.4
		});
	}

	// 1. Connect central nucleus (LYH portfolio) to landmark nodes in each lobe
	const nucleusNode = nodes.find((n) => n.lobe === 'nucleus') ?? nodes[0];
	if (nucleusNode) {
		const landmarks = ['frontal', 'left-hemisphere', 'right-hemisphere', 'temporal', 'occipital'];
		for (const lobe of landmarks) {
			const lobeNodes = nodes.filter((n) => n.lobe === lobe);
			if (lobeNodes.length > 0) {
				// Connect to most recently pushed node in this lobe
				const topNode = lobeNodes.sort(
					(a, b) => new Date(b.repo.pushedAt).getTime() - new Date(a.repo.pushedAt).getTime()
				)[0];
				addLink(nucleusNode.id, topNode.id, 'inter-hemisphere', 1.4);
			}
		}
	}

	// 2. Connect neurons within each lobe (Cortical neural clustering)
	const lobeGroups = new Map<BrainLobe, NeuralNode[]>();
	for (const node of nodes) {
		const list = lobeGroups.get(node.lobe) ?? [];
		list.push(node);
		lobeGroups.set(node.lobe, list);
	}

	for (const [, group] of lobeGroups) {
		for (let i = 0; i < group.length; i++) {
			// Connect to 1-2 nearest neighbors in the same lobe
			const neighbors = group
				.filter((_, idx) => idx !== i)
				.sort((a, b) => {
					const distA = Math.hypot(a.targetX - group[i].targetX, a.targetY - group[i].targetY);
					const distB = Math.hypot(b.targetX - group[i].targetX, b.targetY - group[i].targetY);
					return distA - distB;
				})
				.slice(0, 2);

			for (const neighbor of neighbors) {
				addLink(group[i].id, neighbor.id, 'cluster', 1.0);
			}
		}
	}

	// 3. Connect shared language pathways (Syntactic neural pathways)
	const languageGroups = new Map<string, NeuralNode[]>();
	for (const node of nodes) {
		const lang = node.repo.language ?? 'Other';
		const list = languageGroups.get(lang) ?? [];
		list.push(node);
		languageGroups.set(lang, list);
	}

	for (const [, group] of languageGroups) {
		if (group.length > 1) {
			for (let i = 0; i < group.length - 1; i++) {
				if (i % 2 === 0) {
					addLink(group[i].id, group[i + 1].id, 'language', 0.8);
				}
			}
		}
	}

	// 4. Inter-hemispheric bridges (Corpus Callosum): connect AI/Python agents to Svelte/interactive UIs
	const pythonNodes = nodes.filter((n) => n.repo.language === 'Python');
	const svelteNodes = nodes.filter((n) => n.repo.language === 'Svelte');
	if (pythonNodes.length > 0 && svelteNodes.length > 0) {
		addLink(pythonNodes[0].id, svelteNodes[0].id, 'inter-hemisphere', 1.2);
		if (pythonNodes[1] && svelteNodes[1]) {
			addLink(pythonNodes[1].id, svelteNodes[1].id, 'inter-hemisphere', 1.1);
		}
	}

	// Dominant language calculation
	const langCounts: Record<string, number> = {};
	for (const repo of repos) {
		const lang = repo.language ?? 'Other';
		langCounts[lang] = (langCounts[lang] ?? 0) + 1;
	}
	let dominantLanguage = 'TypeScript';
	let maxCount = 0;
	for (const [lang, count] of Object.entries(langCounts)) {
		if (count > maxCount) {
			maxCount = count;
			dominantLanguage = lang;
		}
	}

	const sortedByPush = [...repos].sort(
		(a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime()
	);
	const latestRepo = sortedByPush[0] ?? repos[0];

	return {
		nodes,
		links,
		stats: {
			totalNeurons: nodes.length,
			totalSynapses: links.length,
			dominantLanguage,
			lastPushedRepo: latestRepo.name,
			lastPushedAt: latestRepo.pushedAt
		},
		lastFetched: new Date().toISOString()
	};
}
