import { describe, it, expect } from 'vitest';
import { buildSafeName } from './local';

describe('buildSafeName', () => {
	it('takes the extension from the MIME type, not the filename', () => {
		expect(buildSafeName('evil.html', 'image/png')).toMatch(/^\d+-evil\.png$/);
		expect(buildSafeName('shot.jpeg', 'image/jpeg')).toMatch(/^\d+-shot\.jpg$/);
	});

	it('strips path traversal and odd characters', () => {
		expect(buildSafeName('../../etc/passwd', 'image/png')).toMatch(/^\d+-passwd\.png$/);
		expect(buildSafeName('a b;rm -rf.png', 'image/png')).toMatch(/^\d+-a_b_rm_-rf\.png$/);
	});

	it('falls back for an empty name or unknown type', () => {
		expect(buildSafeName('.png', 'image/png')).toMatch(/^\d+-file\.png$/);
		expect(buildSafeName('x.png', 'application/x-msdownload')).toMatch(/^\d+-x\.bin$/);
	});
});
