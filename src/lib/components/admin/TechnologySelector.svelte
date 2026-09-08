<script lang="ts">
	import type { Technology } from '$lib/server/db/schema';

	let {
		technologies,
		selectedIds = $bindable()
	}: { technologies: Technology[]; selectedIds: number[] } = $props();

	function toggle(id: number) {
		selectedIds = selectedIds.includes(id)
			? selectedIds.filter((i) => i !== id)
			: [...selectedIds, id];
	}
</script>

<div class="flex flex-wrap gap-2">
	{#each technologies as tech (tech.id)}
		<label
			class={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition ${
				selectedIds.includes(tech.id)
					? 'border-gray-900 bg-gray-900 text-white'
					: 'border-gray-300 text-gray-700'
			}`}
		>
			<input
				type="checkbox"
				class="sr-only"
				checked={selectedIds.includes(tech.id)}
				onchange={() => toggle(tech.id)}
			/>
			{tech.name}
		</label>
	{/each}
</div>

{#each selectedIds as id (id)}
	<input type="hidden" name="technologyIds" value={id} />
{/each}
