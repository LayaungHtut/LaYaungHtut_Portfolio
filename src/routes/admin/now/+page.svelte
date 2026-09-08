<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
	const categories = ['learning', 'building', 'exploring', 'involved', 'thinking', 'next'];
</script>

<svelte:head><title>Now — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Now page</h1>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add entry</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
		<select name="category" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
			{#each categories as c (c)}<option value={c}>{c}</option>{/each}
		</select>
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
		/>
		<textarea
			name="content"
			placeholder="Content"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"></textarea>
		<input
			name="order"
			type="number"
			placeholder="Order"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" checked /> Published</label
		>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Add</button
		>
	</form>
</div>

<div class="mt-6 space-y-3">
	{#each data.entries as entry (entry.id)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">
				[{entry.category}] {entry.title}
				{entry.published ? '' : '(draft)'}
			</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
				<input type="hidden" name="id" value={entry.id} />
				<select name="category" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
					{#each categories as c (c)}<option value={c} selected={entry.category === c}>{c}</option
						>{/each}
				</select>
				<input
					name="title"
					value={entry.title}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
				/>
				<textarea
					name="content"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"
					>{entry.content ?? ''}</textarea
				>
				<input
					name="order"
					type="number"
					value={entry.order}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input type="checkbox" name="published" checked={entry.published} /> Published</label
				>
				<button
					type="submit"
					class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">Save</button
				>
			</form>
			<form method="POST" action="?/delete" use:enhance class="mt-3">
				<input type="hidden" name="id" value={entry.id} />
				<ConfirmSubmit confirmText={`Delete "${entry.title}"?`} label="Delete" />
			</form>
		</details>
	{/each}
</div>
