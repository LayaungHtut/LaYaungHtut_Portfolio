/**
 * Storage-provider abstraction for the media library. Only `local` is
 * implemented (writes under /static/uploads, served at /uploads/*) — it is
 * fine for local development but most serverless hosts (Vercel, Netlify)
 * have a read-only or ephemeral filesystem in production. Swap this module
 * for an S3-compatible driver (e.g. Cloudflare R2) before deploying with
 * media uploads enabled; the interface below is what a new driver must
 * implement, and nothing else in the app needs to change.
 */
export interface StoredFile {
	url: string;
	filename: string;
}

export interface StorageDriver {
	save(filename: string, data: Buffer, mimeType: string): Promise<StoredFile>;
	remove(filename: string): Promise<void>;
}

import { localStorageDriver } from './local';

export function getStorageDriver(): StorageDriver {
	// Only 'local' is implemented today; MEDIA_STORAGE_DRIVER is read here so
	// swapping to an S3 driver later is a one-line change plus a new file.
	return localStorageDriver;
}
