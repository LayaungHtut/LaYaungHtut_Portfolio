import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { contactSchema } from '$lib/validation/content';
import { db } from '$lib/server/db';
import { contactMessages } from '$lib/server/db/schema';
import { listPublishedSocialLinks } from '$lib/server/db/repositories/content';
import { checkRateLimit } from '$lib/server/rateLimit';

export const load: PageServerLoad = async () => {
	const socialLinks = await listPublishedSocialLinks();
	return { socialLinks };
};

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		if (!checkRateLimit(`contact:${getClientAddress()}`, 5, 60_000)) {
			return fail(429, {
				message: 'Too many submissions. Please try again in a minute.',
				errors: undefined,
				values: undefined
			});
		}

		const formData = Object.fromEntries(await request.formData());
		const parsed = contactSchema.safeParse(formData);

		if (!parsed.success) {
			return fail(400, {
				message: 'Please check the form for errors.',
				errors: parsed.error.flatten().fieldErrors,
				values: formData
			});
		}

		await db.insert(contactMessages).values(parsed.data);

		return { success: true, message: undefined, errors: undefined, values: undefined };
	}
};
