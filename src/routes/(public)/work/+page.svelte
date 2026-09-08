<script lang="ts">
	let { data } = $props();
</script>

<svelte:head>
	<title>Work — La Yaung Htut</title>
	<meta name="description" content="Selected software projects by La Yaung Htut." />
</svelte:head>

<section class="mx-auto max-w-6xl px-6 py-20">
	<h1 class="font-display text-4xl font-semibold">Work</h1>

	{#if data.projects.length === 0}
		<p class="mt-8 text-paper/60">No projects published yet.</p>
	{:else}
		<div class="mt-12 space-y-6">
			{#each data.projects as project (project.id)}
				<a
					href={`/work/${project.slug}`}
					class="group block rounded-2xl border border-white/10 p-8 transition hover:border-accent/50"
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
</section>
