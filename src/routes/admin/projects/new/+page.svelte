<script lang="ts">
	import TechnologySelector from '$lib/components/admin/TechnologySelector.svelte';

	let { data, form } = $props();
	let selectedIds = $state<number[]>([]);
</script>

<svelte:head><title>New project — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">New project</h1>

<form method="POST" class="mt-6 max-w-3xl space-y-6">
	{#if form?.message}
		<p class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{form.message}</p>
	{/if}

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="title" class="block text-sm font-medium text-gray-700">Title</label>
			<input
				id="title"
				name="title"
				required
				value={form?.values?.title ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
			{#if form?.errors?.title}<p class="mt-1 text-xs text-red-600">{form.errors.title[0]}</p>{/if}
		</div>
		<div>
			<label for="slug" class="block text-sm font-medium text-gray-700">Slug</label>
			<input
				id="slug"
				name="slug"
				required
				value={form?.values?.slug ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
			{#if form?.errors?.slug}<p class="mt-1 text-xs text-red-600">{form.errors.slug[0]}</p>{/if}
		</div>
		<div>
			<label for="projectNumber" class="block text-sm font-medium text-gray-700"
				>Project number</label
			>
			<input
				id="projectNumber"
				name="projectNumber"
				value={form?.values?.projectNumber ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label for="category" class="block text-sm font-medium text-gray-700">Category</label>
			<input
				id="category"
				name="category"
				value={form?.values?.category ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
	</div>

	<div>
		<label for="shortDescription" class="block text-sm font-medium text-gray-700"
			>Short description</label
		>
		<textarea
			id="shortDescription"
			name="shortDescription"
			rows="2"
			required
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			>{form?.values?.shortDescription ?? ''}</textarea
		>
		{#if form?.errors?.shortDescription}<p class="mt-1 text-xs text-red-600">
				{form.errors.shortDescription[0]}
			</p>{/if}
	</div>

	<div>
		<label for="longDescription" class="block text-sm font-medium text-gray-700"
			>Long description</label
		>
		<textarea
			id="longDescription"
			name="longDescription"
			rows="4"
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			>{form?.values?.longDescription ?? ''}</textarea
		>
	</div>

	<div>
		<span class="block text-sm font-medium text-gray-700">Technologies</span>
		<div class="mt-2">
			<TechnologySelector technologies={data.technologies} bind:selectedIds />
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-3">
		<div>
			<label for="status" class="block text-sm font-medium text-gray-700">Status</label>
			<select
				id="status"
				name="status"
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			>
				<option value="planning">Planning</option>
				<option value="in-progress">In progress</option>
				<option value="completed" selected>Completed</option>
				<option value="maintained">Maintained</option>
			</select>
		</div>
		<div>
			<label for="order" class="block text-sm font-medium text-gray-700">Order</label>
			<input
				id="order"
				name="order"
				type="number"
				value="0"
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div class="flex items-end gap-4 pb-2">
			<label class="flex items-center gap-2 text-sm text-gray-700"
				><input type="checkbox" name="featured" class="rounded border-gray-300" /> Featured</label
			>
			<label class="flex items-center gap-2 text-sm text-gray-700"
				><input type="checkbox" name="published" class="rounded border-gray-300" /> Published</label
			>
		</div>
	</div>

	<div class="grid gap-4 sm:grid-cols-2">
		<div>
			<label for="githubUrl" class="block text-sm font-medium text-gray-700">GitHub URL</label>
			<input
				id="githubUrl"
				name="githubUrl"
				value={form?.values?.githubUrl ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label for="liveUrl" class="block text-sm font-medium text-gray-700">Live URL</label>
			<input
				id="liveUrl"
				name="liveUrl"
				value={form?.values?.liveUrl ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
	</div>

	<div>
		<label for="heroImage" class="block text-sm font-medium text-gray-700">Hero image URL</label>
		<input
			id="heroImage"
			name="heroImage"
			value={form?.values?.heroImage ?? ''}
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			placeholder="Upload via Media Library, then paste the URL here"
		/>
	</div>

	<div class="flex gap-3">
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Create project</button
		>
		<a
			href="/admin/projects"
			class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
			>Cancel</a
		>
	</div>
	<p class="text-xs text-gray-400">
		Case study fields, images, and SEO can be added after creating the project.
	</p>
</form>
