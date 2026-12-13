<script lang="ts">
	import DigitalUniverse from '$lib/components/DigitalUniverse.svelte';
	import NeuralBrainGraph from '$lib/components/NeuralBrainGraph.svelte';
	import ContributionCalendar from '$lib/components/ContributionCalendar.svelte';

	let { data } = $props();
	const hero = $derived(data.hero);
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
<section class="relative isolate border-b border-white/10" aria-labelledby="hero-heading">
	<div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
		<div
			class="absolute top-0 right-0 h-full w-full bg-[radial-gradient(ellipse_at_75%_40%,var(--color-accent)_0%,transparent_65%)] opacity-[0.08]"
		></div>
	</div>
	<div
		class="mx-auto grid max-w-6xl items-center gap-12 px-6 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24"
	>
		<div class="min-w-0">
			{#if data.profile?.profileImage}
				<img
					src={data.profile.profileImage}
					alt="La Yaung Htut"
					width="72"
					height="72"
					class="mb-6 h-18 w-18 rounded-full border border-white/15 object-cover"
				/>
			{/if}
			{#if hero?.eyebrow}
				<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">{hero.eyebrow}</p>
			{/if}
			<h1
				id="hero-heading"
				class="mt-5 max-w-2xl font-display text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-7xl"
			>
				{hero?.headline ?? 'I build digital things that matter.'}
			</h1>
			<p class="mt-6 max-w-lg text-base leading-relaxed text-paper/70 sm:text-lg">
				{hero?.description ??
					'Software engineering student exploring full-stack development, AI automation, cybersecurity, and technology-driven impact.'}
			</p>
			<div class="mt-8 flex flex-wrap gap-3">
				{#if hero?.primaryCtaText}
					<a
						href={hero.primaryCtaUrl ?? '/work'}
						class="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ink transition hover:bg-accent-strong"
					>
						{hero.primaryCtaText}
					</a>
				{/if}
				{#if hero?.secondaryCtaText}
					<a
						href={hero.secondaryCtaUrl ?? '/contact'}
						class="rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-paper transition hover:border-accent/50 hover:bg-accent/5"
					>
						{hero.secondaryCtaText}
					</a>
				{/if}
			</div>
		</div>
		<section class="min-w-0" aria-labelledby="universe-heading">
			<h2
				id="universe-heading"
				class="mb-6 text-center font-mono text-xs tracking-[0.25em] text-paper/50 uppercase"
			>
				The Digital Universe
			</h2>
			<div class="px-2 sm:px-0">
				<DigitalUniverse />
			</div>
		</section>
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
						<div class="flex flex-wrap items-center gap-2.5">
							<h3 class="font-display text-xl font-semibold group-hover:text-accent">
								{project.title}
							</h3>
							{#if project.status === 'in-progress'}
								<span
									class="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 font-mono text-[11px] text-accent"
								>
									<span class="h-1.5 w-1.5 rounded-full bg-accent"></span>
									Building now
								</span>
							{:else if project.category}
								<span
									class="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[11px] text-paper/50"
								>
									{project.category}
								</span>
							{/if}
						</div>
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

<!-- GITHUB BRAIN -->
{#if data.graph}
	<section class="border-b border-white/10 bg-ink-soft/40 py-20" aria-labelledby="brain-heading">
		<div class="mx-auto max-w-6xl px-6">
			<p class="font-mono text-xs tracking-[0.3em] text-accent uppercase">// From GitHub</p>
			<h2 id="brain-heading" class="mt-2 font-display text-3xl font-semibold">
				Skills & contributions
			</h2>
			<p class="mt-2 max-w-2xl text-paper/60">
				Built from the code in my repositories: skills are sized by how much I've written in them,
				projects by how many commits I've made in the last year.
			</p>
			<div class="mt-10"><NeuralBrainGraph graph={data.graph} /></div>

			{#if data.contributions}
				<div class="mt-10 rounded-2xl border border-white/10 p-6">
					<p class="font-mono text-sm text-paper/70">
						<span class="text-accent">{data.contributions.totalContributions}</span>
						contributions in the last year
					</p>
					<div class="mt-4"><ContributionCalendar calendar={data.contributions.calendar} /></div>
				</div>
			{/if}
		</div>
	</section>
{/if}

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
