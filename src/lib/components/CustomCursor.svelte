<script lang="ts">
	/**
	 * Custom cursor for desktop/mouse users only. Disabled automatically on
	 * touch devices, coarse pointers, and prefers-reduced-motion — never the
	 * only way to see what's interactive (every target still has its own
	 * focus/hover styles), so accessibility never depends on this component.
	 */
	import { onMount } from 'svelte';

	let x = $state(0);
	let y = $state(0);
	let label = $state('');
	let enabled = $state(false);

	onMount(() => {
		const canUseCursor =
			window.matchMedia('(pointer: fine)').matches &&
			!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!canUseCursor) return;
		enabled = true;

		function onMove(e: MouseEvent) {
			x = e.clientX;
			y = e.clientY;
			const target = e.target as HTMLElement;
			const explicit = target.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
			label = explicit ?? (target.closest('a, button') ? '↗' : '');
		}

		window.addEventListener('mousemove', onMove);
		return () => window.removeEventListener('mousemove', onMove);
	});
</script>

{#if enabled}
	<div
		class="pointer-events-none fixed top-0 left-0 z-[100] flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent/60 text-[10px] font-medium text-accent transition-transform duration-100"
		style={`transform: translate(${x}px, ${y}px) translate(-50%, -50%);`}
		aria-hidden="true"
	>
		{label}
	</div>
{/if}
