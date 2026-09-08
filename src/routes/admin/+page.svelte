<script lang="ts">
	let { data } = $props();
</script>

<svelte:head><title>Overview — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Overview</h1>

<div class="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
	<div class="rounded-xl border border-border bg-surface p-4">
		<p class="text-xs text-gray-500">Published projects</p>
		<p class="mt-1 text-2xl font-semibold">{data.stats.projectsPublished}</p>
	</div>
	<div class="rounded-xl border border-border bg-surface p-4">
		<p class="text-xs text-gray-500">Draft projects</p>
		<p class="mt-1 text-2xl font-semibold">{data.stats.projectsDraft}</p>
	</div>
	<div class="rounded-xl border border-border bg-surface p-4">
		<p class="text-xs text-gray-500">Experiments</p>
		<p class="mt-1 text-2xl font-semibold">{data.stats.experiments}</p>
	</div>
	<div class="rounded-xl border border-border bg-surface p-4">
		<p class="text-xs text-gray-500">Achievements</p>
		<p class="mt-1 text-2xl font-semibold">{data.stats.achievements}</p>
	</div>
	<div class="rounded-xl border border-border bg-surface p-4">
		<p class="text-xs text-gray-500">Technologies</p>
		<p class="mt-1 text-2xl font-semibold">{data.stats.technologies}</p>
	</div>
</div>

<div class="mt-8 flex flex-wrap gap-3">
	<a
		href="/admin/projects/new"
		class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">New project</a
	>
	<a
		href="/admin/lab"
		class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
		>New experiment</a
	>
	<a
		href="/admin/content"
		class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
		>Edit about</a
	>
	<a
		href="/admin/now"
		class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
		>Update now</a
	>
</div>

<div class="mt-10">
	<h2 class="text-sm font-semibold text-gray-900">Recent activity</h2>
	{#if data.recentActivity.length === 0}
		<p class="mt-2 text-sm text-gray-500">No activity yet.</p>
	{:else}
		<ul class="mt-3 divide-y divide-border rounded-xl border border-border bg-surface">
			{#each data.recentActivity as entry (entry.id)}
				<li class="flex items-center justify-between px-4 py-3 text-sm">
					<span class="text-gray-700">{entry.action}</span>
					<span class="text-gray-400"
						>{entry.userName ?? 'system'} · {new Date(entry.createdAt).toLocaleString()}</span
					>
				</li>
			{/each}
		</ul>
	{/if}
</div>
