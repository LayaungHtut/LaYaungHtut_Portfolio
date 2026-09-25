<script lang="ts">
	import NeuralBrainGraph from '$lib/components/NeuralBrainGraph.svelte';

	let { data } = $props();

	type ViewMode = 'graph' | 'cases';
	let viewMode = $state<ViewMode>('graph');
</script>

<svelte:head>
	<title>Work &amp; Neural Graph — La Yaung Htut</title>
	<meta
		name="description"
		content="Interactive brain-like graph of all GitHub projects and software case studies by La Yaung Htut."
	/>
</svelte:head>

<section class="mx-auto max-w-6xl px-6 py-16">
	<!-- Page Header -->
	<div class="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
		<div>
			<p class="font-mono text-xs tracking-[0.25em] text-accent uppercase">
				// REPOSITORY TOPOLOGY &amp; SELECTED WORK
			</p>
			<h1 class="mt-2 font-display text-4xl font-semibold sm:text-5xl">Work &amp; Neural Brain</h1>
			<p class="mt-3 max-w-2xl text-paper/70">
				All GitHub projects mapped as living neurons in a neural cortex. Each repository functions
				as a synaptic node firing electrical impulses across language and architectural pathways.
			</p>
		</div>

		<!-- View Switcher -->
		<div
			class="flex items-center rounded-2xl border border-white/10 bg-ink-soft/90 p-1.5 font-mono text-xs"
		>
			<button
				type="button"
				class={`flex items-center gap-2 rounded-xl px-4 py-2 transition ${
					viewMode === 'graph'
						? 'bg-accent font-semibold text-ink shadow-md'
						: 'text-paper/70 hover:text-paper'
				}`}
				onclick={() => (viewMode = 'graph')}
			>
				<span>🧠</span>
				<span>Brain Graph</span>
			</button>
			<button
				type="button"
				class={`flex items-center gap-2 rounded-xl px-4 py-2 transition ${
					viewMode === 'cases'
						? 'bg-accent font-semibold text-ink shadow-md'
						: 'text-paper/70 hover:text-paper'
				}`}
				onclick={() => (viewMode = 'cases')}
			>
				<span>📄</span>
				<span>Case Studies ({data.projects.length})</span>
			</button>
		</div>
	</div>

	<!-- VIEW 1: NEURAL BRAIN GRAPH -->
	{#if viewMode === 'graph'}
		<div class="mt-8 space-y-8">
			<!-- Canvas Brain Graph Component -->
			<NeuralBrainGraph initialData={data.neuralGraph} showTitle={true} />

			<!-- Explanatory Cortex Metrics -->
			<div class="grid gap-4 sm:grid-cols-3">
				<div class="rounded-2xl border border-white/10 bg-ink-soft/40 p-5 font-mono text-xs">
					<span class="text-accent">// CORTICAL ARCHITECTURE</span>
					<p class="mt-2 font-display text-lg font-medium text-paper">Dual-Hemisphere Topology</p>
					<p class="mt-1 leading-relaxed text-paper/60">
						Left cortex powers autonomous AI agents, Python systems, and security logic. Right
						cortex orchestrates VFX, games, and SvelteKit interfaces.
					</p>
				</div>

				<div class="rounded-2xl border border-white/10 bg-ink-soft/40 p-5 font-mono text-xs">
					<span class="text-accent">// ACTION POTENTIALS</span>
					<p class="mt-2 font-display text-lg font-medium text-paper">Synaptic Electrical Sparks</p>
					<p class="mt-1 leading-relaxed text-paper/60">
						Luminescent impulses race along axon fibers between repositories that share frameworks,
						technologies, and domain affinities.
					</p>
				</div>

				<div class="rounded-2xl border border-white/10 bg-ink-soft/40 p-5 font-mono text-xs">
					<span class="text-accent">// LIVE SYNAPTOGENESIS</span>
					<p class="mt-2 font-display text-lg font-medium text-paper">Instant Push Integration</p>
					<p class="mt-1 leading-relaxed text-paper/60">
						Whenever a new repository or commit is pushed to GitHub, the brain forms a new neuron,
						stretches axons, and fires a cascade of electrical signals.
					</p>
				</div>
			</div>

			<!-- Quick Link to GitHub Profile -->
			<div
				class="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-ink-soft/30 p-6"
			>
				<div>
					<p class="font-display text-base font-semibold text-paper">Explore raw code on GitHub</p>
					<p class="font-mono text-xs text-paper/60">
						github.com/LayaungHtut — All repositories, commits, and releases.
					</p>
				</div>
				<a
					href="https://github.com/LayaungHtut"
					target="_blank"
					rel="noopener noreferrer"
					class="flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 font-mono text-xs text-paper transition hover:border-accent hover:bg-white/10 hover:text-accent"
				>
					<span>View GitHub Profile ↗</span>
				</a>
			</div>
		</div>
	{/if}

	<!-- VIEW 2: CURATED CASE STUDIES -->
	{#if viewMode === 'cases'}
		<div class="mt-10">
			{#if data.projects.length === 0}
				<p class="mt-8 text-paper/60">No projects published yet.</p>
			{:else}
				<div class="space-y-6">
					{#each data.projects as project (project.id)}
						<a
							href={`/work/${project.slug}`}
							class="group block rounded-2xl border border-white/10 p-8 transition hover:border-accent/50 hover:bg-white/[0.02]"
						>
							<div class="flex items-baseline justify-between gap-4">
								<h2 class="font-display text-2xl font-semibold group-hover:text-accent">
									{project.title}
								</h2>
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
			{/if}
		</div>
	{/if}
</section>
