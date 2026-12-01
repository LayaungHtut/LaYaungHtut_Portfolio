import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // RFC 4648 base32, what authenticator apps expect
const STEP_SECONDS = 30;
const DIGITS = 6;

export function generateTotpSecret(): string {
	return base32Encode(randomBytes(20));
}

export function base32Encode(bytes: Buffer): string {
	let bits = 0;
	let value = 0;
	let out = '';
	for (const byte of bytes) {
		value = (value << 8) | byte;
		bits += 8;
		while (bits >= 5) {
			out += ALPHABET[(value >>> (bits - 5)) & 31];
			bits -= 5;
		}
	}
	if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
	return out;
}

export function base32Decode(secret: string): Buffer {
	let bits = 0;
	let value = 0;
	const out: number[] = [];
	for (const char of secret.replace(/=+$/, '').toUpperCase()) {
		const index = ALPHABET.indexOf(char);
		if (index === -1) continue; // ignore spaces/hyphens people paste in
		value = (value << 5) | index;
		bits += 5;
		if (bits >= 8) {
			out.push((value >>> (bits - 8)) & 0xff);
			bits -= 8;
		}
	}
	return Buffer.from(out);
}

/** The 6-digit code for one 30-second counter step (RFC 6238, HMAC-SHA1). */
export function totpCode(secret: string, counter: number): string {
	const buf = Buffer.alloc(8);
	buf.writeBigUInt64BE(BigInt(counter));
	const digest = createHmac('sha1', base32Decode(secret)).update(buf).digest();
	const offset = digest[digest.length - 1] & 0x0f;
	const binary = digest.readUInt32BE(offset) & 0x7fffffff;
	return String(binary % 10 ** DIGITS).padStart(DIGITS, '0');
}

/**
 * Accepts the current code plus one step either side, which covers clock drift
 * between the phone and the server.
 */
export function verifyTotp(secret: string, code: string, now: number = Date.now()): boolean {
	const cleaned = code.replace(/\D/g, '');
	if (cleaned.length !== DIGITS) return false;
	const counter = Math.floor(now / 1000 / STEP_SECONDS);
	for (const step of [-1, 0, 1]) {
		const expected = Buffer.from(totpCode(secret, counter + step));
		if (timingSafeEqual(Buffer.from(cleaned), expected)) return true;
	}
	return false;
}

/** The URI an authenticator app imports. `account` is only a label shown in the app. */
export function totpUri(secret: string, account: string, issuer = 'La Yaung Htut CMS'): string {
	const label = encodeURIComponent(`${issuer}:${account}`);
	return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=${DIGITS}&period=${STEP_SECONDS}`;
}
