<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>AI Knowledge — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">AI Knowledge</h1>
<p class="mt-1 text-sm text-gray-500">
	"Ask La Yaung" only answers from published entries here and in FAQs.
</p>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add entry</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="category"
			placeholder="Category"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="priority"
			type="number"
			placeholder="Priority"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<textarea
			name="content"
			placeholder="Content"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"></textarea>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" checked /> Published</label
		>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Add</button
		>
	</form>
</div>

<div class="mt-6 space-y-3">
	{#each data.items as item (item.id)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">
				[{item.category}] {item.title}
				{item.published ? '' : '(draft)'}
			</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
				<input type="hidden" name="id" value={item.id} />
				<input
					name="title"
					value={item.title}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="category"
					value={item.category}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="priority"
					type="number"
					value={item.priority}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<textarea
					name="content"
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"
					>{item.content}</textarea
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
