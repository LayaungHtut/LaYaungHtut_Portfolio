<script lang="ts">
	import { enhance } from '$app/forms';
	import ContributionCalendar from '$lib/components/ContributionCalendar.svelte';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data, form } = $props();

	type Filter = 'all' | 'shown' | 'hidden';
	let filter = $state<Filter>('all');
	let hideForks = $state(true);
	let query = $state('');
	let syncing = $state(false);
	let editingId = $state<number | null>(null);

	const shownCount = $derived(data.repos.filter((r) => r.visible && !r.missing).length);

	const filtered = $derived(
		data.repos.filter((r) => {
			if (filter === 'shown' && !r.visible) return false;
			if (filter === 'hidden' && r.visible) return false;
			if (hideForks && r.isFork && !r.visible) return false;
			if (query && !r.name.toLowerCase().includes(query.toLowerCase())) return false;
			return true;
		})
	);

	const dateFmt = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
	const sync = $derived(form && 'sync' in form ? form.sync : null);
	const errorMessage = $derived(form && 'message' in form ? form.message : null);
</script>

<svelte:head><title>GitHub — Admin</title></svelte:head>

<div class="flex flex-wrap items-center justify-between gap-4">
	<div>
		<h1 class="text-xl font-semibold text-gray-900">GitHub</h1>
		<p class="mt-1 text-sm text-gray-500">
			<a
				href={`https://github.com/${data.username}`}
				target="_blank"
				rel="noopener"
				class="underline">@{data.username}</a
			>
			· {shownCount} of {data.repos.length} shown on /work
			{#if data.lastSyncedAt}· last synced {dateFmt.format(data.lastSyncedAt)}{/if}
		</p>
	</div>
	<form
		method="POST"
		action="?/sync"
		use:enhance={() => {
			syncing = true;
			return async ({ update }) => {
				await update();
				syncing = false;
			};
		}}
	>
		<button
			type="submit"
			disabled={syncing}
			class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
		>
			{syncing ? 'Syncing…' : 'Sync from GitHub'}
		</button>
	</form>
</div>

{#if !data.hasToken}
	<p class="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
		No <code>GITHUB_TOKEN</code> set. Repos and languages still sync, but commit counts and the
		contribution calendar need a token. Add a fine-grained token (no permissions needed) to
		<code>.env</code>.
	</p>
{/if}

{#if errorMessage}
	<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
{/if}

{#if sync}
	<div class="mt-4 rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
		Synced {sync.total} repos — {sync.added} new{sync.missing
			? `, ${sync.missing} no longer on GitHub`
			: ''}. New repos start hidden.
		{#if sync.warnings.length}
			<ul class="mt-1 list-disc pl-5 text-amber-800">
				{#each sync.warnings as w (w)}<li>{w}</li>{/each}
			</ul>
		{/if}
	</div>
{/if}

{#if data.contributions}
	{@const c = data.contributions}
	<section class="mt-6 rounded-xl border border-border bg-surface p-5">
		<div class="flex flex-wrap gap-6 text-sm">
			<div>
				<p class="text-xs text-gray-500">Contributions (last year)</p>
				<p class="text-2xl font-semibold">{c.totalContributions}</p>
			</div>
			<div>
				<p class="text-xs text-gray-500">Commits</p>
				<p class="text-2xl font-semibold">{c.commits}</p>
			</div>
			<div>
				<p class="text-xs text-gray-500">Pull requests</p>
				<p class="text-2xl font-semibold">{c.pullRequests}</p>
			</div>
			<div>
				<p class="text-xs text-gray-500">Issues</p>
				<p class="text-2xl font-semibold">{c.issues}</p>
			</div>
			<div>
				<p class="text-xs text-gray-500">Private</p>
				<p class="text-2xl font-semibold">{c.restricted}</p>
			</div>
		</div>
		<div class="mt-4"><ContributionCalendar calendar={c.calendar} theme="light" /></div>
	</section>
{/if}

{#if data.repos.length === 0}
	<p class="mt-8 text-sm text-gray-500">
		No repositories yet. Click <strong>Sync from GitHub</strong> to import them. Nothing appears on the
		site until you choose to show it.
	</p>
{:else}
	<div class="mt-6 flex flex-wrap items-center gap-3">
		<div class="flex rounded-md border border-gray-300 bg-surface text-sm">
			{#each ['all', 'shown', 'hidden'] as const as f (f)}
				<button
					type="button"
					onclick={() => (filter = f)}
					class={`px-3 py-1.5 capitalize ${filter === f ? 'bg-gray-900 text-white' : 'text-gray-600'}`}
					aria-pressed={filter === f}>{f}</button
				>
			{/each}
		</div>
		<input
			type="search"
			bind:value={query}
			placeholder="Search repos"
			aria-label="Search repos"
			class="rounded-md border border-gray-300 px-3 py-1.5 text-sm"
		/>
		<label class="flex items-center gap-2 text-sm text-gray-600">
			<input type="checkbox" bind:checked={hideForks} class="rounded" /> Hide forks
		</label>
		<div class="ml-auto flex gap-3">
			<form method="POST" action="?/showAll" use:enhance>
				<ConfirmSubmit
					confirmText="Show every repository on /work?"
					label="Show all"
					variant="default"
				/>
			</form>
			<form method="POST" action="?/hideAll" use:enhance>
				<ConfirmSubmit confirmText="Hide every repository from /work?" label="Hide all" />
			</form>
		</div>
	</div>

	<div class="mt-4 overflow-x-auto rounded-xl border border-border bg-surface">
		<table class="w-full text-left text-sm">
			<thead class="border-b border-border text-xs text-gray-400 uppercase">
				<tr>
					<th class="px-4 py-3">Show</th>
					<th class="px-4 py-3">Repository</th>
					<th class="px-4 py-3">Language</th>
					<th class="px-4 py-3">Commits (1y)</th>
					<th class="px-4 py-3">★</th>
					<th class="px-4 py-3">Last push</th>
					<th class="px-4 py-3">Featured</th>
					<th class="px-4 py-3">Order</th>
					<th class="px-4 py-3"></th>
				</tr>
			</thead>
			<tbody class="divide-y divide-border">
				{#each filtered as repo (repo.id)}
					<tr class={repo.missing ? 'opacity-50' : ''}>
						<td class="px-4 py-3">
							<form method="POST" action="?/toggleVisible" use:enhance>
								<input type="hidden" name="id" value={repo.id} />
								<button
									type="submit"
									role="switch"
									aria-checked={repo.visible}
									aria-label={`Show ${repo.name} on portfolio`}
									disabled={repo.missing}
									class={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
										repo.visible ? 'bg-emerald-500' : 'bg-gray-300'
									}`}
								>
									<span
										class={`inline-block h-4 w-4 rounded-full bg-white shadow transition ${
											repo.visible ? 'translate-x-4' : 'translate-x-0.5'
										}`}
									></span>
								</button>
							</form>
						</td>
						<td class="max-w-md px-4 py-3">
							<a
								href={repo.htmlUrl}
								target="_blank"
								rel="noopener"
								class="font-medium text-gray-900 hover:underline">{repo.name}</a
							>
							{#if repo.isFork}<span class="ml-1 text-xs text-gray-400">fork</span>{/if}
							{#if repo.isArchived}<span class="ml-1 text-xs text-gray-400">archived</span>{/if}
							{#if repo.missing}<span class="ml-1 text-xs text-red-500">gone from GitHub</span>{/if}
							<p class="truncate text-xs text-gray-500">
								{repo.customDescription || repo.description || 'No description'}
							</p>
						</td>
						<td class="px-4 py-3 text-gray-600">{repo.language ?? '—'}</td>
						<td class="px-4 py-3 text-gray-600">{repo.commitCount}</td>
						<td class="px-4 py-3 text-gray-600">{repo.stars}</td>
						<td class="px-4 py-3 whitespace-nowrap text-gray-600">
							{repo.pushedAt ? dateFmt.format(repo.pushedAt) : '—'}
						</td>
						<td class="px-4 py-3">
							<form method="POST" action="?/toggleFeatured" use:enhance>
								<input type="hidden" name="id" value={repo.id} />
								<button
									type="submit"
									class="text-gray-600 hover:text-gray-900"
									aria-label={`${repo.featured ? 'Unfeature' : 'Feature'} ${repo.name}`}
									>{repo.featured ? '★' : '☆'}</button
								>
							</form>
						</td>
						<td class="px-4 py-3 text-gray-600">{repo.order}</td>
						<td class="px-4 py-3">
							<button
								type="button"
								class="text-sm text-gray-600 hover:text-gray-900"
								onclick={() => (editingId = editingId === repo.id ? null : repo.id)}
								>{editingId === repo.id ? 'Close' : 'Edit'}</button
							>
						</td>
					</tr>
					{#if editingId === repo.id}
						<tr class="bg-surface-dim">
							<td colspan="9" class="px-4 py-4">
								<form
									method="POST"
									action="?/saveDetails"
									use:enhance={() =>
										async ({ result, update }) => {
											await update({ reset: false });
											if (result.type === 'success') editingId = null;
										}}
									class="flex flex-wrap items-end gap-4"
								>
									<input type="hidden" name="id" value={repo.id} />
									<div class="min-w-72 flex-1">
										<label for={`desc-${repo.id}`} class="block text-xs font-medium text-gray-700"
											>Portfolio description (overrides GitHub's)</label
										>
										<textarea
											id={`desc-${repo.id}`}
											name="customDescription"
											rows="2"
											placeholder={repo.description ?? ''}
											class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
											>{repo.customDescription ?? ''}</textarea
										>
									</div>
									<div>
										<label for={`order-${repo.id}`} class="block text-xs font-medium text-gray-700"
											>Order</label
										>
										<input
											id={`order-${repo.id}`}
											name="order"
											type="number"
											value={repo.order}
											class="mt-1 w-24 rounded-md border border-gray-300 px-3 py-2 text-sm"
										/>
									</div>
									<button
										type="submit"
										class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white"
										>Save</button
									>
								</form>
							</td>
						</tr>
					{/if}
				{/each}
			</tbody>
		</table>
	</div>
{/if}
