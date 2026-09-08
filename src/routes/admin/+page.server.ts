import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import {
	projects,
	experiments,
	achievements,
	technologies,
	activityLog,
	users
} from '$lib/server/db/schema';
import { desc, eq } from 'drizzle-orm';

export const load: PageServerLoad = async () => {
	const [allProjects, allExperiments, allAchievements, allTechnologies, recentActivity] =
		await Promise.all([
			db.select().from(projects),
			db.select().from(experiments),
			db.select().from(achievements),
			db.select().from(technologies),
			db
				.select({
					id: activityLog.id,
					action: activityLog.action,
					createdAt: activityLog.createdAt,
					userName: users.name
				})
				.from(activityLog)
				.leftJoin(users, eq(activityLog.userId, users.id))
				.orderBy(desc(activityLog.createdAt))
				.limit(10)
		]);

	return {
		stats: {
			projectsPublished: allProjects.filter((p) => p.published).length,
			projectsDraft: allProjects.filter((p) => !p.published).length,
			experiments: allExperiments.length,
			achievements: allAchievements.length,
			technologies: allTechnologies.length
		},
		recentActivity
	};
};
