import { db } from '$lib/server/db';
import { loginAttempts } from '$lib/server/db/schema';
import { and, eq, gt, sql } from 'drizzle-orm';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;

/**
 * Simple DB-backed login rate limiter keyed by identifier (email or IP).
 * Good enough for a single-instance deployment; swap for Redis if scaling out.
 */
export async function isRateLimited(identifier: string): Promise<boolean> {
	const since = new Date(Date.now() - WINDOW_MS);
	const [{ count }] = await db
		.select({ count: sql<number>`count(*)::int` })
		.from(loginAttempts)
		.where(and(eq(loginAttempts.identifier, identifier), gt(loginAttempts.createdAt, since)));
	return count >= MAX_ATTEMPTS;
}

export async function recordLoginAttempt(identifier: string): Promise<void> {
	await db.insert(loginAttempts).values({ identifier });
}
