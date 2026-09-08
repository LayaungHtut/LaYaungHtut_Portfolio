import { z } from 'zod';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const projectSchema = z.object({
	title: z.string().trim().min(1, 'Title is required').max(255),
	slug: z
		.string()
		.trim()
		.min(1, 'Slug is required')
		.max(255)
		.regex(slugPattern, 'Slug must be lowercase, alphanumeric, hyphen-separated'),
	projectNumber: z.string().trim().max(20).optional().or(z.literal('')),
	shortDescription: z.string().trim().min(1, 'Short description is required'),
	longDescription: z.string().trim().optional().or(z.literal('')),
	category: z.string().trim().max(100).optional().or(z.literal('')),
	status: z.enum(['planning', 'in-progress', 'completed', 'maintained']).default('completed'),
	featured: z.boolean().default(false),
	githubUrl: z.string().trim().url().optional().or(z.literal('')),
	liveUrl: z.string().trim().url().optional().or(z.literal('')),
	heroImage: z.string().trim().optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	published: z.boolean().default(false),
	seoTitle: z.string().trim().max(255).optional().or(z.literal('')),
	seoDescription: z.string().trim().optional().or(z.literal('')),
	ogImage: z.string().trim().optional().or(z.literal('')),
	technologyIds: z.array(z.coerce.number().int()).default([])
});

export const caseStudySchema = z.object({
	problem: z.string().trim().optional().or(z.literal('')),
	goal: z.string().trim().optional().or(z.literal('')),
	process: z.string().trim().optional().or(z.literal('')),
	architecture: z.string().trim().optional().or(z.literal('')),
	technicalDecisions: z.string().trim().optional().or(z.literal('')),
	challenges: z.string().trim().optional().or(z.literal('')),
	solutions: z.string().trim().optional().or(z.literal('')),
	result: z.string().trim().optional().or(z.literal('')),
	lessonsLearned: z.string().trim().optional().or(z.literal(''))
});

export type ProjectInput = z.infer<typeof projectSchema>;
export type CaseStudyInput = z.infer<typeof caseStudySchema>;
