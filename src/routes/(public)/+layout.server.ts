import type { LayoutServerLoad } from './$types';
import { listPublishedSocialLinks } from '$lib/server/db/repositories/content';

/** Shared data every public page needs for the nav/footer (kept tiny + cached-friendly). */
export const load: LayoutServerLoad = async () => {
	const socialLinks = await listPublishedSocialLinks();
	return { socialLinks };
};
