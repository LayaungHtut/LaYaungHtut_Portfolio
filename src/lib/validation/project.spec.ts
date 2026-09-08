import { describe, expect, it } from 'vitest';
import { projectSchema } from './project';

const validInput = {
	title: 'Live Polling Platform',
	slug: 'live-polling-platform',
	shortDescription: 'A real-time polling app.',
	status: 'completed' as const,
	technologyIds: [1, 2]
};

describe('projectSchema', () => {
	it('accepts a valid project', () => {
		const result = projectSchema.safeParse(validInput);
		expect(result.success).toBe(true);
	});

	it('rejects a missing title', () => {
		const result = projectSchema.safeParse({ ...validInput, title: '' });
		expect(result.success).toBe(false);
	});

	it('rejects an uppercase or spaced slug', () => {
		expect(projectSchema.safeParse({ ...validInput, slug: 'Live Polling' }).success).toBe(false);
		expect(projectSchema.safeParse({ ...validInput, slug: 'Live-Polling' }).success).toBe(false);
	});

	it('rejects an invalid GitHub URL', () => {
		const result = projectSchema.safeParse({ ...validInput, githubUrl: 'not-a-url' });
		expect(result.success).toBe(false);
	});

	it('defaults featured/published to false and order to 0', () => {
		const result = projectSchema.parse(validInput);
		expect(result.featured).toBe(false);
		expect(result.published).toBe(false);
		expect(result.order).toBe(0);
	});
});
