import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { z } from 'zod';
import { answerQuestion } from '$lib/server/ai/assistant';
import { checkRateLimit } from '$lib/server/rateLimit';

const bodySchema = z.object({ question: z.string().min(1).max(500) });

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	const ip = getClientAddress();
	if (!checkRateLimit(`ask:${ip}`, 15, 60_000)) {
		return json(
			{ error: 'Too many requests. Please wait a moment and try again.' },
			{ status: 429 }
		);
	}

	const parsed = bodySchema.safeParse(await request.json().catch(() => null));
	if (!parsed.success) {
		return json({ error: 'Please provide a question (max 500 characters).' }, { status: 400 });
	}

	const answer = await answerQuestion(parsed.data.question);
	return json({ answer });
};
