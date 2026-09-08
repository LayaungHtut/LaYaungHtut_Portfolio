import { z } from 'zod';

export const nowEntrySchema = z.object({
	category: z.enum(['learning', 'building', 'exploring', 'involved', 'thinking', 'next']),
	title: z.string().trim().min(1),
	content: z.string().trim().optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	published: z.boolean().default(true)
});

export const achievementSchema = z.object({
	title: z.string().trim().min(1),
	year: z.coerce.number().int().min(2000).max(2100),
	category: z.string().trim().max(100).optional().or(z.literal('')),
	description: z.string().trim().optional().or(z.literal('')),
	whyItMattered: z.string().trim().optional().or(z.literal('')),
	whatILearned: z.string().trim().optional().or(z.literal('')),
	image: z.string().trim().optional().or(z.literal('')),
	link: z.string().trim().url().optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	published: z.boolean().default(false)
});

export const experimentSchema = z.object({
	title: z.string().trim().min(1),
	slug: z
		.string()
		.trim()
		.min(1)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, hyphen-separated'),
	description: z.string().trim().optional().or(z.literal('')),
	category: z.string().trim().max(100).optional().or(z.literal('')),
	status: z.enum(['exploring', 'active', 'completed', 'archived']).default('exploring'),
	repositoryUrl: z.string().trim().url().optional().or(z.literal('')),
	demoUrl: z.string().trim().url().optional().or(z.literal('')),
	image: z.string().trim().optional().or(z.literal('')),
	lessonsLearned: z.string().trim().optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	published: z.boolean().default(false),
	technologyIds: z.array(z.coerce.number().int()).default([])
});

export const technologySchema = z.object({
	name: z.string().trim().min(1).max(100),
	slug: z
		.string()
		.trim()
		.min(1)
		.max(100)
		.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase, hyphen-separated'),
	category: z.enum(['frontend', 'backend', 'database', 'ai-automation', 'other']),
	description: z.string().trim().optional().or(z.literal('')),
	icon: z.string().trim().max(100).optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	featured: z.boolean().default(false)
});

export const faqSchema = z.object({
	question: z.string().trim().min(1),
	answer: z.string().trim().min(1),
	category: z.string().trim().max(100).optional().or(z.literal('')),
	order: z.coerce.number().int().default(0),
	published: z.boolean().default(true)
});

export const aiKnowledgeSchema = z.object({
	title: z.string().trim().min(1).max(255),
	category: z.string().trim().min(1).max(100),
	content: z.string().trim().min(1),
	priority: z.coerce.number().int().default(0),
	published: z.boolean().default(true)
});

export const contactSchema = z.object({
	name: z.string().trim().min(1).max(255),
	email: z.string().trim().toLowerCase().email(),
	message: z.string().trim().min(1).max(5000)
});
