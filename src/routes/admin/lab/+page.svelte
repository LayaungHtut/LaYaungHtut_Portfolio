<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';
	import TechnologySelector from '$lib/components/admin/TechnologySelector.svelte';

	let { data, form } = $props();
	let newSelectedIds = $state<number[]>([]);
	const statuses = ['exploring', 'active', 'completed', 'archived'];
</script>

<svelte:head><title>Lab — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">The Lab — Experiments</h1>
{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<div class="mt-6 rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Add experiment</h2>
	<form method="POST" action="?/create" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="slug"
			placeholder="slug"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<select name="status" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
			{#each statuses as s (s)}<option value={s}>{s}</option>{/each}
		</select>
		<input
			name="category"
			placeholder="Category"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="repositoryUrl"
			placeholder="Repository URL"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="demoUrl"
			placeholder="Demo URL"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<textarea
			name="description"
			placeholder="Description"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"></textarea>
		<div class="sm:col-span-3">
			<TechnologySelector technologies={data.technologies} bind:selectedIds={newSelectedIds} />
		</div>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" /> Published</label
		>
		<button
			type="submit"
			class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white sm:col-span-2"
			>Add</button
		>
	</form>
</div>

<div class="mt-6 space-y-3">
	{#each data.experiments as exp (exp.id)}
		{@const selectedIds = exp.technologies.map((t) => t.technologyId)}
		<details class="rounded-xl border border-border bg-surface p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-900">
				{exp.title}
				<span class="text-xs text-gray-400">({exp.status}){exp.published ? '' : ' · draft'}</span>
			</summary>
			<form method="POST" action="?/update" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
				<input type="hidden" name="id" value={exp.id} />
				<input
					name="title"
					value={exp.title}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="slug"
					value={exp.slug}
					required
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<select name="status" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
					{#each statuses as s (s)}<option value={s} selected={exp.status === s}>{s}</option>{/each}
				</select>
				<input
					name="category"
					value={exp.category ?? ''}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="repositoryUrl"
					value={exp.repositoryUrl ?? ''}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<input
					name="demoUrl"
					value={exp.demoUrl ?? ''}
					class="rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				<textarea
					name="description"
					class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"
					>{exp.description ?? ''}</textarea
				>
				<div class="sm:col-span-3">
					<TechnologySelector technologies={data.technologies} selectedIds={[...selectedIds]} />
				</div>
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input type="checkbox" name="published" checked={exp.published} /> Published</label
				>
				<button
					type="submit"
					class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">Save</button
				>
			</form>
			<form method="POST" action="?/delete" use:enhance class="mt-3">
				<input type="hidden" name="id" value={exp.id} />
				<ConfirmSubmit confirmText={`Delete "${exp.title}"?`} label="Delete" />
			</form>
		</details>
	{/each}
</div>
