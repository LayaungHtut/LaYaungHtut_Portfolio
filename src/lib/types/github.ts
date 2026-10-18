/** Contribution totals for the last year, stored as a JSON site setting after each sync. */
export interface ContributionSnapshot {
	totalContributions: number;
	commits: number;
	pullRequests: number;
	issues: number;
	reviews: number;
	/** Contributions to private repos (counted, but without detail). */
	restricted: number;
	/** One entry per day, oldest first. */
	calendar: Array<{ date: string; count: number }>;
	fetchedAt: string;
}

export type SkillNodeKind = 'core' | 'skill' | 'repo';

export interface SkillNode {
	id: string;
	kind: SkillNodeKind;
	label: string;
	/** 0–1, drives node size. */
	weight: number;
	color: string;
	/** Skill nodes: share of all code bytes across visible repos (0–1). */
	share?: number;
	/** Repo nodes. */
	url?: string;
	description?: string | null;
	commits?: number;
	stars?: number;
	pushedAt?: string | null;
}

export interface SkillLink {
	source: string;
	target: string;
	/** 0–1, drives stroke width. */
	strength: number;
}

export interface SkillGraphData {
	nodes: SkillNode[];
	links: SkillLink[];
	stats: {
		repos: number;
		skills: number;
		commits: number;
		topSkill: string | null;
	};
}
