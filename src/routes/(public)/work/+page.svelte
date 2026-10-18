<script lang="ts">
	import { languageColor } from '$lib/languageColor';

	let { data } = $props();

	const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });
</script>

<svelte:head>
	<title>Work — La Yaung Htut</title>
	<meta name="description" content="Selected software projects by La Yaung Htut." />
</svelte:head>

<section class="mx-auto max-w-6xl px-6 py-20">
	<div class="flex flex-wrap items-baseline justify-between gap-4">
		<h1 class="font-display text-4xl font-semibold">Work</h1>
		<a
			href={`https://github.com/${data.githubUsername}`}
			target="_blank"
			rel="noopener"
			class="font-mono text-xs text-accent hover:underline">github.com/{data.githubUsername} →</a
		>
	</div>

	{#if data.projects.length === 0 && data.repos.length === 0}
		<p class="mt-8 text-paper/60">No projects published yet.</p>
	{/if}

	{#if data.repos.length > 0}
		<div class="mt-12 space-y-6">
			{#each data.repos as repo, i (repo.id)}
				<a
					href={`/work/repo/${repo.name}`}
					class={`group block rounded-2xl border p-8 transition hover:border-accent/50 ${
						repo.featured ? 'border-accent/30' : 'border-white/10'
					}`}
				>
					<div class="flex items-baseline justify-between gap-4">
						<h2 class="font-display text-2xl font-semibold break-all group-hover:text-accent">
							{repo.name}
						</h2>
						<span class="font-mono text-xs text-paper/40">{String(i + 1).padStart(2, '0')}</span>
					</div>
					{#if repo.description}
						<p class="mt-3 max-w-2xl text-paper/70">{repo.description}</p>
					{/if}
					<div
						class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-paper/50"
					>
						{#if repo.language}
							<span class="flex items-center gap-1.5">
								<span
									class="h-2 w-2 rounded-full"
									style:background-color={languageColor(repo.language)}
								></span>
								{repo.language}
							</span>
						{/if}
						{#if repo.commitCount > 0}<span>{repo.commitCount} commits · 1y</span>{/if}
						{#if repo.stars > 0}<span>★ {repo.stars}</span>{/if}
						{#if repo.pushedAt}<span>{dateFmt.format(repo.pushedAt)}</span>{/if}
						{#each repo.topics as t (t)}
							<span class="rounded-full border border-white/10 px-3 py-1">#{t}</span>
						{/each}
					</div>
				</a>
			{/each}
		</div>
	{/if}
</section>

{#if data.projects.length > 0}
	<section class="mx-auto max-w-6xl px-6 pb-20" aria-labelledby="case-studies-heading">
		<h2 id="case-studies-heading" class="font-display text-2xl font-semibold">Case studies</h2>
		<div class="mt-8 space-y-6">
			{#each data.projects as project (project.id)}
				<a
					href={`/work/${project.slug}`}
					class="group block rounded-2xl border border-white/10 p-8 transition hover:border-accent/50"
				>
					<div class="flex items-baseline justify-between gap-4">
						<h3 class="font-display text-2xl font-semibold group-hover:text-accent">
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
