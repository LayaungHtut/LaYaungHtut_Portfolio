<script lang="ts">
	let { data } = $props();

	let selectedTechId = $state<number | null>(null);
	const selected = $derived(data.technologies.find((t) => t.id === selectedTechId) ?? null);
	const relatedProjects = $derived(
		selectedTechId
			? data.publishedProjects.filter((p) =>
					p.technologies.some((pt) => pt.technologyId === selectedTechId)
				)
			: []
	);

	const categoryLabels: Record<string, string> = {
		frontend: 'Frontend',
		backend: 'Backend',
		database: 'Database',
		'ai-automation': 'AI / Automation',
		other: 'Other'
	};
</script>

<svelte:head>
	<title>About — La Yaung Htut</title>
	<meta name="description" content={data.profile?.shortBio ?? 'About La Yaung Htut.'} />
</svelte:head>

<section class="mx-auto flex max-w-4xl flex-col gap-10 px-6 py-20 sm:flex-row sm:items-start">
	{#if data.profile?.profileImage}
		<img
			src={data.profile.profileImage}
			alt="La Yaung Htut"
			width="176"
			height="176"
			class="h-44 w-44 shrink-0 rounded-2xl border border-white/10 object-cover"
		/>
	{/if}
	<div>
		<h1 class="font-display text-4xl font-semibold">Curious by default.</h1>
		{#if data.profile?.longBio}
			<p class="mt-6 max-w-2xl text-paper/80">{data.profile.longBio}</p>
		{/if}
		<div class="mt-8 flex flex-wrap gap-3">
			<a
				href="/La_Yaung_Htut_CV.pdf"
				download
				class="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink">Download CV</a
			>
			{#each data.socialLinks.filter((l) => l.platform === 'linkedin' || l.platform === 'github') as link (link.id)}
				<a
					href={link.url}
					target="_blank"
					rel="me noopener"
					class="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-paper hover:border-accent hover:text-accent"
					>{link.label}</a
				>
			{/each}
		</div>
	</div>
</section>

<!-- HOW I THINK -->
<section class="border-y border-white/10 bg-ink-soft/40 px-6 py-20" aria-labelledby="think-heading">
	<div class="mx-auto max-w-3xl text-center">
		<h2 id="think-heading" class="font-display text-2xl font-semibold">
			I don't just build. I think first.
		</h2>
		<ol
			class="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-3 font-mono text-sm text-paper/70"
		>
			{#each data.processSteps as step, i (step)}
				<li class="rounded-full border border-white/10 px-4 py-2">{step}</li>
				{#if i < data.processSteps.length - 1}
					<li aria-hidden="true" class="text-paper/30">→</li>
				{/if}
			{/each}
		</ol>
	</div>
</section>

<!-- TECHNOLOGY CONSTELLATION -->
<section id="stack" class="mx-auto max-w-5xl px-6 py-20" aria-labelledby="stack-heading">
	<h2 id="stack-heading" class="font-display text-2xl font-semibold">Currently exploring</h2>
	<p class="mt-2 text-sm text-paper/50">Select a technology to see related projects.</p>

	<div class="mt-8 space-y-8">
		{#each Object.entries(data.grouped) as [category, techs] (category)}
			{#if techs.length > 0}
				<div>
					<h3 class="font-mono text-xs tracking-[0.2em] text-accent uppercase">
						{categoryLabels[category]}
					</h3>
					<ul class="mt-3 flex flex-wrap gap-2">
						{#each techs as tech (tech.id)}
							<li>
								<button
									type="button"
									class={`rounded-full border px-4 py-2 text-sm transition ${
										selectedTechId === tech.id
											? 'border-accent bg-accent/10 text-accent'
											: 'border-white/10 text-paper/70 hover:border-white/30'
									}`}
									aria-pressed={selectedTechId === tech.id}
									onclick={() => (selectedTechId = selectedTechId === tech.id ? null : tech.id)}
								>
									{tech.name}
								</button>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{/each}
	</div>

	{#if selected}
		<div class="mt-10 rounded-2xl border border-accent/30 bg-accent/5 p-6" aria-live="polite">
			<p class="font-display text-lg font-semibold text-accent">{selected.name}</p>
			{#if selected.description}<p class="mt-2 text-sm text-paper/70">
					{selected.description}
				</p>{/if}
			{#if relatedProjects.length > 0}
				<div class="mt-4">
					<p class="text-xs tracking-wide text-paper/50 uppercase">Used in</p>
					<ul class="mt-2 flex flex-wrap gap-2">
						{#each relatedProjects as project (project.id)}
							<li>
								<a
									href={`/work/${project.slug}`}
									class="rounded-full border border-white/10 px-3 py-1 text-xs hover:border-accent"
								>
									{project.title}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{:else}
				<p class="mt-4 text-sm text-paper/50">No published projects use this yet.</p>
			{/if}
		</div>
	{/if}
</section>
