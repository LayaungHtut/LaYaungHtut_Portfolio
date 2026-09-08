<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>FAQs — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">FAQs</h1>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add FAQ</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-2">
		<input
			name="question"
			placeholder="Question"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
		/>
		<textarea
			name="answer"
			placeholder="Answer"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<input
			name="category"
			placeholder="Category"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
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
	{#each data.items as item (item.id)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">{item.question}</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-2">
				<input type="hidden" name="id" value={item.id} />
				<input
					name="question"
					value={item.question}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
				/>
				<textarea
					name="answer"
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
					>{item.answer}</textarea
				>
				<input
					name="category"
					value={item.category ?? ''}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="order"
					type="number"
					value={item.order}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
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
				<ConfirmSubmit confirmText="Delete this FAQ?" label="Delete" />
			</form>
		</details>
	{/each}
</div>
