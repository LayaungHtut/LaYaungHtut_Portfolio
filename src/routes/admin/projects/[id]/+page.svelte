<script lang="ts">
	import { enhance } from '$app/forms';
	import TechnologySelector from '$lib/components/admin/TechnologySelector.svelte';
	import StatusBadge from '$lib/components/admin/StatusBadge.svelte';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
	const p = $derived(data.project);
	let selectedIds = $state<number[]>(data.project.technologies.map((t) => t.technologyId));

	// `form`'s shape varies per action (basics/caseStudy/images all return
	// differently-shaped fail() payloads); this local type covers the fields
	// each section's template actually reads, sidestepping SvelteKit's single
	// unioned ActionData type for pages with multiple form actions.
	type SectionForm = { success?: boolean; message?: string; errors?: Record<string, string[]> };
	const basicsError = $derived(form?.section === 'basics' ? (form as SectionForm) : null);
	const caseStudyError = $derived(form?.section === 'caseStudy' ? (form as SectionForm) : null);
	const imagesError = $derived(form?.section === 'images' ? (form as SectionForm) : null);
</script>

<svelte:head><title>{p.title} — Admin</title></svelte:head>

<div class="flex items-center justify-between">
	<div>
		<a href="/admin/projects" class="text-sm text-gray-500 hover:text-gray-900">← Projects</a>
		<h1 class="mt-1 text-xl font-semibold text-gray-900">{p.title}</h1>
	</div>
	<div class="flex items-center gap-3">
		<StatusBadge published={p.published} />
		<form method="POST" action="?/togglePublish" use:enhance>
			<button
				type="submit"
				class="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
			>
				{p.published ? 'Unpublish' : 'Publish'}
			</button>
		</form>
		<a
			href={`/work/${p.slug}`}
			target="_blank"
			rel="noopener"
			class="rounded-md border border-gray-300 px-3 py-1.5 text-sm text-gray-700"
		>
			Preview
		</a>
	</div>
</div>

<!-- BASIC INFORMATION -->
<section class="mt-8 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Basic information</h2>
	<form method="POST" action="?/updateBasics" use:enhance class="mt-4 space-y-4">
		{#if basicsError?.message}<p class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
				{basicsError.message}
			</p>{/if}
		{#if basicsError?.success}<p
				class="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
			>
				Saved.
			</p>{/if}

		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label for="title" class="block text-sm font-medium text-gray-700">Title</label>
				<input
					id="title"
					name="title"
					required
					value={p.title}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="slug" class="block text-sm font-medium text-gray-700">Slug</label>
				<input
					id="slug"
					name="slug"
					required
					value={p.slug}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
				{#if basicsError?.errors?.slug}<p class="mt-1 text-xs text-red-600">
						{basicsError.errors.slug[0]}
					</p>{/if}
			</div>
			<div>
				<label for="projectNumber" class="block text-sm font-medium text-gray-700"
					>Project number</label
				>
				<input
					id="projectNumber"
					name="projectNumber"
					value={p.projectNumber ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="category" class="block text-sm font-medium text-gray-700">Category</label>
				<input
					id="category"
					name="category"
					value={p.category ?? ''}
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
				>{p.shortDescription}</textarea
			>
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
				>{p.longDescription ?? ''}</textarea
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
					{#each ['planning', 'in-progress', 'completed', 'maintained'] as s (s)}
						<option value={s} selected={p.status === s}>{s}</option>
					{/each}
				</select>
			</div>
			<div>
				<label for="order" class="block text-sm font-medium text-gray-700">Order</label>
				<input
					id="order"
					name="order"
					type="number"
					value={p.order}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div class="flex items-end gap-4 pb-2">
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input
						type="checkbox"
						name="featured"
						checked={p.featured}
						class="rounded border-gray-300"
					/> Featured</label
				>
				<label class="flex items-center gap-2 text-sm text-gray-700"
					><input
						type="checkbox"
						name="published"
						checked={p.published}
						class="rounded border-gray-300"
					/> Published</label
				>
			</div>
		</div>

		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label for="githubUrl" class="block text-sm font-medium text-gray-700">GitHub URL</label>
				<input
					id="githubUrl"
					name="githubUrl"
					value={p.githubUrl ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="liveUrl" class="block text-sm font-medium text-gray-700">Live URL</label>
				<input
					id="liveUrl"
					name="liveUrl"
					value={p.liveUrl ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
		</div>

		<div>
			<label for="heroImage" class="block text-sm font-medium text-gray-700">Hero image URL</label>
			<input
				id="heroImage"
				name="heroImage"
				value={p.heroImage ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>

		<details class="rounded-md border border-gray-200 p-4">
			<summary class="cursor-pointer text-sm font-medium text-gray-700">SEO</summary>
			<div class="mt-4 space-y-4">
				<div>
					<label for="seoTitle" class="block text-sm font-medium text-gray-700">SEO title</label>
					<input
						id="seoTitle"
						name="seoTitle"
						value={p.seoTitle ?? ''}
						class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
					/>
				</div>
				<div>
					<label for="seoDescription" class="block text-sm font-medium text-gray-700"
						>SEO description</label
					>
					<textarea
						id="seoDescription"
						name="seoDescription"
						rows="2"
						class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
						>{p.seoDescription ?? ''}</textarea
					>
				</div>
				<div>
					<label for="ogImage" class="block text-sm font-medium text-gray-700"
						>Open Graph image URL</label
					>
					<input
						id="ogImage"
						name="ogImage"
						value={p.ogImage ?? ''}
						class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
					/>
				</div>
			</div>
		</details>

		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Save changes</button
		>
	</form>
</section>

<!-- CASE STUDY -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Case study</h2>
	<form method="POST" action="?/updateCaseStudy" use:enhance class="mt-4 space-y-4">
		{#if caseStudyError?.message}<p class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
				{caseStudyError.message}
			</p>{/if}
		{#if caseStudyError?.success}<p
				class="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
			>
				Saved.
			</p>{/if}

		{#each [['problem', 'Problem'], ['goal', 'Goal'], ['process', 'Process'], ['architecture', 'Architecture'], ['technicalDecisions', 'Technical decisions'], ['challenges', 'Challenges'], ['solutions', 'Solutions'], ['result', 'Result'], ['lessonsLearned', 'Lessons learned']] as [field, label] (field)}
			<div>
				<label for={field} class="block text-sm font-medium text-gray-700">{label}</label>
				<textarea
					id={field}
					name={field}
					rows="3"
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
					>{(p.caseStudy as unknown as Record<string, string | null> | undefined)?.[field] ??
						''}</textarea
				>
			</div>
		{/each}

		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Save case study</button
		>
	</form>
</section>

<!-- IMAGES -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Gallery images</h2>
	{#if imagesError?.message}<p class="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
			{imagesError.message}
		</p>{/if}

	{#if p.images.length > 0}
		<ul class="mt-4 space-y-2">
			{#each p.images as image (image.id)}
				<li
					class="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
				>
					<span class="truncate text-gray-700">{image.url}</span>
					<form method="POST" action="?/deleteImage" use:enhance>
						<input type="hidden" name="imageId" value={image.id} />
						<ConfirmSubmit confirmText="Remove this image?" label="Remove" />
					</form>
				</li>
			{/each}
		</ul>
	{/if}

	<form method="POST" action="?/addImage" use:enhance class="mt-4 grid gap-3 sm:grid-cols-4">
		<input
			name="url"
			placeholder="Image URL"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
		/>
		<input
			name="alt"
			placeholder="Alt text"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="order"
			type="number"
			placeholder="Order"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<button
			type="submit"
			class="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 sm:col-span-4"
		>
			Add image
		</button>
	</form>
</section>

<!-- DANGER ZONE -->
<section class="mt-6 max-w-3xl rounded-xl border border-red-200 bg-red-50 p-6">
	<h2 class="text-sm font-semibold text-red-800">Danger zone</h2>
	<form method="POST" action="?/delete" use:enhance class="mt-3">
		<ConfirmSubmit
			confirmText={`Delete "${p.title}"? This cannot be undone.`}
			label="Delete this project"
		/>
	</form>
</section>
