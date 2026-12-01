/**
 * Drizzle schema — single source of truth for all portfolio content.
 *
 * Conventions:
 * - snake_case column names, camelCase TS fields (Drizzle maps automatically via the second arg).
 * - `published` gates public visibility; `order` controls display order (ascending).
 * - Timestamps are stored as `timestamptz` and default to `now()`.
 */
import {
	pgTable,
	pgEnum,
	serial,
	bigint,
	jsonb,
	text,
	varchar,
	boolean,
	integer,
	timestamp,
	primaryKey,
	index,
	uniqueIndex
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const roleEnum = pgEnum('role', ['admin', 'editor']);
export const projectStatusEnum = pgEnum('project_status', [
	'planning',
	'in-progress',
	'completed',
	'maintained'
]);
export const experimentStatusEnum = pgEnum('experiment_status', [
	'exploring',
	'active',
	'completed',
	'archived'
]);
export const nowCategoryEnum = pgEnum('now_category', [
	'learning',
	'building',
	'exploring',
	'involved',
	'thinking',
	'next'
]);
export const technologyCategoryEnum = pgEnum('technology_category', [
	'frontend',
	'backend',
	'database',
	'ai-automation',
	'other'
]);
export const settingTypeEnum = pgEnum('setting_type', ['string', 'number', 'boolean', 'json']);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const users = pgTable(
	'users',
	{
		id: serial('id').primaryKey(),
		email: varchar('email', { length: 255 }).notNull(),
		passwordHash: text('password_hash').notNull(),
		// Base32 TOTP secret; null means this account has no second factor yet.
		totpSecret: text('totp_secret'),
		name: varchar('name', { length: 255 }).notNull(),
		role: roleEnum('role').notNull().default('editor'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('users_email_idx').on(t.email)]
);

export const sessions = pgTable(
	'sessions',
	{
		id: text('id').primaryKey(), // opaque random token id
		userId: integer('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('sessions_user_id_idx').on(t.userId)]
);

export const loginAttempts = pgTable(
	'login_attempts',
	{
		id: serial('id').primaryKey(),
		identifier: varchar('identifier', { length: 255 }).notNull(), // email or IP
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('login_attempts_identifier_idx').on(t.identifier, t.createdAt)]
);

export const activityLog = pgTable(
	'activity_log',
	{
		id: serial('id').primaryKey(),
		userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
		action: varchar('action', { length: 255 }).notNull(),
		entityType: varchar('entity_type', { length: 100 }),
		entityId: varchar('entity_id', { length: 100 }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('activity_log_created_at_idx').on(t.createdAt)]
);

// ---------------------------------------------------------------------------
// Profile / Hero / Site-wide singletons
// ---------------------------------------------------------------------------

export const profile = pgTable('profile', {
	id: serial('id').primaryKey(),
	name: varchar('name', { length: 255 }).notNull(),
	headline: varchar('headline', { length: 500 }).notNull(),
	shortBio: text('short_bio').notNull(),
	longBio: text('long_bio').notNull(),
	location: varchar('location', { length: 255 }),
	availability: varchar('availability', { length: 255 }),
	status: varchar('status', { length: 100 }),
	profileImage: text('profile_image'),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export const hero = pgTable('hero', {
	id: serial('id').primaryKey(),
	eyebrow: varchar('eyebrow', { length: 255 }),
	headline: text('headline').notNull(),
	description: text('description').notNull(),
	primaryCtaText: varchar('primary_cta_text', { length: 100 }),
	primaryCtaUrl: varchar('primary_cta_url', { length: 500 }),
	secondaryCtaText: varchar('secondary_cta_text', { length: 100 }),
	secondaryCtaUrl: varchar('secondary_cta_url', { length: 500 }),
	updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
});

export const siteSettings = pgTable(
	'site_settings',
	{
		id: serial('id').primaryKey(),
		key: varchar('key', { length: 255 }).notNull(),
		value: text('value').notNull(),
		type: settingTypeEnum('type').notNull().default('string'),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('site_settings_key_idx').on(t.key)]
);

// ---------------------------------------------------------------------------
// Technologies
// ---------------------------------------------------------------------------

export const technologies = pgTable(
	'technologies',
	{
		id: serial('id').primaryKey(),
		name: varchar('name', { length: 100 }).notNull(),
		slug: varchar('slug', { length: 100 }).notNull(),
		category: technologyCategoryEnum('category').notNull(),
		description: text('description'),
		icon: varchar('icon', { length: 100 }),
		order: integer('order').notNull().default(0),
		featured: boolean('featured').notNull().default(false)
	},
	(t) => [uniqueIndex('technologies_slug_idx').on(t.slug)]
);

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export const projects = pgTable(
	'projects',
	{
		id: serial('id').primaryKey(),
		slug: varchar('slug', { length: 255 }).notNull(),
		projectNumber: varchar('project_number', { length: 20 }),
		title: varchar('title', { length: 255 }).notNull(),
		shortDescription: text('short_description').notNull(),
		longDescription: text('long_description'),
		category: varchar('category', { length: 100 }),
		status: projectStatusEnum('status').notNull().default('completed'),
		featured: boolean('featured').notNull().default(false),
		githubUrl: text('github_url'),
		liveUrl: text('live_url'),
		heroImage: text('hero_image'),
		order: integer('order').notNull().default(0),
		published: boolean('published').notNull().default(false),
		seoTitle: varchar('seo_title', { length: 255 }),
		seoDescription: text('seo_description'),
		ogImage: text('og_image'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('projects_slug_idx').on(t.slug), index('projects_order_idx').on(t.order)]
);

export const projectCaseStudies = pgTable(
	'project_case_studies',
	{
		id: serial('id').primaryKey(),
		projectId: integer('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		problem: text('problem'),
		goal: text('goal'),
		process: text('process'),
		architecture: text('architecture'),
		technicalDecisions: text('technical_decisions'),
		challenges: text('challenges'),
		solutions: text('solutions'),
		result: text('result'),
		lessonsLearned: text('lessons_learned')
	},
	(t) => [uniqueIndex('project_case_studies_project_id_idx').on(t.projectId)]
);

export const projectTechnologies = pgTable(
	'project_technologies',
	{
		projectId: integer('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		technologyId: integer('technology_id')
			.notNull()
			.references(() => technologies.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.projectId, t.technologyId] })]
);

export const projectImages = pgTable(
	'project_images',
	{
		id: serial('id').primaryKey(),
		projectId: integer('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		url: text('url').notNull(),
		alt: varchar('alt', { length: 255 }),
		caption: text('caption'),
		order: integer('order').notNull().default(0)
	},
	(t) => [index('project_images_project_id_idx').on(t.projectId)]
);

// ---------------------------------------------------------------------------
// Achievements / Journey
// ---------------------------------------------------------------------------

export const achievements = pgTable(
	'achievements',
	{
		id: serial('id').primaryKey(),
		title: varchar('title', { length: 255 }).notNull(),
		year: integer('year').notNull(),
		category: varchar('category', { length: 100 }),
		description: text('description'),
		whyItMattered: text('why_it_mattered'),
		whatILearned: text('what_i_learned'),
		image: text('image'),
		link: text('link'),
		order: integer('order').notNull().default(0),
		published: boolean('published').notNull().default(false)
	},
	(t) => [index('achievements_year_idx').on(t.year)]
);

// ---------------------------------------------------------------------------
// Lab / Experiments
// ---------------------------------------------------------------------------

export const experiments = pgTable(
	'experiments',
	{
		id: serial('id').primaryKey(),
		title: varchar('title', { length: 255 }).notNull(),
		slug: varchar('slug', { length: 255 }).notNull(),
		description: text('description'),
		category: varchar('category', { length: 100 }),
		status: experimentStatusEnum('status').notNull().default('exploring'),
		repositoryUrl: text('repository_url'),
		demoUrl: text('demo_url'),
		image: text('image'),
		lessonsLearned: text('lessons_learned'),
		order: integer('order').notNull().default(0),
		published: boolean('published').notNull().default(false),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [uniqueIndex('experiments_slug_idx').on(t.slug)]
);

export const experimentTechnologies = pgTable(
	'experiment_technologies',
	{
		experimentId: integer('experiment_id')
			.notNull()
			.references(() => experiments.id, { onDelete: 'cascade' }),
		technologyId: integer('technology_id')
			.notNull()
			.references(() => technologies.id, { onDelete: 'cascade' })
	},
	(t) => [primaryKey({ columns: [t.experimentId, t.technologyId] })]
);

// ---------------------------------------------------------------------------
// Now page
// ---------------------------------------------------------------------------

export const nowEntries = pgTable(
	'now_entries',
	{
		id: serial('id').primaryKey(),
		category: nowCategoryEnum('category').notNull(),
		title: varchar('title', { length: 255 }).notNull(),
		content: text('content'),
		order: integer('order').notNull().default(0),
		published: boolean('published').notNull().default(true),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('now_entries_category_idx').on(t.category)]
);

// ---------------------------------------------------------------------------
// Values / Leadership / YOUTHs
// ---------------------------------------------------------------------------

export const values = pgTable('values', {
	id: serial('id').primaryKey(),
	title: varchar('title', { length: 255 }).notNull(),
	description: text('description'),
	order: integer('order').notNull().default(0),
	published: boolean('published').notNull().default(true)
});

export const leadershipExperiences = pgTable('leadership_experiences', {
	id: serial('id').primaryKey(),
	title: varchar('title', { length: 255 }).notNull(),
	organization: varchar('organization', { length: 255 }),
	description: text('description'),
	lessonsLearned: text('lessons_learned'),
	startDate: varchar('start_date', { length: 20 }),
	endDate: varchar('end_date', { length: 20 }),
	order: integer('order').notNull().default(0),
	published: boolean('published').notNull().default(true)
});

export const youthContent = pgTable('youth_content', {
	id: serial('id').primaryKey(),
	section: varchar('section', { length: 100 }).notNull(), // e.g. 'hero', 'mission', 'focus-area'
	title: varchar('title', { length: 255 }),
	content: text('content'),
	order: integer('order').notNull().default(0),
	published: boolean('published').notNull().default(true)
});

// ---------------------------------------------------------------------------
// Social links / AI knowledge / FAQs
// ---------------------------------------------------------------------------

export const socialLinks = pgTable('social_links', {
	id: serial('id').primaryKey(),
	platform: varchar('platform', { length: 100 }).notNull(),
	label: varchar('label', { length: 100 }).notNull(),
	url: text('url').notNull(),
	icon: varchar('icon', { length: 100 }),
	order: integer('order').notNull().default(0),
	published: boolean('published').notNull().default(true)
});

export const aiKnowledge = pgTable(
	'ai_knowledge',
	{
		id: serial('id').primaryKey(),
		title: varchar('title', { length: 255 }).notNull(),
		category: varchar('category', { length: 100 }).notNull(),
		content: text('content').notNull(),
		priority: integer('priority').notNull().default(0),
		published: boolean('published').notNull().default(true),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('ai_knowledge_priority_idx').on(t.priority)]
);

export const faqs = pgTable('faqs', {
	id: serial('id').primaryKey(),
	question: text('question').notNull(),
	answer: text('answer').notNull(),
	category: varchar('category', { length: 100 }),
	order: integer('order').notNull().default(0),
	published: boolean('published').notNull().default(true)
});

// ---------------------------------------------------------------------------
// Media library
// ---------------------------------------------------------------------------

export const media = pgTable(
	'media',
	{
		id: serial('id').primaryKey(),
		filename: varchar('filename', { length: 255 }).notNull(),
		url: text('url').notNull(), // storage-provider-agnostic: local path or CDN URL
		mimeType: varchar('mime_type', { length: 100 }).notNull(),
		sizeBytes: integer('size_bytes').notNull(),
		alt: varchar('alt', { length: 255 }),
		uploadedBy: integer('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('media_created_at_idx').on(t.createdAt)]
);

// ---------------------------------------------------------------------------
// Contact submissions (foundation for future contact form persistence)
// ---------------------------------------------------------------------------

export const contactMessages = pgTable('contact_messages', {
	id: serial('id').primaryKey(),
	name: varchar('name', { length: 255 }).notNull(),
	email: varchar('email', { length: 255 }).notNull(),
	message: text('message').notNull(),
	read: boolean('read').notNull().default(false),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
});

// ---------------------------------------------------------------------------
// GitHub repositories (synced from the GitHub API, curated in the admin)
// ---------------------------------------------------------------------------

/**
 * One row per GitHub repository. GitHub-owned fields are overwritten on every
 * sync; curation fields (`visible`, `featured`, `customDescription`, `order`)
 * are only ever changed from the admin, so a re-sync never undoes curation.
 */
export const githubRepos = pgTable(
	'github_repos',
	{
		id: serial('id').primaryKey(),
		githubId: bigint('github_id', { mode: 'number' }).notNull(),
		name: varchar('name', { length: 255 }).notNull(),
		fullName: varchar('full_name', { length: 255 }).notNull(),
		htmlUrl: text('html_url').notNull(),
		homepage: text('homepage'),
		description: text('description'),
		language: varchar('language', { length: 100 }),
		/** Bytes of code per language, as returned by GitHub's /languages endpoint. */
		languages: jsonb('languages').$type<Record<string, number>>().notNull().default({}),
		topics: jsonb('topics').$type<string[]>().notNull().default([]),
		stars: integer('stars').notNull().default(0),
		forks: integer('forks').notNull().default(0),
		isFork: boolean('is_fork').notNull().default(false),
		isArchived: boolean('is_archived').notNull().default(false),
		/** Commits authored by the account in the last year (requires GITHUB_TOKEN). */
		commitCount: integer('commit_count').notNull().default(0),
		pushedAt: timestamp('pushed_at', { withTimezone: true }),
		repoCreatedAt: timestamp('repo_created_at', { withTimezone: true }),
		/** README as HTML, rendered and sanitized by GitHub; null when the repo has none. */
		readmeHtml: text('readme_html'),
		/** Set when a repo no longer appears on GitHub; kept so curation isn't lost. */
		missing: boolean('missing').notNull().default(false),

		visible: boolean('visible').notNull().default(false),
		featured: boolean('featured').notNull().default(false),
		customDescription: text('custom_description'),
		order: integer('order').notNull().default(0),
		syncedAt: timestamp('synced_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		uniqueIndex('github_repos_github_id_idx').on(t.githubId),
		index('github_repos_visible_idx').on(t.visible, t.order)
	]
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ many }) => ({
	sessions: many(sessions)
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
	user: one(users, { fields: [sessions.userId], references: [users.id] })
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
	caseStudy: one(projectCaseStudies, {
		fields: [projects.id],
		references: [projectCaseStudies.projectId]
	}),
	technologies: many(projectTechnologies),
	images: many(projectImages)
}));

export const projectCaseStudiesRelations = relations(projectCaseStudies, ({ one }) => ({
	project: one(projects, { fields: [projectCaseStudies.projectId], references: [projects.id] })
}));

export const projectTechnologiesRelations = relations(projectTechnologies, ({ one }) => ({
	project: one(projects, { fields: [projectTechnologies.projectId], references: [projects.id] }),
	technology: one(technologies, {
		fields: [projectTechnologies.technologyId],
		references: [technologies.id]
	})
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
	project: one(projects, { fields: [projectImages.projectId], references: [projects.id] })
}));

export const technologiesRelations = relations(technologies, ({ many }) => ({
	projects: many(projectTechnologies),
	experiments: many(experimentTechnologies)
}));

export const experimentsRelations = relations(experiments, ({ many }) => ({
	technologies: many(experimentTechnologies)
}));

export const experimentTechnologiesRelations = relations(experimentTechnologies, ({ one }) => ({
	experiment: one(experiments, {
		fields: [experimentTechnologies.experimentId],
		references: [experiments.id]
	}),
	technology: one(technologies, {
		fields: [experimentTechnologies.technologyId],
		references: [technologies.id]
	})
}));

export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type ProjectCaseStudy = typeof projectCaseStudies.$inferSelect;
export type Technology = typeof technologies.$inferSelect;
export type ProjectImage = typeof projectImages.$inferSelect;
export type Achievement = typeof achievements.$inferSelect;
export type Experiment = typeof experiments.$inferSelect;
export type NowEntry = typeof nowEntries.$inferSelect;
export type Value = typeof values.$inferSelect;
export type LeadershipExperience = typeof leadershipExperiences.$inferSelect;
export type YouthContent = typeof youthContent.$inferSelect;
export type SocialLink = typeof socialLinks.$inferSelect;
export type AiKnowledge = typeof aiKnowledge.$inferSelect;
export type Faq = typeof faqs.$inferSelect;
export type Media = typeof media.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type Profile = typeof profile.$inferSelect;
export type Hero = typeof hero.$inferSelect;
export type GithubRepo = typeof githubRepos.$inferSelect;
export type NewGithubRepo = typeof githubRepos.$inferInsert;
