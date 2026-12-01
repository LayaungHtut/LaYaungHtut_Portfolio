/**
 * Turns on (or off) two-factor authentication for one account.
 *
 * Usage: npm run admin:2fa -- --email you@example.com
 *        npm run admin:2fa -- --email you@example.com --disable
 *
 * The secret is printed here and never sent anywhere — type it into your
 * authenticator app (Google Authenticator, Authy, Aegis, 1Password) by hand.
 */
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from '../src/lib/server/db/schema';
import { generateTotpSecret, totpUri, totpCode } from '../src/lib/server/auth/totp';

function arg(name: string): string | undefined {
	const idx = process.argv.indexOf(`--${name}`);
	return idx !== -1 ? process.argv[idx + 1] : undefined;
}

async function main() {
	const email = arg('email')?.trim().toLowerCase();
	if (!email) {
		console.error('Usage: npm run admin:2fa -- --email you@example.com [--disable]');
		process.exit(1);
	}
	if (!process.env.DATABASE_URL) {
		console.error('DATABASE_URL is not set. Check your .env file.');
		process.exit(1);
	}

	const db = drizzle(neon(process.env.DATABASE_URL), { schema });
	const user = await db.query.users.findFirst({ where: eq(schema.users.email, email) });
	if (!user) {
		console.error(`No user with email ${email}. Create one with: npm run admin:create`);
		process.exit(1);
	}

	if (process.argv.includes('--disable')) {
		await db.update(schema.users).set({ totpSecret: null }).where(eq(schema.users.id, user.id));
		console.log(`Two-factor authentication disabled for ${email}.`);
		return;
	}

	if (user.totpSecret) {
		console.error(
			`${email} already has 2FA enabled. Run with --disable first if you want a new secret.`
		);
		process.exit(1);
	}

	const secret = generateTotpSecret();
	await db.update(schema.users).set({ totpSecret: secret }).where(eq(schema.users.id, user.id));

	console.log(`\nTwo-factor authentication enabled for ${email}.\n`);
	console.log('Add this to your authenticator app:\n');
	console.log(`  Secret (type this in):  ${secret.match(/.{1,4}/g)?.join(' ')}`);
	console.log(`  Account label:          ${email}`);
	console.log(`  Type:                   Time-based (TOTP), 6 digits, 30 seconds\n`);
	console.log(`  Or import this URI:     ${totpUri(secret, email)}\n`);
	console.log(
		`Check it works — your app should show right now: ${totpCode(secret, Math.floor(Date.now() / 1000 / 30))}`
	);
	console.log('\nKeep the secret somewhere safe. Lost your phone? Run this with --disable.\n');
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
