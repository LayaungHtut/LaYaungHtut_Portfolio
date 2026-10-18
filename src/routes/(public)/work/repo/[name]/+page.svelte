<script lang="ts">
	import { languageColor } from '$lib/languageColor';

	let { data } = $props();
	const r = $derived(data.repo);

	const dateFmt = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
	const stats = $derived([
		{ label: 'Commits · 1y', value: String(r.commitCount) },
		{ label: 'Stars', value: String(r.stars) },
		{ label: 'Forks', value: String(r.forks) },
		{ label: 'Created', value: r.repoCreatedAt ? dateFmt.format(r.repoCreatedAt) : '—' },
		{ label: 'Last push', value: r.pushedAt ? dateFmt.format(r.pushedAt) : '—' }
	]);
</script>

<svelte:head>
	<title>{r.name} — La Yaung Htut</title>
	{#if r.description}<meta name="description" content={r.description} />{/if}
	<link rel="canonical" href={`/work/repo/${r.name}`} />
</svelte:head>

<article class="mx-auto max-w-4xl px-6 py-20">
	<a href="/work" class="text-sm text-paper/50 hover:text-accent">← Back to work</a>

	<header class="mt-6">
		<h1 class="font-display text-4xl font-semibold break-all">{r.name}</h1>
		{#if r.description}<p class="mt-4 text-lg text-paper/70">{r.description}</p>{/if}

		<div class="mt-6 flex flex-wrap gap-3">
			<a
				href={r.htmlUrl}
				target="_blank"
				class="rounded-full border border-white/20 px-4 py-2 text-sm"
				rel="noopener">GitHub</a
			>
			{#if r.homepage}
				<a
					href={r.homepage}
					target="_blank"
					class="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-ink"
					rel="noopener">Live demo</a
				>
			{/if}
		</div>

		{#if r.languages.length > 0 || r.topics.length > 0}
			<ul class="mt-6 flex flex-wrap gap-2">
				{#each r.languages as l (l.name)}
					<li class="rounded-full border border-white/10 px-3 py-1 text-xs text-paper/60">
						{l.name}
					</li>
				{/each}
				{#each r.topics as t (t)}
					<li class="rounded-full border border-white/10 px-3 py-1 text-xs text-paper/40">#{t}</li>
				{/each}
			</ul>
		{/if}
	</header>

	<dl class="mt-12 grid grid-cols-2 gap-3 font-mono sm:grid-cols-5">
		{#each stats as s (s.label)}
			<div class="rounded-xl border border-white/10 p-3">
				<dt class="text-[10px] text-paper/50 uppercase">{s.label}</dt>
				<dd class="mt-1 text-paper">{s.value}</dd>
			</div>
		{/each}
	</dl>

	{#if r.languages.length > 0}
		<section class="mt-12" aria-labelledby="languages-heading">
			<h2 id="languages-heading" class="font-mono text-xs tracking-[0.2em] text-accent uppercase">
				Languages
			</h2>
			<div class="mt-4 flex h-2 overflow-hidden rounded-full bg-white/5">
				{#each r.languages as l (l.name)}
					<span style:width={`${l.share * 100}%`} style:background-color={languageColor(l.name)}
					></span>
				{/each}
			</div>
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-paper/60">
				{#each r.languages as l (l.name)}
					<li class="flex items-center gap-1.5">
						<span class="h-2 w-2 rounded-full" style:background-color={languageColor(l.name)}
						></span>
						{l.name}
						<span class="text-paper/40">{(l.share * 100).toFixed(1)}%</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section class="mt-16" aria-labelledby="readme-heading">
		<h2 id="readme-heading" class="font-display text-2xl font-semibold">About this project</h2>
		{#if r.readmeHtml}
			<div class="prose mt-6 max-w-none prose-invert prose-a:text-accent prose-img:inline">
				<!-- GitHub renders and sanitizes README HTML before we store it (see fetchReadmeHtml). -->
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				{@html r.readmeHtml}
			</div>
		{:else}
			<p class="mt-4 text-paper/60">
				This repository has no README yet — see it on
				<a href={r.htmlUrl} target="_blank" rel="noopener" class="text-accent hover:underline"
					>GitHub</a
				>.
			</p>
		{/if}
	</section>
</article>
