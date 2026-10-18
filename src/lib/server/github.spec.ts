import { describe, expect, it } from 'vitest';
import { absolutizeReadmeLinks } from './github';

describe('absolutizeReadmeLinks', () => {
	it('points relative images and links into the repo', () => {
		const html = '<img src="docs/shot.png"><a href="/LICENSE">l</a>';
		expect(absolutizeReadmeLinks(html, 'me/app')).toBe(
			'<img src="https://raw.githubusercontent.com/me/app/HEAD/docs/shot.png">' +
				'<a href="https://github.com/me/app/blob/HEAD/LICENSE">l</a>'
		);
	});

	it('leaves absolute, protocol-relative, anchor and mailto links alone', () => {
		const html =
			'<img src="https://x.io/a.png"><a href="//cdn.io/b">b</a><a href="#usage">u</a><a href="mailto:a@b.c">m</a>';
		expect(absolutizeReadmeLinks(html, 'me/app')).toBe(html);
	});
});
