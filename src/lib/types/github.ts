export type BrainLobe =
	'nucleus' | 'frontal' | 'left-hemisphere' | 'right-hemisphere' | 'temporal' | 'occipital';

export interface GitHubRepo {
	id: number;
	name: string;
	fullName: string;
	htmlUrl: string;
	description: string | null;
	fork: boolean;
	createdAt: string;
	updatedAt: string;
	pushedAt: string;
	language: string | null;
	stars: number;
	forks: number;
	openIssues: number;
	topics: string[];
	size: number;
}

export interface NeuralNode {
	id: string;
	name: string;
	repo: GitHubRepo;
	x: number;
	y: number;
	vx: number;
	vy: number;
	radius: number;
	color: string;
	pulsePhase: number;
	activityLevel: number;
	lobe: BrainLobe;
	targetX: number;
	targetY: number;
	caseStudySlug?: string;
	isRecentPush?: boolean;
}

export interface SynapseLink {
	id: string;
	source: string;
	target: string;
	strength: number;
	reason: 'language' | 'cluster' | 'timeline' | 'inter-hemisphere';
	curvature: number;
}

export interface ActionPotential {
	id: string;
	sourceId: string;
	targetId: string;
	progress: number;
	speed: number;
	size: number;
	color: string;
}

export interface NeuralGraphData {
	nodes: NeuralNode[];
	links: SynapseLink[];
	stats: {
		totalNeurons: number;
		totalSynapses: number;
		dominantLanguage: string;
		lastPushedRepo: string;
		lastPushedAt: string;
	};
	lastFetched: string;
}
