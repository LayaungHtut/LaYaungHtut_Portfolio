<script lang="ts">
	import { enhance } from '$app/forms';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();
</script>

<svelte:head><title>Content — Admin</title></svelte:head>

<h1 class="text-xl font-semibold text-gray-900">About / Content</h1>

<!-- PROFILE -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Profile</h2>
	{#if form?.section === 'profile' && form.success}<p class="mt-2 text-sm text-emerald-700">
			Saved.
		</p>{/if}
	<form method="POST" action="?/saveProfile" use:enhance class="mt-4 space-y-4">
		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label for="name" class="block text-sm font-medium text-gray-700">Name</label>
				<input
					id="name"
					name="name"
					value={data.profile?.name ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="status" class="block text-sm font-medium text-gray-700">Status</label>
				<input
					id="status"
					name="status"
					value={data.profile?.status ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
		</div>
		<div>
			<label for="headline" class="block text-sm font-medium text-gray-700">Headline</label>
			<input
				id="headline"
				name="headline"
				value={data.profile?.headline ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label for="shortBio" class="block text-sm font-medium text-gray-700">Short bio</label>
			<textarea
				id="shortBio"
				name="shortBio"
				rows="2"
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				>{data.profile?.shortBio ?? ''}</textarea
			>
		</div>
		<div>
			<label for="longBio" class="block text-sm font-medium text-gray-700">Long bio</label>
			<textarea
				id="longBio"
				name="longBio"
				rows="5"
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				>{data.profile?.longBio ?? ''}</textarea
			>
		</div>
		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label for="location" class="block text-sm font-medium text-gray-700">Location</label>
				<input
					id="location"
					name="location"
					value={data.profile?.location ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="availability" class="block text-sm font-medium text-gray-700"
					>Availability</label
				>
				<input
					id="availability"
					name="availability"
					value={data.profile?.availability ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
		</div>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Save profile</button
		>
	</form>
</section>

<!-- HERO -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Hero</h2>
	{#if form?.section === 'hero' && form.success}<p class="mt-2 text-sm text-emerald-700">
			Saved.
		</p>{/if}
	<form method="POST" action="?/saveHero" use:enhance class="mt-4 space-y-4">
		<div>
			<label for="eyebrow" class="block text-sm font-medium text-gray-700">Eyebrow</label>
			<input
				id="eyebrow"
				name="eyebrow"
				value={data.hero?.eyebrow ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label for="hHeadline" class="block text-sm font-medium text-gray-700">Headline</label>
			<input
				id="hHeadline"
				name="headline"
				value={data.hero?.headline ?? ''}
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label for="hDescription" class="block text-sm font-medium text-gray-700">Description</label>
			<textarea
				id="hDescription"
				name="description"
				rows="3"
				class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				>{data.hero?.description ?? ''}</textarea
			>
		</div>
		<div class="grid gap-4 sm:grid-cols-2">
			<div>
				<label for="primaryCtaText" class="block text-sm font-medium text-gray-700"
					>Primary CTA text</label
				>
				<input
					id="primaryCtaText"
					name="primaryCtaText"
					value={data.hero?.primaryCtaText ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="primaryCtaUrl" class="block text-sm font-medium text-gray-700"
					>Primary CTA URL</label
				>
				<input
					id="primaryCtaUrl"
					name="primaryCtaUrl"
					value={data.hero?.primaryCtaUrl ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="secondaryCtaText" class="block text-sm font-medium text-gray-700"
					>Secondary CTA text</label
				>
				<input
					id="secondaryCtaText"
					name="secondaryCtaText"
					value={data.hero?.secondaryCtaText ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
			<div>
				<label for="secondaryCtaUrl" class="block text-sm font-medium text-gray-700"
					>Secondary CTA URL</label
				>
				<input
					id="secondaryCtaUrl"
					name="secondaryCtaUrl"
					value={data.hero?.secondaryCtaUrl ?? ''}
					class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
				/>
			</div>
		</div>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Save hero</button
		>
	</form>
</section>

<!-- VALUES -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Values</h2>
	<ul class="mt-4 space-y-2">
		{#each data.values as v (v.id)}
			<li
				class="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
			>
				<span>{v.title}</span>
				<form method="POST" action="?/deleteValue" use:enhance>
					<input type="hidden" name="id" value={v.id} /><ConfirmSubmit
						confirmText="Delete this value?"
						label="Delete"
					/>
				</form>
			</li>
		{/each}
	</ul>
	<form method="POST" action="?/addValue" use:enhance class="mt-4 grid gap-3 sm:grid-cols-3">
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="description"
			placeholder="Description"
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
			>Add value</button
		>
	</form>
</section>

<!-- LEADERSHIP -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Leadership experiences</h2>
	<ul class="mt-4 space-y-2">
		{#each data.leadership as l (l.id)}
			<li
				class="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
			>
				<span>{l.title} — {l.organization}</span>
				<form method="POST" action="?/deleteLeadership" use:enhance>
					<input type="hidden" name="id" value={l.id} /><ConfirmSubmit
						confirmText="Delete this experience?"
						label="Delete"
					/>
				</form>
			</li>
		{/each}
	</ul>
	<form method="POST" action="?/addLeadership" use:enhance class="mt-4 grid gap-3 sm:grid-cols-2">
		<input
			name="title"
			placeholder="Title"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="organization"
			placeholder="Organization"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<textarea
			name="description"
			placeholder="Description"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<textarea
			name="lessonsLearned"
			placeholder="Lessons learned"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" checked /> Published</label
		>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Add</button
		>
	</form>
</section>

<!-- YOUTHS -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">YOUTHs content</h2>
	<ul class="mt-4 space-y-2">
		{#each data.youth as y (y.id)}
			<li
				class="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
			>
				<span>[{y.section}] {y.title}</span>
				<form method="POST" action="?/deleteYouth" use:enhance>
					<input type="hidden" name="id" value={y.id} /><ConfirmSubmit
						confirmText="Delete this block?"
						label="Delete"
					/>
				</form>
			</li>
		{/each}
	</ul>
	<form method="POST" action="?/addYouth" use:enhance class="mt-4 grid gap-3 sm:grid-cols-2">
		<select name="section" class="rounded-md border border-gray-300 px-3 py-2 text-sm">
			<option value="hero">hero</option>
			<option value="mission">mission</option>
			<option value="focus-area">focus-area</option>
		</select>
		<input
			name="title"
			placeholder="Title"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<textarea
			name="content"
			placeholder="Content"
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"></textarea>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" checked /> Published</label
		>
		<button type="submit" class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
			>Add</button
		>
	</form>
</section>

<!-- SOCIAL LINKS -->
<section class="mt-6 max-w-3xl rounded-xl border border-border bg-surface p-6">
	<h2 class="text-sm font-semibold text-gray-900">Social links</h2>
	<ul class="mt-4 space-y-2">
		{#each data.social as s (s.id)}
			<li
				class="flex items-center justify-between rounded-md border border-gray-200 px-3 py-2 text-sm"
			>
				<span>{s.label} — {s.url} {s.published ? '' : '(hidden)'}</span>
				<form method="POST" action="?/deleteSocial" use:enhance>
					<input type="hidden" name="id" value={s.id} /><ConfirmSubmit
						confirmText="Delete this link?"
						label="Delete"
					/>
				</form>
			</li>
		{/each}
	</ul>
	<form method="POST" action="?/addSocial" use:enhance class="mt-4 grid gap-3 sm:grid-cols-4">
		<input
			name="platform"
			placeholder="platform (e.g. github)"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="label"
			placeholder="Label"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm"
		/>
		<input
			name="url"
			placeholder="URL"
			required
			class="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-2"
		/>
		<label class="flex items-center gap-2 text-sm text-gray-700"
			><input type="checkbox" name="published" /> Published</label
		>
		<button
			type="submit"
			class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white sm:col-span-3"
			>Add link</button
		>
	</form>
</section>
