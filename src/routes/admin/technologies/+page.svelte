<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
	const categories = ['frontend', 'backend', 'database', 'ai-automation', 'other'];
</script>

<svelte:head><title>Skills — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Technologies</h1>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add technology</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-5">
		<input
			name="name"
			placeholder="Name"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="slug"
			placeholder="slug"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<select name="category" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
			{#each categories as c (c)}<option value={c}>{c}</option>{/each}
		</select>
		<input
			name="order"
			type="number"
			placeholder="Order"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="featured" /> Featured</label
		>
		<button
			type="submit"
			class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white sm:col-span-5"
			>Add</button
		>
	</form>
</div>

<div class="mt-6 space-y-3">
	{#each data.technologies as tech (tech.id)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">
				{tech.name}
				<span class="text-xs text-gray-400">({tech.category}){tech.featured ? ' ★' : ''}</span>
			</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-5">
				<input type="hidden" name="id" value={tech.id} />
				<input
					name="name"
					value={tech.name}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="slug"
					value={tech.slug}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<select name="category" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
					{#each categories as c (c)}<option value={c} selected={tech.category === c}>{c}</option
						>{/each}
				</select>
				<input
					name="order"
					type="number"
					value={tech.order}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input type="checkbox" name="featured" checked={tech.featured} /> Featured</label
				>
				<input
					name="description"
					value={tech.description ?? ''}
					placeholder="Description"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-4"
				/>
				<button
					type="submit"
					class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">Save</button
				>
			</form>
			<form method="POST" action="?/delete" use:enhance class="mt-3">
				<input type="hidden" name="id" value={tech.id} />
				<ConfirmSubmit confirmText={`Delete "${tech.name}"?`} label="Delete" />
			</form>
		</details>
	{/each}
</div>
