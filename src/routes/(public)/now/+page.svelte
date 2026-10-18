<script lang="ts">
	let { data } = $props();

	const formattedDate = $derived(
		data.updatedAt
			? new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date(data.updatedAt))
			: null
	);
	const groups = $derived(data.grouped.filter((g) => g.entries.length > 0));

	// bento rhythm on large screens: 1+2 / 2+1 / 1+2
	const wide = new Set(['building', 'exploring', 'next']);
</script>

<svelte:head>
	<title>Now — La Yaung Htut</title>
	<meta
		name="description"
		content="What La Yaung is currently learning, building, and exploring."
	/>
</svelte:head>

<section class="relative overflow-hidden px-6 pt-24 pb-12">
	<div aria-hidden="true" class="glow pointer-events-none absolute inset-0"></div>
	<div class="relative mx-auto max-w-5xl">
		<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">// Now</p>
		<h1
			class="mt-4 max-w-3xl font-display text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl"
		>
			What has my attention <span class="text-accent">right now.</span>
		</h1>
		<p class="mt-6 max-w-xl text-lg text-pretty text-paper/60">
			A snapshot of what I'm learning, building and thinking about this season. Updated whenever
			things change.
		</p>
		{#if formattedDate}
			<p
				class="mt-8 inline-flex items-center gap-2.5 rounded-md border border-white/10 bg-ink-soft/60 px-3 py-1.5 font-mono text-xs tracking-wide text-paper/60 uppercase"
			>
				<span class="relative flex h-2 w-2" aria-hidden="true">
					<span
						class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60"
					></span>
					<span class="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
				</span>
				Last updated
				<time datetime={new Date(data.updatedAt!).toISOString()} class="text-paper">
					{formattedDate}
				</time>
			</p>
		{/if}
	</div>
</section>

<section class="mx-auto max-w-5xl px-6 pb-24" aria-label="Current focus">
	{#if groups.length === 0}
		<p class="rounded-2xl border border-dashed border-white/15 p-10 text-center text-paper/50">
			Nothing published here yet.
		</p>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-3">
			{#each groups as group, i (group.category)}
				{@const isNext = group.category === 'next'}
				<article
					class={[
						'group relative flex flex-col overflow-hidden rounded-2xl border p-6 transition duration-300 ease-motion hover:-translate-y-0.5 sm:p-7',
						wide.has(group.category) && 'lg:col-span-2',
						isNext
							? 'border-accent/30 bg-accent/[0.06] hover:border-accent/60'
							: 'border-white/10 bg-ink-soft/40 hover:border-accent/40 hover:bg-ink-soft/80'
					]}
				>
					<div
						aria-hidden="true"
						class="tile-glow pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
					></div>
					<header class="relative flex items-center justify-between gap-4">
						<h2 class="font-mono text-xs tracking-[0.2em] text-accent uppercase">
							{group.label}
						</h2>
						<span class="font-mono text-xs text-paper/30 tabular-nums" aria-hidden="true">
							{isNext ? '→' : String(i + 1).padStart(2, '0')}
						</span>
					</header>

					<ul class="relative mt-8 flex-1 divide-y divide-white/10">
						{#each group.entries as entry (entry.id)}
							<li class="py-4 first:pt-0 last:pb-0">
								<p
									class="font-display text-2xl leading-snug font-semibold tracking-tight text-balance"
								>
									{entry.title}
								</p>
								{#if entry.content}
									<p class="mt-2 max-w-prose text-pretty text-paper/65">{entry.content}</p>
								{/if}
							</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>

		<p class="mt-12 text-sm text-paper/50">
			Working on something in the same space?
			<a
				href="/contact"
				class="text-accent underline-offset-4 transition-colors hover:text-accent-strong hover:underline"
				>Let's talk →</a
			>
		</p>
	{/if}
</section>

<style>
	.glow {
		background:
			radial-gradient(40rem 20rem at 85% 0%, rgb(110 231 183 / 0.12), transparent 70%),
			radial-gradient(30rem 18rem at 0% 100%, rgb(110 231 183 / 0.06), transparent 70%);
	}

	.tile-glow {
		background: radial-gradient(28rem 14rem at 100% 0%, rgb(110 231 183 / 0.1), transparent 70%);
	}
</style>
