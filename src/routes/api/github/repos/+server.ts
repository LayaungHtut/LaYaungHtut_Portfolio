import { json, type RequestHandler } from '@sveltejs/kit';
import { getBrainNeuralGraph } from '$lib/server/github';

export const GET: RequestHandler = async ({ url }) => {
	const forceRefresh = url.searchParams.get('refresh') === 'true';

	try {
		const graph = await getBrainNeuralGraph(forceRefresh);
		return json(graph, {
			headers: {
				'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
			}
		});
	} catch (err) {
		console.error('Error serving neural graph:', err);
		return json({ error: 'Failed to generate neural graph' }, { status: 500 });
	}
};
