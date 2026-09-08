import { db } from '$lib/server/db';
import { activityLog } from '$lib/server/db/schema';

/** Records an admin action for the activity feed shown on the dashboard. */
export async function logActivity(
	userId: number | null,
	action: string,
	entityType?: string,
	entityId?: string | number
) {
	await db.insert(activityLog).values({
		userId,
		action,
		entityType,
		entityId: entityId !== undefined ? String(entityId) : undefined
	});
}
