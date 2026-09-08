<script lang="ts">
	import DigitalUniverse from '$lib/components/DigitalUniverse.svelte';

	let { data } = $props();
	const hero = $derived(data.hero);
</script>

<svelte:head>
	<title>La Yaung Htut — Software Engineer &amp; Builder</title>
	<meta
		name="description"
		content="La Yaung Htut is a software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact."
	/>
</svelte:head>

<!-- HERO -->
<section class="mx-auto max-w-6xl px-6 pt-20 pb-24 text-center">
	{#if hero?.eyebrow}
		<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">{hero.eyebrow}</p>
	{/if}
	<h1 class="mx-auto mt-6 max-w-3xl font-display text-4xl leading-tight font-semibold sm:text-6xl">
		{hero?.headline ?? 'I build digital things that matter.'}
	</h1>
	<p class="mx-auto mt-6 max-w-xl text-paper/70">
		{hero?.description ??
			'Software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact.'}
	</p>
	<div class="mt-10 flex flex-wrap justify-center gap-4">
		{#if hero?.primaryCtaText}
			<a
				href={hero.primaryCtaUrl ?? '/work'}
				class="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink"
			>
				{hero.primaryCtaText}
			</a>
		{/if}
		{#if hero?.secondaryCtaText}
			<a
				href={hero.secondaryCtaUrl ?? '/contact'}
				class="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-paper"
			>
				{hero.secondaryCtaText}
			</a>
		{/if}
	</div>
</section>

<!-- DIGITAL UNIVERSE -->
<section class="border-y border-white/10 bg-ink-soft/40 py-20" aria-labelledby="universe-heading">
	<h2
		id="universe-heading"
		class="text-center font-display text-sm tracking-[0.3em] text-paper/50 uppercase"
	>
		The Digital Universe
	</h2>
	<div class="mt-10">
		<DigitalUniverse />
	</div>
</section>

<!-- SYSTEM STATUS -->
<section class="mx-auto max-w-4xl px-6 py-20">
	<div class="rounded-2xl border border-white/10 bg-ink-soft/60 p-8 font-mono text-sm">
		<p class="text-accent">LA.YAUNG // SYSTEM STATUS</p>
		<div class="mt-4 grid gap-4 sm:grid-cols-3">
			<div>
				<p class="text-paper/50">PROJECTS</p>
				<p class="text-2xl text-paper">
					{String(data.status.activeProjects).padStart(2, '0')} ACTIVE
				</p>
			</div>
			<div>
				<p class="text-paper/50">EXPERIMENTS</p>
				<p class="text-2xl text-paper">{data.status.totalExperiments}</p>
			</div>
			<div>
				<p class="text-paper/50">STATUS</p>
				<p class="text-2xl text-accent">● {data.profile?.status ?? 'BUILDING'}</p>
			</div>
		</div>
	</div>
</section>

<!-- SELECTED WORK -->
{#if data.featuredProjects.length > 0}
	<section class="mx-auto max-w-6xl px-6 py-20" aria-labelledby="work-heading">
		<h2 id="work-heading" class="font-display text-2xl font-semibold">Selected work</h2>
		<div class="mt-8 space-y-6">
			{#each data.featuredProjects as project (project.id)}
				<a
					href={`/work/${project.slug}`}
					class="group block rounded-2xl border border-white/10 p-8 transition hover:border-accent/50"
				>
					<div class="flex items-baseline justify-between gap-4">
						<h3 class="font-display text-xl font-semibold group-hover:text-accent">
							{project.title}
						</h3>
						{#if project.projectNumber}
							<span class="font-mono text-xs text-paper/40">{project.projectNumber}</span>
						{/if}
					</div>
					<p class="mt-3 max-w-2xl text-paper/70">{project.shortDescription}</p>
					{#if project.technologies.length > 0}
						<ul class="mt-4 flex flex-wrap gap-2">
							{#each project.technologies as pt (pt.technologyId)}
								<li class="rounded-full border border-white/10 px-3 py-1 text-xs text-paper/60">
									{pt.technology.name}
								</li>
							{/each}
						</ul>
					{/if}
				</a>
			{/each}
		</div>
	</section>
{/if}

<!-- WHAT I BELIEVE -->
{#if data.values.length > 0}
	<section class="mx-auto max-w-4xl px-6 py-20" aria-labelledby="values-heading">
		<h2 id="values-heading" class="font-display text-2xl font-semibold">What I believe</h2>
		<div class="mt-8 grid gap-6 sm:grid-cols-3">
			{#each data.values as value (value.id)}
				<div>
					<h3 class="font-display text-base font-semibold text-accent">{value.title}</h3>
					{#if value.description}
						<p class="mt-2 text-sm text-paper/70">{value.description}</p>
					{/if}
				</div>
			{/each}
		</div>
	</section>
{/if}

<!-- LET'S BUILD -->
<section class="mx-auto max-w-4xl px-6 py-24 text-center" aria-labelledby="cta-heading">
	<h2 id="cta-heading" class="font-display text-3xl font-semibold">Let's build something.</h2>
	<a
		href="/contact"
		class="mt-8 inline-block rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink"
	>
		Get in touch
	</a>
</section>
