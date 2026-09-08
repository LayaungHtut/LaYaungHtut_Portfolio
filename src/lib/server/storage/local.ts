import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import type { StorageDriver } from './index';

const UPLOADS_DIR = path.resolve('static/uploads');

export const localStorageDriver: StorageDriver = {
	async save(filename, data, _mimeType) {
		await mkdir(UPLOADS_DIR, { recursive: true });
		const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
		await writeFile(path.join(UPLOADS_DIR, safeName), data);
		return { url: `/uploads/${safeName}`, filename: safeName };
	},

	async remove(filename) {
		try {
			await unlink(path.join(UPLOADS_DIR, filename));
		} catch {
			// File already gone — nothing to do.
		}
	}
};
