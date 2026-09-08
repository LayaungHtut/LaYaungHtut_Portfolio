import type { PageServerLoad } from './$types';
import { listPublishedNowEntries, lastNowUpdate } from '$lib/server/db/repositories/content';

const categoryLabels: Record<string, string> = {
	learning: 'Currently learning',
	building: 'Currently building',
	exploring: 'Currently exploring',
	involved: 'Currently involved in',
	thinking: 'Currently thinking about',
	next: 'Next'
};

export const load: PageServerLoad = async () => {
	const [entries, updatedAt] = await Promise.all([listPublishedNowEntries(), lastNowUpdate()]);

	const grouped = Object.keys(categoryLabels).map((category) => ({
		category,
		label: categoryLabels[category],
		entries: entries.filter((e) => e.category === category)
	}));

	return { grouped, updatedAt };
};
