<script lang="ts">
	import { languageColor } from '$lib/languageColor';

	let { data } = $props();

	const dateFmt = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

	const buildingNow = $derived(data.projects.filter((p) => p.status === 'in-progress'));
	const freelanceProjects = $derived(
		data.projects.filter(
			(p) => p.status !== 'in-progress' && p.category?.toLowerCase().includes('freelance')
		)
	);
	const otherProjects = $derived(
		data.projects.filter(
			(p) => p.status !== 'in-progress' && !p.category?.toLowerCase().includes('freelance')
		)
	);
</script>

<svelte:head>
	<title>Work — La Yaung Htut</title>
	<meta
		name="description"
		content="Selected software projects, freelance work, and active builds by La Yaung Htut."
	/>
</svelte:head>

<section class="mx-auto max-w-6xl px-6 pt-20 pb-12">
	<div class="flex flex-wrap items-baseline justify-between gap-4">
		<h1 class="font-display text-4xl font-semibold">Work</h1>
		<a
			href={`https://github.com/${data.githubUsername}`}
			target="_blank"
			rel="noopener noreferrer"
			class="font-mono text-xs text-accent hover:underline">github.com/{data.githubUsername} →</a
		>
	</div>

	{#if data.projects.length === 0 && data.repos.length === 0}
		<p class="mt-8 text-paper/60">No projects published yet.</p>
	{/if}
</section>

{#if buildingNow.length > 0}
	<section class="mx-auto max-w-6xl px-6 pb-16" aria-labelledby="building-now-heading">
		<div class="flex items-center gap-2.5">
			<span class="relative flex h-2 w-2" aria-hidden="true">
				<span
					class="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60"
				></span>
				<span class="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
			</span>
			<h2
				id="building-now-heading"
				class="font-mono text-xs tracking-[0.2em] text-accent uppercase"
			>
				Building now
			</h2>
		</div>
		<div class="mt-6 space-y-6">
			{#each buildingNow as project (project.id)}
				<article
					class="group rounded-2xl border border-accent/30 bg-accent/[0.04] p-8 transition hover:border-accent/60"
				>
					<div class="flex flex-wrap items-baseline justify-between gap-4">
						<div class="flex flex-wrap items-center gap-3">
							<h3 class="font-display text-2xl font-semibold">
								<a href={`/work/${project.slug}`} class="transition hover:text-accent">
									{project.title}
								</a>
							</h3>
							{#if project.category}
								<span
									class="rounded-full border border-accent/30 bg-accent/10 px-3 py-0.5 font-mono text-xs text-accent"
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
					<div class="mt-6 flex flex-wrap items-center gap-4 text-sm">
						<a href={`/work/${project.slug}`} class="font-medium text-accent hover:underline">
							View details →
						</a>
						{#if project.githubUrl}
							<a
								href={project.githubUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full border border-white/15 px-3.5 py-1 text-xs text-paper/80 transition hover:border-accent/50 hover:text-accent"
							>
								GitHub ↗
							</a>
						{/if}
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full bg-accent px-3.5 py-1 text-xs font-semibold text-ink transition hover:bg-accent-strong"
							>
								Live site ↗
							</a>
						{/if}
					</div>
				</article>
			{/each}
		</div>
	</section>
{/if}

{#if freelanceProjects.length > 0}
	<section class="mx-auto max-w-6xl px-6 pb-16" aria-labelledby="freelance-heading">
		<h2 id="freelance-heading" class="font-display text-2xl font-semibold">Freelance work</h2>
		<div class="mt-6 grid gap-6 md:grid-cols-2">
			{#each freelanceProjects as project (project.id)}
				<article
					class="group flex flex-col justify-between rounded-2xl border border-white/10 bg-ink-soft/30 p-8 transition hover:border-accent/50"
				>
					<div>
						<div class="flex items-baseline justify-between gap-4">
							<span class="font-mono text-xs tracking-[0.15em] text-accent uppercase">
								{project.category ?? 'Freelance'}
							</span>
							{#if project.projectNumber}
								<span class="font-mono text-xs text-paper/40">{project.projectNumber}</span>
							{/if}
						</div>
						<h3 class="mt-3 font-display text-2xl font-semibold">
							<a href={`/work/${project.slug}`} class="transition hover:text-accent">
								{project.title}
							</a>
						</h3>
						<p class="mt-3 text-paper/70">{project.shortDescription}</p>
						{#if project.technologies.length > 0}
							<ul class="mt-4 flex flex-wrap gap-2">
								{#each project.technologies as pt (pt.technologyId)}
									<li class="rounded-full border border-white/10 px-3 py-1 text-xs text-paper/60">
										{pt.technology.name}
									</li>
								{/each}
							</ul>
						{/if}
					</div>
					<div class="mt-6 flex flex-wrap items-center gap-3 text-sm">
						{#if project.liveUrl}
							<a
								href={project.liveUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-ink transition hover:bg-accent-strong"
							>
								Live site ↗
							</a>
						{/if}
						{#if project.githubUrl}
							<a
								href={project.githubUrl}
								target="_blank"
								rel="noopener noreferrer"
								class="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-paper/80 transition hover:border-accent/50 hover:text-accent"
							>
								GitHub ↗
							</a>
						{/if}
						<a
							href={`/work/${project.slug}`}
							class="ml-auto text-xs text-paper/60 hover:text-accent"
						>
							Details →
						</a>
					</div>
				</article>
			{/each}
		</div>
	</section>
{/if}

{#if otherProjects.length > 0}
	<section class="mx-auto max-w-6xl px-6 pb-16" aria-labelledby="case-studies-heading">
		<h2 id="case-studies-heading" class="font-display text-2xl font-semibold">Case studies</h2>
		<div class="mt-6 space-y-6">
			{#each otherProjects as project (project.id)}
				<a
					href={`/work/${project.slug}`}
					class="group block rounded-2xl border border-white/10 p-8 transition hover:border-accent/50"
				>
					<div class="flex items-baseline justify-between gap-4">
						<div class="flex flex-wrap items-center gap-3">
							<h3 class="font-display text-2xl font-semibold group-hover:text-accent">
								{project.title}
							</h3>
							{#if project.category}
								<span
									class="rounded-full border border-white/10 px-3 py-0.5 font-mono text-xs text-paper/50"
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

{#if data.repos.length > 0}
	<section class="mx-auto max-w-6xl px-6 pb-20" aria-labelledby="repos-heading">
		<h2 id="repos-heading" class="font-display text-2xl font-semibold">Open source &amp; GitHub</h2>
		<div class="mt-6 space-y-6">
			{#each data.repos as repo, i (repo.id)}
				<a
					href={`/work/repo/${repo.name}`}
					class={`group block rounded-2xl border p-8 transition hover:border-accent/50 ${
						repo.featured ? 'border-accent/30' : 'border-white/10'
					}`}
				>
					<div class="flex items-baseline justify-between gap-4">
						<h3 class="font-display text-2xl font-semibold break-all group-hover:text-accent">
							{repo.name}
						</h3>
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
	</section>
{/if}
