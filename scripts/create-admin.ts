/**
 * Creates the first admin user. There is no public registration route by
 * design — this script is the only way to create an account.
 *
 * Usage: npm run admin:create -- --email you@example.com --password "..." --name "La Yaung Htut"
 * Forgot your password? Same command plus --reset.
 */
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, like } from 'drizzle-orm';
import { scrypt, randomBytes } from 'node:crypto';
import { promisify } from 'node:util';
import * as schema from '../src/lib/server/db/schema';

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16).toString('hex');
	const derivedKey = (await scryptAsync(password, salt, 64)) as Buffer;
	return `${salt}:${derivedKey.toString('hex')}`;
}

function arg(name: string): string | undefined {
	const idx = process.argv.indexOf(`--${name}`);
	return idx !== -1 ? process.argv[idx + 1] : undefined;
}

async function main() {
	const email = arg('email');
	const password = arg('password');
	const name = arg('name') ?? 'La Yaung Htut';

	if (!email || !password) {
		console.error(
			'Usage: npm run admin:create -- --email you@example.com --password "..." [--name "..."]'
		);
		process.exit(1);
	}
	if (password.length < 8) {
		console.error('Password must be at least 8 characters.');
		process.exit(1);
	}
	if (!process.env.DATABASE_URL) {
		console.error('DATABASE_URL is not set. Copy .env.example to .env first.');
		process.exit(1);
	}

	const db = drizzle(neon(process.env.DATABASE_URL), { schema });

	const existing = await db.query.users.findFirst({
		where: eq(schema.users.email, email.toLowerCase())
	});
	const passwordHash = await hashPassword(password);

	if (existing) {
		if (!process.argv.includes('--reset')) {
			console.error(
				`A user with email ${email} already exists. Add --reset to change its password.`
			);
			process.exit(1);
		}
		await db.update(schema.users).set({ passwordHash }).where(eq(schema.users.id, existing.id));
		// Log out every old session and clear any login lockout from failed attempts.
		await db.delete(schema.sessions).where(eq(schema.sessions.userId, existing.id));
		await db
			.delete(schema.loginAttempts)
			.where(like(schema.loginAttempts.identifier, `${existing.email}:%`));
		console.log(`Password reset for ${email}`);
		process.exit(0);
	}

	if (process.argv.includes('--reset')) {
		console.error(`No user with email ${email} — nothing to reset.`);
		process.exit(1);
	}

	await db.insert(schema.users).values({
		email: email.toLowerCase(),
		passwordHash,
		name,
		role: 'admin'
	});

	console.log(`Admin user created: ${email}`);
	process.exit(0);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
