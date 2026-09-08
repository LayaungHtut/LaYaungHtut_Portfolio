<script lang="ts">
	import { enhance } from '$app/forms';
	let { data, form } = $props();
</script>

<svelte:head><title>Settings — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">Site settings</h1>
{#if form?.success}<p class="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
		Saved.
	</p>{/if}

<form
	method="POST"
	action="?/save"
	use:enhance
	class="mt-6 max-w-2xl space-y-4 rounded-xl border border-border bg-surface p-6"
>
	<div>
		<label for="site_title" class="block text-sm font-medium text-gray-700"
			>Default site title</label
		>
		<input
			id="site_title"
			name="site_title"
			value={data.settings.site_title}
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
	</div>
	<div>
		<label for="site_description" class="block text-sm font-medium text-gray-700"
			>Default site description</label
		>
		<textarea
			id="site_description"
			name="site_description"
			rows="3"
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			>{data.settings.site_description}</textarea
		>
	</div>
	<div>
		<label for="default_og_image" class="block text-sm font-medium text-gray-700"
			>Default Open Graph image URL</label
		>
		<input
			id="default_og_image"
			name="default_og_image"
			value={data.settings.default_og_image}
			class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
	</div>
	<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
		>Save settings</button
	>
</form>

<p class="mt-6 max-w-2xl text-xs text-gray-400">
	Profile, hero, and social links are managed on the <a href="/admin/content" class="underline"
		>Content</a
	> page.
</p>
