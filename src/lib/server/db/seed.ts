/**
 * Seeds initial content using ONLY information provided by the project owner.
 * Safe to re-run: it upserts singletons and skips rows that already exist by
 * their natural key (slug/key/etc).
 *
 * Usage: npm run db:seed
 */
import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq } from 'drizzle-orm';
import * as schema from './schema';

if (!process.env.DATABASE_URL) {
	throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');
}

const db = drizzle(neon(process.env.DATABASE_URL), { schema });

async function seedProfile() {
	const existing = await db.query.profile.findFirst();
	if (existing) return;
	await db.insert(schema.profile).values({
		name: 'La Yaung Htut',
		headline:
			'Software Engineer • Full-Stack Developer • AI Automation Builder • Cybersecurity Enthusiast • Youth Leader',
		shortBio:
			'Second-year Software Engineering student at the University of Information Technology (UIT), Myanmar, building full-stack web apps and exploring AI automation and cybersecurity.',
		longBio:
			'I am a second-year Software Engineering student at UIT, Myanmar. I am interested in full-stack web development, AI automation and AI agents, cybersecurity, product development, and system design. Outside of engineering, I am active in youth leadership through AIESEC and as founder/co-founder of YOUTHs — Youth Opportunities United Through Human Skills.',
		location: 'Myanmar',
		availability: 'Open to internships and collaborative projects',
		status: 'Building'
	});
}

async function seedHero() {
	const existing = await db.query.hero.findFirst();
	if (existing) return;
	await db.insert(schema.hero).values({
		eyebrow: 'Software Engineer / Builder / Explorer',
		headline: 'I build digital things that matter.',
		description:
			'Software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact.',
		primaryCtaText: 'View my work',
		primaryCtaUrl: '/work',
		secondaryCtaText: "Let's connect",
		secondaryCtaUrl: '/contact'
	});
}

const technologies: (typeof schema.technologies.$inferInsert)[] = [
	{ name: 'HTML', slug: 'html', category: 'frontend', order: 1 },
	{ name: 'CSS', slug: 'css', category: 'frontend', order: 2 },
	{ name: 'JavaScript', slug: 'javascript', category: 'frontend', order: 3 },
	{ name: 'TypeScript', slug: 'typescript', category: 'frontend', order: 4, featured: true },
	{ name: 'React', slug: 'react', category: 'frontend', order: 5 },
	{ name: 'SvelteKit', slug: 'sveltekit', category: 'frontend', order: 6, featured: true },
	{ name: 'Tailwind CSS', slug: 'tailwind-css', category: 'frontend', order: 7 },
	{ name: 'Threlte', slug: 'threlte', category: 'frontend', order: 8 },
	{ name: 'Node.js', slug: 'nodejs', category: 'backend', order: 1, featured: true },
	{ name: 'APIs', slug: 'apis', category: 'backend', order: 2 },
	{ name: 'Authentication', slug: 'authentication', category: 'backend', order: 3 },
	{ name: 'PostgreSQL', slug: 'postgresql', category: 'database', order: 1, featured: true },
	{ name: 'MySQL', slug: 'mysql', category: 'database', order: 2 },
	{ name: 'SQLite', slug: 'sqlite', category: 'database', order: 3 },
	{ name: 'MongoDB', slug: 'mongodb', category: 'database', order: 4 },
	{ name: 'Turso', slug: 'turso', category: 'database', order: 5 },
	{ name: 'Drizzle ORM', slug: 'drizzle-orm', category: 'database', order: 6, featured: true },
	{ name: 'AI Agents', slug: 'ai-agents', category: 'ai-automation', order: 1, featured: true },
	{ name: 'n8n', slug: 'n8n', category: 'ai-automation', order: 2 },
	{ name: 'Workflow Automation', slug: 'workflow-automation', category: 'ai-automation', order: 3 },
	{ name: 'Git', slug: 'git', category: 'other', order: 1 },
	{ name: 'GitHub', slug: 'github', category: 'other', order: 2 },
	{ name: 'Cybersecurity', slug: 'cybersecurity', category: 'other', order: 3, featured: true },
	{ name: 'System Design', slug: 'system-design', category: 'other', order: 4 }
];

async function seedTechnologies() {
	for (const tech of technologies) {
		const existing = await db.query.technologies.findFirst({
			where: eq(schema.technologies.slug, tech.slug)
		});
		if (!existing) await db.insert(schema.technologies).values(tech);
	}
}

async function techId(slug: string) {
	const t = await db.query.technologies.findFirst({ where: eq(schema.technologies.slug, slug) });
	if (!t) throw new Error(`Technology not seeded: ${slug}`);
	return t.id;
}

async function seedProjects() {
	const projectSeeds: {
		slug: string;
		projectNumber: string;
		title: string;
		shortDescription: string;
		longDescription: string;
		category: string;
		status: 'planning' | 'in-progress' | 'completed' | 'maintained';
		featured: boolean;
		techSlugs: string[];
	}[] = [
		{
			slug: 'live-polling-platform',
			projectNumber: '01',
			title: 'Live Polling Platform',
			shortDescription: 'A real-time polling application for live audience engagement.',
			longDescription:
				'A real-time polling application built with SvelteKit, TypeScript, Turso and Drizzle ORM, allowing hosts to create polls and see responses update live.',
			category: 'Full-Stack Web App',
			status: 'completed',
			featured: true,
			techSlugs: ['sveltekit', 'typescript', 'turso', 'drizzle-orm']
		},
		{
			slug: 'therapist-chat-application',
			projectNumber: '02',
			title: 'Therapist Chat Application',
			shortDescription: 'A full-stack AI-assisted chat application.',
			longDescription:
				'A full-stack chat application exploring AI-assisted conversation flows on top of a relational database.',
			category: 'Full-Stack / AI',
			status: 'completed',
			featured: true,
			techSlugs: ['typescript', 'nodejs', 'postgresql']
		},
		{
			slug: 'marketplace-platform',
			projectNumber: '03',
			title: 'Marketplace Platform',
			shortDescription: 'A full-stack marketplace web application.',
			longDescription:
				'A full-stack marketplace web application covering listings, users, and transactions.',
			category: 'Full-Stack Web App',
			status: 'completed',
			featured: true,
			techSlugs: ['javascript', 'nodejs', 'mysql']
		}
	];

	for (const p of projectSeeds) {
		const existing = await db.query.projects.findFirst({ where: eq(schema.projects.slug, p.slug) });
		if (existing) continue;
		const [created] = await db
			.insert(schema.projects)
			.values({
				slug: p.slug,
				projectNumber: p.projectNumber,
				title: p.title,
				shortDescription: p.shortDescription,
				longDescription: p.longDescription,
				category: p.category,
				status: p.status,
				featured: p.featured,
				published: true,
				order: Number(p.projectNumber)
			})
			.returning();

		const ids = await Promise.all(p.techSlugs.map(techId));
		await db
			.insert(schema.projectTechnologies)
			.values(ids.map((technologyId) => ({ projectId: created.id, technologyId })));

		await db.insert(schema.projectCaseStudies).values({
			projectId: created.id,
			problem: 'Placeholder — add the real problem statement in /admin/projects.',
			goal: 'Placeholder — add the real goal in /admin/projects.',
			process: 'Placeholder — describe the build process in /admin/projects.',
			architecture: 'Client → SvelteKit → Server logic → Drizzle ORM → Database',
			technicalDecisions: 'Placeholder — document technical decisions in /admin/projects.',
			challenges: 'Placeholder — document challenges in /admin/projects.',
			solutions: 'Placeholder — document solutions in /admin/projects.',
			result: 'Placeholder — document the result in /admin/projects.',
			lessonsLearned: 'Placeholder — document lessons learned in /admin/projects.'
		});
	}
}

async function seedAchievements() {
	const items: (typeof schema.achievements.$inferInsert)[] = [
		{
			title: 'CS50x',
			year: 2025,
			category: 'Course',
			description: "Harvard's Introduction to Computer Science.",
			order: 1,
			published: true
		},
		{
			title: 'CS50 Introduction to Cybersecurity',
			year: 2025,
			category: 'Course',
			description: "Harvard's Introduction to Cybersecurity.",
			order: 2,
			published: true
		},
		{
			title: 'AIGIF Finalist',
			year: 2025,
			category: 'Competition',
			description: 'Finalist placement — details to be added.',
			order: 3,
			published: true
		},
		{
			title: 'IT Passport',
			year: 2026,
			category: 'Certification',
			description: 'Placeholder — update status/date in /admin.',
			order: 1,
			published: false
		},
		{
			title: 'JLPT N3',
			year: 2026,
			category: 'Certification',
			description: 'Placeholder — update status/date in /admin.',
			order: 2,
			published: false
		},
		{
			title: 'Software Engineering @ UIT',
			year: 2026,
			category: 'Education',
			description: 'Second-year Software Engineering student at UIT, Myanmar.',
			order: 3,
			published: true
		},
		{
			title: 'AIESEC Leadership',
			year: 2026,
			category: 'Leadership',
			description: 'Placeholder — update with specific role/dates in /admin.',
			order: 4,
			published: false
		},
		{
			title: 'Hackathons',
			year: 2026,
			category: 'Competition',
			description: 'Placeholder — add specific hackathons in /admin.',
			order: 5,
			published: false
		},
		{
			title: 'YOUTHs',
			year: 2026,
			category: 'Leadership',
			description:
				'Founder/co-founder of YOUTHs — Youth Opportunities United Through Human Skills.',
			order: 6,
			published: true
		}
	];
	for (const item of items) {
		const existing = await db.query.achievements.findFirst({
			where: eq(schema.achievements.title, item.title)
		});
		if (!existing) await db.insert(schema.achievements).values(item);
	}
}

async function seedNow() {
	const items: (typeof schema.nowEntries.$inferInsert)[] = [
		{
			category: 'learning',
			title: 'TypeScript & System Design',
			content: 'Deepening TypeScript and system design fundamentals.',
			order: 1
		},
		{
			category: 'building',
			title: 'This portfolio',
			content: 'A SvelteKit + Neon + Drizzle personal portfolio and CMS.',
			order: 1
		},
		{
			category: 'exploring',
			title: 'AI Agents & n8n',
			content: 'Exploring AI agent workflows and automation with n8n.',
			order: 1
		},
		{
			category: 'involved',
			title: 'AIESEC & YOUTHs',
			content: 'Active in youth leadership through AIESEC and YOUTHs.',
			order: 1
		},
		{
			category: 'thinking',
			title: 'Cybersecurity fundamentals',
			content: 'Thinking about how security fits into everyday full-stack work.',
			order: 1
		},
		{
			category: 'next',
			title: 'More hands-on AI automation projects',
			content: 'Placeholder — update with the actual next step in /admin/now.',
			order: 1
		}
	];
	for (const item of items) {
		const existing = await db.query.nowEntries.findFirst({
			where: eq(schema.nowEntries.title, item.title)
		});
		if (!existing) await db.insert(schema.nowEntries).values(item);
	}
}

async function seedValues() {
	const items: (typeof schema.values.$inferInsert)[] = [
		{
			title: 'Build skills. Build people. Build things.',
			description: 'Technology is only part of the story — growth matters as much as output.',
			order: 1
		},
		{
			title: 'Think first, build second',
			description: 'Understand the problem before writing code.',
			order: 2
		},
		{
			title: 'Learn in public',
			description: 'Share what is being built and learned along the way.',
			order: 3
		}
	];
	for (const item of items) {
		const existing = await db.query.values.findFirst({
			where: eq(schema.values.title, item.title)
		});
		if (!existing) await db.insert(schema.values).values(item);
	}
}

async function seedLeadership() {
	const items: (typeof schema.leadershipExperiences.$inferInsert)[] = [
		{
			title: 'Founder / Co-founder',
			organization: 'YOUTHs — Youth Opportunities United Through Human Skills',
			description:
				'Co-founded YOUTHs to connect young people with opportunities, digital skills, and creative services.',
			lessonsLearned: 'Placeholder — expand in /admin/content.',
			order: 1,
			published: true
		},
		{
			title: 'Member',
			organization: 'AIESEC',
			description: 'Active in AIESEC youth leadership activities.',
			lessonsLearned: 'Placeholder — expand in /admin/content.',
			order: 2,
			published: true
		}
	];
	for (const item of items) {
		const existing = await db.query.leadershipExperiences.findFirst({
			where: eq(schema.leadershipExperiences.title, item.title)
		});
		if (!existing) await db.insert(schema.leadershipExperiences).values(item);
	}
}

async function seedYouths() {
	const items: (typeof schema.youthContent.$inferInsert)[] = [
		{
			section: 'hero',
			title: 'YOUTHs',
			content:
				'Youth Opportunities United Through Human Skills — connecting young people with opportunities, digital skills, and creative services.',
			order: 1
		},
		{
			section: 'mission',
			title: 'Mission',
			content: 'Placeholder — add the real mission statement in /admin/content.',
			order: 2
		},
		{
			section: 'focus-area',
			title: 'Youth empowerment',
			content: 'Placeholder — expand in /admin/content.',
			order: 3
		},
		{
			section: 'focus-area',
			title: 'Digital skills',
			content: 'Placeholder — expand in /admin/content.',
			order: 4
		},
		{
			section: 'focus-area',
			title: 'Creative services',
			content: 'Placeholder — expand in /admin/content.',
			order: 5
		}
	];
	for (const item of items) {
		const existing = await db.query.youthContent.findFirst({
			where: eq(schema.youthContent.title, item.title ?? '')
		});
		if (!existing) await db.insert(schema.youthContent).values(item);
	}
}

async function seedSocialLinks() {
	const items: (typeof schema.socialLinks.$inferInsert)[] = [
		{ platform: 'github', label: 'GitHub', url: 'https://github.com/', icon: 'github', order: 1 },
		{
			platform: 'linkedin',
			label: 'LinkedIn',
			url: 'https://linkedin.com/',
			icon: 'linkedin',
			order: 2
		},
		{ platform: 'email', label: 'Email', url: 'mailto:hello@example.com', icon: 'mail', order: 3 }
	];
	for (const item of items) {
		const existing = await db.query.socialLinks.findFirst({
			where: eq(schema.socialLinks.platform, item.platform)
		});
		if (!existing) await db.insert(schema.socialLinks).values({ ...item, published: false }); // unpublished until real URLs are set
	}
}

async function seedFaqs() {
	const items: (typeof schema.faqs.$inferInsert)[] = [
		{
			question: 'What does La Yaung build?',
			answer:
				'Full-stack web applications, with growing interest in AI automation and cybersecurity.',
			order: 1
		},
		{
			question: 'What technologies does he use?',
			answer:
				'SvelteKit, React, TypeScript, Node.js, PostgreSQL, MySQL, SQLite, MongoDB, Turso, and Drizzle ORM, among others.',
			order: 2
		},
		{
			question: 'What is YOUTHs?',
			answer:
				'YOUTHs (Youth Opportunities United Through Human Skills) is a youth empowerment initiative La Yaung co-founded, focused on digital skills and creative services.',
			order: 3
		},
		{
			question: 'What did he do in AIESEC?',
			answer: 'La Yaung is active in AIESEC as part of his youth leadership involvement.',
			order: 4
		}
	];
	for (const item of items) {
		const existing = await db.query.faqs.findFirst({
			where: eq(schema.faqs.question, item.question)
		});
		if (!existing) await db.insert(schema.faqs).values(item);
	}
}

async function seedAiKnowledge() {
	const items: (typeof schema.aiKnowledge.$inferInsert)[] = [
		{
			title: 'Who is La Yaung Htut',
			category: 'Profile',
			content:
				'La Yaung Htut is a second-year Software Engineering student at the University of Information Technology (UIT), Myanmar. He is interested in full-stack web development, AI automation and AI agents, cybersecurity, product development, and system design.',
			priority: 100
		},
		{
			title: 'Live Polling Platform',
			category: 'Projects',
			content: 'La Yaung built a real-time polling application using SvelteKit, Turso and Drizzle.',
			priority: 50
		},
		{
			title: 'YOUTHs',
			category: 'Leadership',
			content:
				'La Yaung is founder/co-founder of YOUTHs — Youth Opportunities United Through Human Skills, a youth empowerment initiative focused on digital skills and creative services.',
			priority: 60
		},
		{
			title: 'Currently learning',
			category: 'Now',
			content:
				'La Yaung is currently deepening his TypeScript and system design skills and exploring AI agents and n8n workflow automation.',
			priority: 40
		}
	];
	for (const item of items) {
		const existing = await db.query.aiKnowledge.findFirst({
			where: eq(schema.aiKnowledge.title, item.title)
		});
		if (!existing) await db.insert(schema.aiKnowledge).values(item);
	}
}

async function main() {
	console.log('Seeding database...');
	await seedProfile();
	await seedHero();
	await seedTechnologies();
	await seedProjects();
	await seedAchievements();
	await seedNow();
	await seedValues();
	await seedLeadership();
	await seedYouths();
	await seedSocialLinks();
	await seedFaqs();
	await seedAiKnowledge();
	console.log('Seed complete.');
	process.exit(0);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
