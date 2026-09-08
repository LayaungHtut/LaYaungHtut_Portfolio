<script lang="ts">
	let { data } = $props();

	const statusColor: Record<string, string> = {
		exploring: 'text-paper/60',
		active: 'text-accent',
		completed: 'text-blue-300',
		archived: 'text-paper/30'
	};
</script>

<svelte:head>
	<title>The Lab — La Yaung Htut</title>
	<meta
		name="description"
		content="AI automation, web experiments, cybersecurity, and 3D/interaction experiments."
	/>
</svelte:head>

<section class="mx-auto max-w-5xl px-6 py-20">
	<h1 class="font-display text-4xl font-semibold">The Lab</h1>
	<p class="mt-4 max-w-2xl text-paper/70">
		AI automation, web experiments, cybersecurity, and 3D / interaction.
	</p>

	{#if data.experiments.length === 0}
		<p class="mt-12 text-paper/60">No experiments published yet.</p>
	{:else}
		<div class="mt-12 grid gap-6 sm:grid-cols-2">
			{#each data.experiments as experiment (experiment.id)}
				<div class="rounded-2xl border border-white/10 p-6">
					<div class="flex items-center justify-between">
						<h2 class="font-display text-lg font-semibold">{experiment.title}</h2>
						<span class={`font-mono text-xs uppercase ${statusColor[experiment.status]}`}>
							● {experiment.status}
						</span>
					</div>
					{#if experiment.category}<p class="mt-1 text-xs text-paper/40">
							{experiment.category}
						</p>{/if}
					{#if experiment.description}<p class="mt-3 text-sm text-paper/70">
							{experiment.description}
						</p>{/if}
					{#if experiment.technologies.length > 0}
						<ul class="mt-4 flex flex-wrap gap-2">
							{#each experiment.technologies as et (et.technologyId)}
								<li class="rounded-full border border-white/10 px-2 py-1 text-xs text-paper/60">
									{et.technology.name}
								</li>
							{/each}
						</ul>
					{/if}
					<div class="mt-4 flex gap-4 text-sm">
						{#if experiment.repositoryUrl}
							<a
								href={experiment.repositoryUrl}
								class="text-paper/60 hover:text-accent"
								rel="noopener">Repository</a
							>
						{/if}
						{#if experiment.demoUrl}
							<a href={experiment.demoUrl} class="text-paper/60 hover:text-accent" rel="noopener"
								>Demo</a
							>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>
