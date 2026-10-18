<script lang="ts">
	let { data } = $props();

	const youthHero = $derived(data.youth.find((y) => y.section === 'hero'));
	const youthFocusAreas = $derived(data.youth.filter((y) => y.section === 'focus-area'));

	// achievements arrive sorted by year desc, so consecutive grouping is enough
	const years = $derived.by(() => {
		const groups: (typeof data.achievements)[] = [];
		for (const a of data.achievements) {
			if (groups.at(-1)?.[0].year === a.year) groups.at(-1)!.push(a);
			else groups.push([a]);
		}
		return groups;
	});
	const firstYear = $derived(data.achievements.at(-1)?.year);
	const pad = (n: number) => String(n).padStart(2, '0');
</script>

<svelte:head>
	<title>Journey — La Yaung Htut</title>
	<meta name="description" content="Milestones, leadership, and the story behind YOUTHs." />
</svelte:head>

<!-- INTRO -->
<section class="relative overflow-hidden px-6 pt-24 pb-16">
	<div aria-hidden="true" class="glow pointer-events-none absolute inset-0"></div>
	<div class="relative mx-auto max-w-5xl">
		<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">// Journey</p>
		<h1
			class="mt-4 max-w-3xl font-display text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl"
		>
			Built one milestone <span class="text-accent">at a time.</span>
		</h1>
		<p class="mt-6 max-w-xl text-lg text-pretty text-paper/60">
			Certifications, competitions, leadership roles and the organization I started, in the order
			they happened.
		</p>

		{#if data.achievements.length > 0}
			<dl
				class="mt-12 grid max-w-2xl grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-ink-soft/50 font-mono backdrop-blur"
			>
				<div class="px-5 py-4">
					<dt class="text-[0.65rem] tracking-[0.2em] text-paper/40 uppercase">Milestones</dt>
					<dd class="mt-1 text-2xl text-paper tabular-nums">{pad(data.achievements.length)}</dd>
				</div>
				<div class="px-5 py-4">
					<dt class="text-[0.65rem] tracking-[0.2em] text-paper/40 uppercase">Since</dt>
					<dd class="mt-1 text-2xl text-paper tabular-nums">{firstYear}</dd>
				</div>
				<div class="px-5 py-4">
					<dt class="text-[0.65rem] tracking-[0.2em] text-paper/40 uppercase">Roles</dt>
					<dd class="mt-1 text-2xl text-accent tabular-nums">{pad(data.leadership.length)}</dd>
				</div>
			</dl>
		{/if}
	</div>
</section>

<!-- TIMELINE -->
<section class="mx-auto max-w-5xl px-6 pb-24" aria-label="Milestones">
	{#if data.achievements.length === 0}
		<p class="rounded-2xl border border-dashed border-white/15 p-10 text-center text-paper/50">
			No milestones published yet.
		</p>
	{:else}
		{#each years as group (group[0].year)}
			<div
				class="grid gap-6 border-t border-white/10 pt-10 pb-6 md:grid-cols-[10rem_1fr] md:gap-10"
			>
				<div>
					<h2
						class="year sticky top-24 font-display text-6xl font-bold tracking-tighter md:text-7xl"
					>
						{group[0].year}
					</h2>
				</div>

				<ol class="relative space-y-5 border-l border-white/10 pl-8">
					{#each group as item (item.id)}
						<li class="reveal relative">
							<span
								aria-hidden="true"
								class="absolute top-7 -left-9.25 h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_0_4px_var(--color-ink),0_0_16px_var(--color-accent)]"
							></span>
							<article
								class="group rounded-2xl border border-white/10 bg-ink-soft/40 p-6 transition duration-300 ease-motion hover:-translate-y-0.5 hover:border-accent/40 hover:bg-ink-soft/80"
							>
								{#if item.category}
									<span
										class="mb-2 inline-block rounded-md bg-accent/10 px-2 py-0.5 font-mono text-[0.65rem] tracking-[0.15em] text-accent uppercase"
										>{item.category}</span
									>
								{/if}
								<div class="flex gap-5">
									<div class="min-w-0 flex-1">
										<h3
											class="font-display text-xl font-semibold text-balance transition-colors group-hover:text-accent"
										>
											{#if item.link}
												<a href={item.link} target="_blank" rel="noopener" class="hover:underline"
													>{item.title} <span aria-hidden="true">↗</span></a
												>
											{:else}
												{item.title}
											{/if}
										</h3>
										{#if item.description}
											<p class="mt-2 max-w-prose text-pretty text-paper/70">{item.description}</p>
										{/if}
									</div>
									{#if item.image}
										<img
											src={item.image}
											alt=""
											loading="lazy"
											class="hidden h-20 w-20 shrink-0 rounded-xl border border-white/10 object-cover sm:block"
										/>
									{/if}
								</div>

								{#if item.whyItMattered || item.whatILearned}
									<div class="mt-5 grid gap-3 border-t border-white/5 pt-4 sm:grid-cols-2">
										{#if item.whyItMattered}
											<div>
												<p
													class="font-mono text-[0.65rem] tracking-[0.2em] text-paper/40 uppercase"
												>
													Why it mattered
												</p>
												<p class="mt-1 text-sm text-paper/70">{item.whyItMattered}</p>
											</div>
										{/if}
										{#if item.whatILearned}
											<div>
												<p
													class="font-mono text-[0.65rem] tracking-[0.2em] text-paper/40 uppercase"
												>
													What I learned
												</p>
												<p class="mt-1 text-sm text-paper/70">{item.whatILearned}</p>
											</div>
										{/if}
									</div>
								{/if}
							</article>
						</li>
					{/each}
				</ol>
			</div>
		{/each}
	{/if}
</section>

<!-- LEADERSHIP -->
{#if data.leadership.length > 0}
	<section
		class="border-y border-white/10 bg-ink-soft/40 px-6 py-24"
		aria-labelledby="leadership-heading"
	>
		<div class="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_1.4fr]">
			<div class="md:sticky md:top-24 md:self-start">
				<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">// Leadership</p>
				<h2
					id="leadership-heading"
					class="mt-4 font-display text-4xl leading-tight font-semibold tracking-tight text-balance"
				>
					Technology is only part of the story.
				</h2>
				<p class="mt-6 font-mono text-sm leading-7 text-paper/60">
					Build skills.<br />Build people.<br /><span class="text-accent">Build things.</span>
				</p>
			</div>

			<ol class="space-y-4">
				{#each data.leadership as exp (exp.id)}
					<li
						class="reveal rounded-2xl border border-white/10 bg-ink/60 p-6 transition duration-300 ease-motion hover:border-accent/40"
					>
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<h3 class="font-display text-lg font-semibold">{exp.title}</h3>
								{#if exp.organization}<p class="text-sm text-paper/50">{exp.organization}</p>{/if}
							</div>
							{#if exp.startDate}
								<p
									class="flex items-center gap-2 rounded-md border border-white/10 px-2.5 py-1 font-mono text-xs whitespace-nowrap text-paper/60"
								>
									{#if !exp.endDate}
										<span class="relative flex h-2 w-2" aria-hidden="true">
											<span
												class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60"
											></span>
											<span class="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
										</span>
									{/if}
									{exp.startDate} – {exp.endDate ?? 'Present'}
								</p>
							{/if}
						</div>
						{#if exp.description}
							<p class="mt-4 text-pretty text-paper/70">{exp.description}</p>
						{/if}
						{#if exp.lessonsLearned}
							<p class="mt-4 border-l-2 border-accent/40 pl-4 text-sm text-paper/60 italic">
								{exp.lessonsLearned}
							</p>
						{/if}
					</li>
				{/each}
			</ol>
		</div>
	</section>
{/if}

<!-- YOUTHS -->
{#if youthHero}
	<section id="youths" class="mx-auto max-w-5xl px-6 py-24" aria-labelledby="youths-heading">
		<div
			class="relative overflow-hidden rounded-3xl border border-white/10 bg-ink-soft/60 p-8 sm:p-12"
		>
			<div aria-hidden="true" class="glow pointer-events-none absolute inset-0 opacity-70"></div>
			<div class="relative">
				<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">// What I'm building</p>
				<h2
					id="youths-heading"
					class="mt-4 font-display text-5xl font-bold tracking-tighter sm:text-6xl"
				>
					{youthHero.title}
				</h2>
				{#if youthHero.content}
					<p class="mt-6 max-w-2xl text-lg text-pretty text-paper/70">{youthHero.content}</p>
				{/if}

				{#if youthFocusAreas.length > 0}
					<ol
						class="mt-10 grid divide-y divide-white/10 border-t border-white/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
					>
						{#each youthFocusAreas as area, i (area.id)}
							<li class="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
								<p class="font-mono text-xs text-accent">{pad(i + 1)}</p>
								<h3 class="mt-2 font-display text-lg font-semibold">{area.title}</h3>
								{#if area.content}<p class="mt-2 text-sm text-paper/60">{area.content}</p>{/if}
							</li>
						{/each}
					</ol>
				{/if}
			</div>
		</div>
	</section>
{/if}

<style>
	.glow {
		background:
			radial-gradient(40rem 20rem at 85% 0%, rgb(110 231 183 / 0.12), transparent 70%),
			radial-gradient(30rem 18rem at 0% 100%, rgb(110 231 183 / 0.06), transparent 70%);
	}

	.year {
		color: transparent;
		-webkit-text-stroke: 1px rgb(247 246 242 / 0.35);
	}

	/* progressive enhancement: scroll-linked fade-in where supported */
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.reveal {
				animation: reveal linear both;
				animation-timeline: view();
				animation-range: entry 0% entry 40%;
			}
		}
	}

	@keyframes reveal {
		from {
			opacity: 0;
			transform: translateY(1.5rem);
		}
	}
</style>
