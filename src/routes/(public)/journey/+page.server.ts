import type { PageServerLoad } from './$types';
import {
	listPublishedAchievements,
	listPublishedLeadership,
	listPublishedYouthContent
} from '$lib/server/db/repositories/content';

export const load: PageServerLoad = async () => {
	const [achievements, leadership, youth] = await Promise.all([
		listPublishedAchievements(),
		listPublishedLeadership(),
		listPublishedYouthContent()
	]);

	return { achievements, leadership, youth };
};
