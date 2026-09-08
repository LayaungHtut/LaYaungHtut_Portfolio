<script lang="ts">
	let { published }: { published: boolean } = $props();
</script>

{#if published}
	<span
		class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
	>
		● Published
	</span>
{:else}
	<span
		class="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600"
	>
		● Draft
	</span>
{/if}
