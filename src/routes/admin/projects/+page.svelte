<script lang="ts">
	import { enhance } from '$app/forms';
	import StatusBadge from '$lib/components/admin/StatusBadge.svelte';
	import ConfirmSubmit from '$lib/components/admin/ConfirmSubmit.svelte';

	let { data } = $props();
</script>

<svelte:head><title>Projects — Admin</title></svelte:head>

<div class="flex items-center justify-between">
	<h1 class="text-xl font-semibold text-gray-900">Projects</h1>
	<a
		href="/admin/projects/new"
		class="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white">New project</a
	>
</div>

{#if data.projects.length === 0}
	<p class="mt-8 text-sm text-gray-500">No projects yet. Create your first one.</p>
{:else}
	<div class="mt-6 overflow-x-auto rounded-xl border border-border bg-surface">
		<table class="w-full text-left text-sm">
			<thead class="border-b border-border text-xs text-gray-400 uppercase">
				<tr>
					<th class="px-4 py-3">Title</th>
					<th class="px-4 py-3">Status</th>
					<th class="px-4 py-3">Featured</th>
					<th class="px-4 py-3">Order</th>
					<th class="px-4 py-3">Actions</th>
				</tr>
			</thead>
			<tbody class="divide-y divide-border">
				{#each data.projects as project (project.id)}
					<tr>
						<td class="px-4 py-3">
							<a
								href={`/admin/projects/${project.id}`}
								class="font-medium text-gray-900 hover:underline"
							>
								{project.title}
							</a>
							<p class="text-xs text-gray-400">/{project.slug}</p>
						</td>
						<td class="px-4 py-3"><StatusBadge published={project.published} /></td>
						<td class="px-4 py-3">{project.featured ? '★' : '—'}</td>
						<td class="px-4 py-3">{project.order}</td>
						<td class="px-4 py-3">
							<div class="flex flex-wrap items-center gap-3">
								<form method="POST" action="?/togglePublish" use:enhance>
									<input type="hidden" name="id" value={project.id} />
									<button type="submit" class="text-sm text-gray-600 hover:text-gray-900">
										{project.published ? 'Unpublish' : 'Publish'}
									</button>
								</form>
								<form method="POST" action="?/toggleFeature" use:enhance>
									<input type="hidden" name="id" value={project.id} />
									<button type="submit" class="text-sm text-gray-600 hover:text-gray-900">
										{project.featured ? 'Unfeature' : 'Feature'}
									</button>
								</form>
								<form method="POST" action="?/duplicate" use:enhance>
									<input type="hidden" name="id" value={project.id} />
									<button type="submit" class="text-sm text-gray-600 hover:text-gray-900"
										>Duplicate</button
									>
								</form>
								<form method="POST" action="?/delete" use:enhance>
									<input type="hidden" name="id" value={project.id} />
									<ConfirmSubmit
										confirmText={`Delete "${project.title}"? This cannot be undone.`}
										label="Delete"
									/>
								</form>
							</div>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}
