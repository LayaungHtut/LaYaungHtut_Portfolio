import type { RequestHandler } from './$types';
import { env } from '$env/dynamic/private';
import { listPublishedProjects } from '$lib/server/db/repositories/projects';

export const GET: RequestHandler = async () => {
	const siteUrl = env.PUBLIC_SITE_URL || 'http://localhost:5173';
	const projects = await listPublishedProjects();

	const staticPaths = ['', '/work', '/about', '/lab', '/journey', '/now', '/contact'];
	const urls = [
		...staticPaths.map((p) => `${siteUrl}${p}`),
		...projects.map((p) => `${siteUrl}/work/${p.slug}`)
	];

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>`;

	return new Response(body, { headers: { 'content-type': 'application/xml' } });
};
