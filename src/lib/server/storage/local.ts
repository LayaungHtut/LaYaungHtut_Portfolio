import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import type { StorageDriver } from './index';

const UPLOADS_DIR = path.resolve('static/uploads');

// The extension decides the Content-Type the static host serves the file with,
// so it comes from the validated MIME type, never from the uploader's filename.
const EXT_BY_MIME: Record<string, string> = {
	'image/png': '.png',
	'image/jpeg': '.jpg',
	'image/webp': '.webp',
	'image/gif': '.gif'
};

export function buildSafeName(filename: string, mimeType: string): string {
	const base =
		path
			.basename(filename)
			.replace(/\.[^.]*$/, '')
			.replace(/[^a-zA-Z0-9._-]/g, '_')
			.slice(0, 64) || 'file';
	return `${Date.now()}-${base}${EXT_BY_MIME[mimeType] ?? '.bin'}`;
}

export const localStorageDriver: StorageDriver = {
	async save(filename, data, mimeType) {
		await mkdir(UPLOADS_DIR, { recursive: true });
		const safeName = buildSafeName(filename, mimeType);
		await writeFile(path.join(UPLOADS_DIR, safeName), data);
		return { url: `/uploads/${safeName}`, filename: safeName };
	},

	async remove(filename) {
		try {
			await unlink(path.join(UPLOADS_DIR, path.basename(filename)));
		} catch {
			// File already gone — nothing to do.
		}
	}
};
