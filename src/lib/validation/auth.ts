import { z } from 'zod';

export const loginSchema = z.object({
	email: z.string().trim().toLowerCase().email('Enter a valid email'),
	password: z.string().min(1, 'Password is required'),
	remember: z.boolean().default(false),
	// Required only for accounts that have TOTP enabled; checked in the action.
	code: z.string().trim().default('')
});

export type LoginInput = z.infer<typeof loginSchema>;
