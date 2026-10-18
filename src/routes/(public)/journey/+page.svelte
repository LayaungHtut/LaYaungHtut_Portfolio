<script lang="ts">
	let { data } = $props();

	const youthHero = $derived(data.youth.find((y) => y.section === 'hero'));
	const youthFocusAreas = $derived(data.youth.filter((y) => y.section === 'focus-area'));
</script>

<svelte:head>
	<title>Journey — La Yaung Htut</title>
	<meta name="description" content="Milestones, leadership, and the story behind YOUTHs." />
</svelte:head>

<section class="mx-auto max-w-4xl px-6 py-20">
	<h1 class="font-display text-4xl font-semibold">Journey</h1>

	{#if data.achievements.length === 0}
		<p class="mt-12 text-paper/60">No milestones published yet.</p>
	{:else}
		<ol class="mt-12 space-y-10 border-l border-white/10 pl-8">
			{#each data.achievements as item (item.id)}
				<li class="relative">
					<span class="absolute top-1 -left-[2.35rem] h-3 w-3 rounded-full bg-accent"></span>
					<p class="font-mono text-xs text-paper/40">{item.year}</p>
					<h2 class="mt-1 font-display text-xl font-semibold">{item.title}</h2>
					{#if item.description}<p class="mt-2 text-paper/70">{item.description}</p>{/if}
					{#if item.whyItMattered}
						<p class="mt-2 text-sm text-paper/50">
							<span class="text-paper/70">Why it mattered:</span>
							{item.whyItMattered}
						</p>
					{/if}
					{#if item.whatILearned}
						<p class="mt-1 text-sm text-paper/50">
							<span class="text-paper/70">What I learned:</span>
							{item.whatILearned}
						</p>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
</section>

<!-- LEADERSHIP -->
{#if data.leadership.length > 0}
	<section
		class="border-y border-white/10 bg-ink-soft/40 px-6 py-20"
		aria-labelledby="leadership-heading"
	>
		<div class="mx-auto max-w-4xl">
			<h2 id="leadership-heading" class="font-display text-2xl font-semibold">
				Technology is only part of the story.
			</h2>
			<p class="mt-2 font-mono text-sm text-accent">Build skills. Build people. Build things.</p>
			<div class="mt-8 space-y-6">
				{#each data.leadership as exp (exp.id)}
					<div>
						<h3 class="font-display text-lg font-semibold">{exp.title}</h3>
						{#if exp.organization}<p class="text-sm text-paper/50">{exp.organization}</p>{/if}
						{#if exp.startDate}
							<p class="font-mono text-xs text-paper/40">
								{exp.startDate} – {exp.endDate ?? 'Present'}
							</p>
						{/if}
						{#if exp.description}<p class="mt-2 text-paper/70">{exp.description}</p>{/if}
					</div>
				{/each}
			</div>
		</div>
	</section>
{/if}

<!-- YOUTHS -->
{#if youthHero}
	<section id="youths" class="mx-auto max-w-4xl px-6 py-20" aria-labelledby="youths-heading">
		<h2 id="youths-heading" class="font-display text-2xl font-semibold">{youthHero.title}</h2>
		{#if youthHero.content}<p class="mt-4 text-paper/70">{youthHero.content}</p>{/if}

		{#if youthFocusAreas.length > 0}
			<div class="mt-8 grid gap-6 sm:grid-cols-3">
				{#each youthFocusAreas as area (area.id)}
					<div>
						<h3 class="font-display text-base font-semibold text-accent">{area.title}</h3>
						{#if area.content}<p class="mt-2 text-sm text-paper/70">{area.content}</p>{/if}
					</div>
				{/each}
			</div>
		{/if}
	</section>
{/if}
