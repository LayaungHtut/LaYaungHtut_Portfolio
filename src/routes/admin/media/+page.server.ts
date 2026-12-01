import type { Actions, PageServerLoad } from './$types';
import { fail } from '@sveltejs/kit';
import { desc, eq } from 'drizzle-orm';
import { db } from '$lib/server/db';
import { media } from '$lib/server/db/schema';
import { getStorageDriver } from '$lib/server/storage';
import { logActivity } from '$lib/server/activity';

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
// No SVG: it is an active document, and one served from this origin can run
// scripts with the admin session's cookies.
const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export const load: PageServerLoad = async () => {
	const items = await db.select().from(media).orderBy(desc(media.createdAt));
	return { items };
};

export const actions: Actions = {
	upload: async ({ request, locals }) => {
		const formData = await request.formData();
		const file = formData.get('file');

		if (!(file instanceof File) || file.size === 0) {
			return fail(400, { message: 'Please choose a file to upload.' });
		}
		if (!ALLOWED_TYPES.has(file.type)) {
			return fail(400, { message: 'Only PNG, JPEG, WebP, GIF, or SVG images are allowed.' });
		}
		if (file.size > MAX_SIZE_BYTES) {
			return fail(400, { message: 'File is too large (max 5MB).' });
		}

		try {
			const buffer = Buffer.from(await file.arrayBuffer());
			const stored = await getStorageDriver().save(file.name, buffer, file.type);

			await db.insert(media).values({
				filename: stored.filename,
				url: stored.url,
				mimeType: file.type,
				sizeBytes: file.size,
				alt: String(formData.get('alt') ?? ''),
				uploadedBy: locals.user!.id
			});
			await logActivity(locals.user!.id, `Uploaded media ${stored.filename}`);
			return { success: true };
		} catch {
			return fail(500, { message: 'Image upload failed. Please try again.' });
		}
	},

	delete: async ({ request, locals }) => {
		const formData = await request.formData();
		const id = Number(formData.get('id'));
		const item = await db.query.media.findFirst({ where: eq(media.id, id) });
		if (!item) return fail(404, { message: 'File not found.' });

		await getStorageDriver().remove(item.filename);
		await db.delete(media).where(eq(media.id, id));
		await logActivity(locals.user!.id, `Deleted media ${item.filename}`);
		return { success: true };
	}
};
