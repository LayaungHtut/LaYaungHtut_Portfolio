import { describe, it, expect } from 'vitest';
import { base32Encode, base32Decode, totpCode, verifyTotp, generateTotpSecret } from './totp';

// RFC 6238 appendix B test vectors (SHA-1, secret "12345678901234567890"),
// truncated to the 6 digits we use.
const RFC_SECRET = base32Encode(Buffer.from('12345678901234567890'));
const VECTORS: [number, string][] = [
	[59, '287082'],
	[1111111109, '081804'],
	[1111111111, '050471'],
	[1234567890, '005924'],
	[2000000000, '279037']
];

describe('totp', () => {
	it('matches the RFC 6238 test vectors', () => {
		for (const [seconds, expected] of VECTORS) {
			expect(totpCode(RFC_SECRET, Math.floor(seconds / 30))).toBe(expected);
		}
	});

	it('round-trips base32 and ignores pasted spaces', () => {
		expect(base32Decode(RFC_SECRET).toString()).toBe('12345678901234567890');
		expect(base32Decode('GEZD GNBV GY3T QOJQ GEZD GNBV GY3T QOJQ').toString()).toBe(
			'12345678901234567890'
		);
	});

	it('accepts the current code and one step of drift either way', () => {
		const now = 1111111109 * 1000;
		expect(verifyTotp(RFC_SECRET, '081804', now)).toBe(true);
		expect(verifyTotp(RFC_SECRET, '081804', now + 30_000)).toBe(true);
		expect(verifyTotp(RFC_SECRET, '081804', now - 30_000)).toBe(true);
	});

	it('rejects a stale code, a wrong code and junk', () => {
		const now = 1111111109 * 1000;
		expect(verifyTotp(RFC_SECRET, '081804', now + 120_000)).toBe(false);
		expect(verifyTotp(RFC_SECRET, '000000', now)).toBe(false);
		expect(verifyTotp(RFC_SECRET, '', now)).toBe(false);
		expect(verifyTotp(RFC_SECRET, 'abcdef', now)).toBe(false);
		expect(verifyTotp(RFC_SECRET, '12345678', now)).toBe(false);
	});

	it('generates 32-character (160-bit) secrets', () => {
		expect(generateTotpSecret()).toMatch(/^[A-Z2-7]{32}$/);
	});
});
