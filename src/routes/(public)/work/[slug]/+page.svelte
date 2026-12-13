<script lang="ts">
	let { data } = $props();
	const p = $derived(data.project);

	const caseStudySections = $derived(
		p.caseStudy
			? [
					{ label: 'Problem', value: p.caseStudy.problem },
					{ label: 'Goal', value: p.caseStudy.goal },
					{ label: 'Process', value: p.caseStudy.process },
					{ label: 'Architecture', value: p.caseStudy.architecture },
					{ label: 'Technical decisions', value: p.caseStudy.technicalDecisions },
					{ label: 'Challenges', value: p.caseStudy.challenges },
					{ label: 'Solutions', value: p.caseStudy.solutions },
					{ label: 'Result', value: p.caseStudy.result },
					{ label: 'Lessons learned', value: p.caseStudy.lessonsLearned }
				].filter((s) => s.value)
			: []
	);
</script>

<svelte:head>
	<title>{p.seoTitle ?? p.title} — La Yaung Htut</title>
	<meta name="description" content={p.seoDescription ?? p.shortDescription} />
	{#if p.ogImage}<meta property="og:image" content={p.ogImage} />{/if}
	<link rel="canonical" href={`/work/${p.slug}`} />
</svelte:head>

<article class="mx-auto max-w-4xl px-6 py-20">
	<a href="/work" class="text-sm text-paper/50 hover:text-accent">← Back to work</a>

	<header class="mt-6">
		<div class="flex flex-wrap items-center gap-2.5">
			{#if p.status === 'in-progress'}
				<span
					class="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-0.5 font-mono text-xs text-accent"
				>
					<span class="h-1.5 w-1.5 rounded-full bg-accent"></span>
					Building now
				</span>
			{/if}
			{#if p.category}
				<span
					class="rounded-full border border-white/10 px-3 py-0.5 font-mono text-xs text-paper/60"
				>
					{p.category}
				</span>
			{/if}
		</div>
		<div class="mt-3 flex items-baseline justify-between gap-4">
			<h1 class="font-display text-4xl font-semibold">{p.title}</h1>
			{#if p.projectNumber}<span class="font-mono text-sm text-paper/40">{p.projectNumber}</span
				>{/if}
		</div>
		<p class="mt-4 text-lg text-paper/70">{p.shortDescription}</p>

		<div class="mt-6 flex flex-wrap gap-3">
			{#if p.githubUrl}
				<a
					href={p.githubUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="rounded-full border border-white/20 px-4 py-2 text-sm transition hover:border-accent/50 hover:text-accent"
					>GitHub ↗</a
				>
			{/if}
			{#if p.liveUrl}
				<a
					href={p.liveUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink transition hover:bg-accent-strong"
				>
					Live site ↗
				</a>
			{/if}
		</div>

		{#if p.technologies.length > 0}
			<ul class="mt-6 flex flex-wrap gap-2">
				{#each p.technologies as pt (pt.technologyId)}
					<li class="rounded-full border border-white/10 px-3 py-1 text-xs text-paper/60">
						{pt.technology.name}
					</li>
				{/each}
			</ul>
		{/if}
	</header>

	{#if p.longDescription}
		<p class="mt-10 max-w-2xl text-paper/80">{p.longDescription}</p>
	{/if}

	{#if caseStudySections.length > 0}
		<section class="mt-16 space-y-10" aria-labelledby="case-study-heading">
			<h2 id="case-study-heading" class="font-display text-2xl font-semibold">Case study</h2>
			{#each caseStudySections as section (section.label)}
				<div>
					<h3 class="font-mono text-xs tracking-[0.2em] text-accent uppercase">{section.label}</h3>
					<p class="mt-2 whitespace-pre-line text-paper/80">{section.value}</p>
				</div>
			{/each}

			{#if p.caseStudy?.architecture}
				<div>
					<h3 class="font-mono text-xs tracking-[0.2em] text-accent uppercase">
						Architecture flow
					</h3>
					<div class="mt-4 flex flex-col items-center gap-2 font-mono text-sm text-paper/70">
						<span class="rounded border border-white/10 px-4 py-2">CLIENT</span>
						<span aria-hidden="true">↓</span>
						<span class="rounded border border-white/10 px-4 py-2">SVELTEKIT</span>
						<span aria-hidden="true">↓</span>
						<span class="rounded border border-white/10 px-4 py-2">DRIZZLE ORM</span>
						<span aria-hidden="true">↓</span>
						<span class="rounded border border-white/10 px-4 py-2">DATABASE</span>
					</div>
				</div>
			{/if}
		</section>
	{/if}

	{#if p.images.length > 0}
		<section class="mt-16" aria-label="Project gallery">
			<div class="grid gap-4 sm:grid-cols-2">
				{#each p.images as image (image.id)}
					<figure>
						<img
							src={image.url}
							alt={image.alt ?? ''}
							loading="lazy"
							class="rounded-xl border border-white/10"
						/>
						{#if image.caption}<figcaption class="mt-2 text-sm text-paper/50">
								{image.caption}
							</figcaption>{/if}
					</figure>
				{/each}
			</div>
		</section>
	{/if}
</article>
