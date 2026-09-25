<script lang="ts">
	import DigitalUniverse from '$lib/components/DigitalUniverse.svelte';
	import NeuralBrainGraph from '$lib/components/NeuralBrainGraph.svelte';

	let { data } = $props();
	const hero = $derived(data.hero);

	type UniverseView = 'brain' | 'orbit';
	let universeView = $state<UniverseView>('brain');
</script>

<svelte:head>
	<title>La Yaung Htut — Software Engineer &amp; Builder</title>
	<meta
		name="description"
		content="La Yaung Htut is a software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact."
	/>
	<meta property="og:title" content="La Yaung Htut — Software Engineer &amp; Builder" />
	<meta
		property="og:description"
		content="La Yaung Htut is a software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact."
	/>
	<meta property="og:type" content="website" />
	<meta property="og:image" content="/lyh_symbol_dark_1024.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="La Yaung Htut — Software Engineer &amp; Builder" />
	<meta
		name="twitter:description"
		content="La Yaung Htut is a software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact."
	/>
	<meta name="twitter:image" content="/lyh_symbol_dark_1024.png" />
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

<!-- DIGITAL UNIVERSE & NEURAL BRAIN -->
<section class="border-y border-white/10 bg-ink-soft/40 py-20" aria-labelledby="universe-heading">
	<div class="mx-auto max-w-6xl px-6">
		<div
			class="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left"
		>
			<div>
				<h2
					id="universe-heading"
					class="font-display text-xs tracking-[0.3em] text-accent uppercase"
				>
					// THE DIGITAL UNIVERSE
				</h2>
				<p class="mt-1 font-display text-2xl font-semibold sm:text-3xl">Neural Repository Cortex</p>
			</div>

			<!-- Switch between Brain Graph and Orbit Map -->
			<div
				class="flex items-center rounded-2xl border border-white/10 bg-ink-soft/90 p-1 font-mono text-xs"
			>
				<button
					type="button"
					class={`flex items-center gap-2 rounded-xl px-4 py-2 transition ${
						universeView === 'brain'
							? 'bg-accent font-semibold text-ink shadow-md'
							: 'text-paper/70 hover:text-paper'
					}`}
					onclick={() => (universeView = 'brain')}
				>
					<span>🧠</span>
					<span>Neural Brain ({data.neuralGraph?.stats.totalNeurons ?? 31})</span>
				</button>
				<button
					type="button"
					class={`flex items-center gap-2 rounded-xl px-4 py-2 transition ${
						universeView === 'orbit'
							? 'bg-accent font-semibold text-ink shadow-md'
							: 'text-paper/70 hover:text-paper'
					}`}
					onclick={() => (universeView = 'orbit')}
				>
					<span>🪐</span>
					<span>Orbit Map</span>
				</button>
			</div>
		</div>

		<div class="mt-10">
			{#if universeView === 'brain'}
				<NeuralBrainGraph initialData={data.neuralGraph} showTitle={false} />
				<div class="mt-4 flex justify-center">
					<a href="/work" class="font-mono text-xs text-accent transition hover:underline">
						Explore full-screen interactive cortex on Work page →
					</a>
				</div>
			{:else}
				<DigitalUniverse />
			{/if}
		</div>
	</div>
</section>

<!-- SYSTEM STATUS -->
<section class="mx-auto max-w-4xl px-6 py-20">
	<div class="rounded-2xl border border-white/10 bg-ink-soft/60 p-8 font-mono text-sm">
		<div class="flex items-center justify-between">
			<p class="text-accent">LA.YAUNG // SYSTEM STATUS</p>
			<span class="text-xs text-paper/40">UPDATED REAL-TIME</span>
		</div>
		<div class="mt-6 grid gap-4 sm:grid-cols-4">
			<div>
				<p class="text-paper/50">CURATED WORK</p>
				<p class="text-2xl text-paper">
					{String(data.status.activeProjects).padStart(2, '0')} ACTIVE
				</p>
			</div>
			<div>
				<p class="text-paper/50">GITHUB NEURONS</p>
				<p class="text-2xl text-accent">
					{data.neuralGraph?.stats.totalNeurons ?? 31}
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
