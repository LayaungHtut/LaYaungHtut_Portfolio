import { describe, expect, it, vi } from 'vitest';

vi.mock('$env/dynamic/private', () => ({ env: {} })); // no AI_API_KEY -> keyword fallback path

vi.mock('$lib/server/db/repositories/content', () => ({
	listPublishedAiKnowledge: vi.fn(async () => [
		{
			id: 1,
			title: 'Live Polling Platform',
			category: 'Projects',
			content: 'La Yaung built a real-time polling app.',
			priority: 1,
			published: true
		}
	]),
	listPublishedFaqs: vi.fn(async () => [
		{
			id: 1,
			question: 'What is YOUTHs?',
			answer: 'YOUTHs is a youth empowerment initiative.',
			category: null,
			order: 0,
			published: true
		}
	])
}));

const { answerQuestion } = await import('./assistant');

describe('answerQuestion (no AI_API_KEY configured)', () => {
	it('answers from a matching FAQ', async () => {
		const answer = await answerQuestion('What is YOUTHs?');
		expect(answer).toBe('YOUTHs is a youth empowerment initiative.');
	});

	it('answers from matching knowledge when no FAQ matches', async () => {
		const answer = await answerQuestion('Tell me about the Live Polling Platform');
		expect(answer).toContain('real-time polling app');
	});

	it('falls back to the documented "not sure" response for unrelated questions', async () => {
		const answer = await answerQuestion('What is the airspeed velocity of an unladen swallow?');
		expect(answer).toBe("I'm not sure about that based on La Yaung's portfolio information.");
	});

	it('never treats an empty question as a knowledge match', async () => {
		const answer = await answerQuestion('   ');
		expect(answer).toBe("I'm not sure about that based on La Yaung's portfolio information.");
	});
});
