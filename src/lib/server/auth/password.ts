import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

/** Hash a plaintext password into a `salt:hash` hex string using scrypt. */
export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16).toString('hex');
	const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
	return `${salt}:${derivedKey.toString('hex')}`;
}

/** Verify a plaintext password against a stored `salt:hash` string. Timing-safe. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [salt, hashHex] = stored.split(':');
	if (!salt || !hashHex) return false;
	const derivedKey = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
	const storedBuffer = Buffer.from(hashHex, 'hex');
	if (storedBuffer.length !== derivedKey.length) return false;
	return timingSafeEqual(derivedKey, storedBuffer);
}
