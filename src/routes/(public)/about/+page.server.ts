import type { PageServerLoad } from './$types';
import { getProfile } from '$lib/server/db/repositories/content';
import { listAllTechnologies } from '$lib/server/db/repositories/projects';
import { listAllProjects } from '$lib/server/db/repositories/projects';

const processSteps = [
	'Problem',
	'Understand',
	'Break it down',
	'Design',
	'Build',
	'Test',
	'Reflect',
	'Improve'
];

export const load: PageServerLoad = async () => {
	const [profile, technologies, projects] = await Promise.all([
		getProfile(),
		listAllTechnologies(),
		listAllProjects()
	]);

	const grouped = {
		frontend: technologies.filter((t) => t.category === 'frontend'),
		backend: technologies.filter((t) => t.category === 'backend'),
		database: technologies.filter((t) => t.category === 'database'),
		'ai-automation': technologies.filter((t) => t.category === 'ai-automation'),
		other: technologies.filter((t) => t.category === 'other')
	};

	return {
		profile,
		technologies,
		grouped,
		processSteps,
		publishedProjects: projects.filter((p) => p.published)
	};
};
