import { json, type RequestHandler } from '@sveltejs/kit';
import { invalidateGitHubCache, getBrainNeuralGraph } from '$lib/server/github';

export const POST: RequestHandler = async ({ request }) => {
	const event = request.headers.get('x-github-event') ?? 'unknown';

	if (event === 'ping') {
		return json({ ok: true, message: 'Pong! Neural webhook connection verified.' });
	}

	try {
		// Invalidate cached repos on any push, repo create, or release
		invalidateGitHubCache();

		// Pre-warm the graph cache immediately in background
		getBrainNeuralGraph(true).catch((_e) => console.warn('Prewarm graph error:', _e));

		return json({
			ok: true,
			event,
			message: 'Neural brain graph cache invalidated and refreshed.'
		});
	} catch {
		return json({ ok: false, error: 'Webhook processing failed' }, { status: 500 });
	}
};
