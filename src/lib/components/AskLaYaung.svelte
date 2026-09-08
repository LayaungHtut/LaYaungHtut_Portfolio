<script lang="ts">
	type Message = { role: 'user' | 'assistant'; text: string };

	let open = $state(false);
	let question = $state('');
	let messages = $state<Message[]>([]);
	let loading = $state(false);
	let error = $state<string | null>(null);

	async function ask() {
		const trimmed = question.trim();
		if (!trimmed || loading) return;

		messages = [...messages, { role: 'user', text: trimmed }];
		question = '';
		loading = true;
		error = null;

		try {
			const res = await fetch('/api/ask', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ question: trimmed })
			});
			if (!res.ok) {
				const body = await res.json().catch(() => null);
				throw new Error(body?.error ?? 'AI assistant is unavailable right now.');
			}
			const data = (await res.json()) as { answer: string };
			messages = [...messages, { role: 'assistant', text: data.answer }];
		} catch (err) {
			error = err instanceof Error ? err.message : 'AI assistant is unavailable right now.';
		} finally {
			loading = false;
		}
	}
</script>

<div class="fixed right-6 bottom-6 z-50">
	{#if open}
		<div
			class="mb-3 flex h-[28rem] w-80 flex-col overflow-hidden rounded-2xl border border-white/10 bg-ink-soft shadow-2xl"
			role="dialog"
			aria-label="Ask La Yaung"
		>
			<div class="flex items-center justify-between border-b border-white/10 px-4 py-3">
				<p class="font-display text-sm font-semibold text-paper">Ask La Yaung</p>
				<button
					type="button"
					class="text-paper/60 hover:text-paper"
					onclick={() => (open = false)}
					aria-label="Close"
				>
					✕
				</button>
			</div>

			<div class="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm" aria-live="polite">
				{#if messages.length === 0}
					<p class="text-paper/50">
						Try: "What does La Yaung build?", "What is YOUTHs?", "What is he currently learning?"
					</p>
				{/if}
				{#each messages as msg, i (i)}
					<p class={msg.role === 'user' ? 'text-right text-paper' : 'text-left text-paper/80'}>
						<span
							class={`inline-block max-w-[85%] rounded-xl px-3 py-2 ${msg.role === 'user' ? 'bg-accent/20' : 'bg-white/5'}`}
						>
							{msg.text}
						</span>
					</p>
				{/each}
				{#if loading}
					<p class="text-paper/40">Thinking…</p>
				{/if}
				{#if error}
					<p class="text-red-400">{error}</p>
				{/if}
			</div>

			<form
				class="flex gap-2 border-t border-white/10 p-3"
				onsubmit={(e) => {
					e.preventDefault();
					ask();
				}}
			>
				<label class="sr-only" for="ask-la-yaung-input">Ask a question</label>
				<input
					id="ask-la-yaung-input"
					type="text"
					bind:value={question}
					placeholder="Ask a question…"
					class="flex-1 rounded-lg border border-white/10 bg-ink px-3 py-2 text-sm text-paper placeholder:text-paper/40"
					maxlength="500"
				/>
				<button
					type="submit"
					class="rounded-lg bg-accent px-3 py-2 text-sm font-medium text-ink disabled:opacity-50"
					disabled={loading || !question.trim()}
				>
					Ask
				</button>
			</form>
		</div>
	{/if}

	<button
		type="button"
		class="rounded-full bg-accent px-5 py-3 font-display text-sm font-semibold text-ink shadow-lg"
		onclick={() => (open = !open)}
		aria-expanded={open}
	>
		{open ? 'Close' : 'Ask La Yaung'}
	</button>
</div>
