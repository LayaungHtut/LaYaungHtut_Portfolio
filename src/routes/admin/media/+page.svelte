<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
	let copiedId = $state<number | null>(null);

	async function copyUrl(id: number, url: string) {
		try {
			await navigator.clipboard.writeText(url);
			copiedId = id;
			setTimeout(() => (copiedId = null), 1500);
		} catch {
			// Clipboard API unavailable — user can still select the text manually.
		}
	}
</script>

<svelte:head><title>Media Library — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Media Library</h1>
<p class="mt-1 text-sm text-gray-500">
	Upload an image, then copy its URL into a project's hero/gallery image fields.
</p>

{#if form?.message}<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
		{form.message}
	</p>{/if}

<form
	method="POST"
	action="?/upload"
	enctype="multipart/form-data"
	use:enhance
	class="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-surface p-6"
>
	<input
		type="file"
		name="file"
		accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
		required
		class="text-sm"
	/>
	<input
		name="alt"
		placeholder="Alt text"
		class="rounded-md border border-gray-300 px-3 py-2 text-sm"
	/>
	<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
		>Upload</button
	>
</form>

{#if data.items.length === 0}
	<p class="mt-8 text-sm text-gray-500">No media uploaded yet.</p>
{:else}
	<div class="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
		{#each data.items as item (item.id)}
			<div class="overflow-hidden rounded-xl border border-border bg-surface">
				<img src={item.url} alt={item.alt ?? ''} class="h-32 w-full object-cover" loading="lazy" />
				<div class="p-3">
					<p class="truncate text-xs text-gray-500">{item.filename}</p>
					<div class="mt-2 flex items-center justify-between">
						<button
							type="button"
							class="text-xs text-gray-600 hover:text-gray-900"
							onclick={() => copyUrl(item.id, item.url)}
						>
							{copiedId === item.id ? 'Copied!' : 'Copy URL'}
						</button>
						<form method="POST" action="?/delete" use:enhance>
							<input type="hidden" name="id" value={item.id} />
							<ConfirmSubmit confirmText="Delete this file?" label="Delete" />
						</form>
					</div>
				</div>
			</div>
		{/each}
	</div>
{/if}
