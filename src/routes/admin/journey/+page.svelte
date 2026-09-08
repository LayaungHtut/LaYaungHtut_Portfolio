<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>Journey — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Journey — Achievements</h1>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add milestone</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-4">
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
		/>
		<input
			name="year"
			type="number"
			placeholder="Year"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="category"
			placeholder="Category"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<textarea
			name="description"
			placeholder="Description"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-4"></textarea>
		<textarea
			name="whyItMattered"
			placeholder="Why it mattered"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<textarea
			name="whatILearned"
			placeholder="What I learned"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" /> Published</label
		>
		<button
			type="submit"
			class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white sm:col-span-3"
			>Add</button
		>
	</form>
</div>

<div class="mt-6 space-y-3">
	{#each data.achievements as item (item.id)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">
				{item.year} — {item.title}
				{item.published ? '' : '(draft)'}
			</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-4">
				<input type="hidden" name="id" value={item.id} />
				<input
					name="title"
					value={item.title}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
				/>
				<input
					name="year"
					type="number"
					value={item.year}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="category"
					value={item.category ?? ''}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<textarea
					name="description"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-4"
					>{item.description ?? ''}</textarea
				>
				<textarea
					name="whyItMattered"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
					>{item.whyItMattered ?? ''}</textarea
				>
				<textarea
					name="whatILearned"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
					>{item.whatILearned ?? ''}</textarea
				>
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input type="checkbox" name="published" checked={item.published} /> Published</label
				>
				<button
					type="submit"
					class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">Save</button
				>
			</form>
			<form method="POST" action="?/delete" use:enhance class="mt-3">
				<input type="hidden" name="id" value={item.id} />
				<ConfirmSubmit confirmText={`Delete "${item.title}"?`} label="Delete" />
			</form>
		</details>
	{/each}
</div>
