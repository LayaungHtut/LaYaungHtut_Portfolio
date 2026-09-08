import type { PageServerLoad } from './$types';
import { listPublishedExperiments } from '$lib/server/db/repositories/content';

export const load: PageServerLoad = async () => {
	const experiments = await listPublishedExperiments();
	return { experiments };
};
