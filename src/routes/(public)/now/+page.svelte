<script lang="ts">
	let { data } = $props();

	const formattedDate = $derived(
		data.updatedAt
			? new Intl.DateTimeFormat('en-US', { dateStyle: 'long' }).format(new Date(data.updatedAt))
			: null
	);
</script>

<svelte:head>
	<title>Now — La Yaung Htut</title>
	<meta
		name="description"
		content="What La Yaung is currently learning, building, and exploring."
	/>
</svelte:head>

<section class="mx-auto max-w-3xl px-6 py-20">
	<h1 class="font-display text-4xl font-semibold">Now</h1>
	{#if formattedDate}
		<p class="mt-2 font-mono text-xs tracking-wide text-paper/40 uppercase">
			Last updated {formattedDate}
		</p>
	{/if}

	<div class="mt-12 space-y-12">
		{#each data.grouped as group (group.category)}
			{#if group.entries.length > 0}
				<div>
					<h2 class="font-mono text-xs tracking-[0.2em] text-accent uppercase">{group.label}</h2>
					<ul class="mt-4 space-y-4">
						{#each group.entries as entry (entry.id)}
							<li>
								<p class="font-display font-semibold">{entry.title}</p>
								{#if entry.content}<p class="mt-1 text-sm text-paper/70">{entry.content}</p>{/if}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{/each}
	</div>
</section>
