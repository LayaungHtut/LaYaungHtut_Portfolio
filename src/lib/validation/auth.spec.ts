import { describe, expect, it } from 'vitest';
import { loginSchema } from './auth';

describe('loginSchema', () => {
	it('accepts a valid login and lowercases the email', () => {
		const result = loginSchema.parse({ email: 'La.Yaung@Example.com', password: 'secret123' });
		expect(result.email).toBe('la.yaung@example.com');
	});

	it('rejects an invalid email', () => {
		expect(loginSchema.safeParse({ email: 'not-an-email', password: 'secret' }).success).toBe(
			false
		);
	});

	it('rejects an empty password', () => {
		expect(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success).toBe(false);
	});
});
