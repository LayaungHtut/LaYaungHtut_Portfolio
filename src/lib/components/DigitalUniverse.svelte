<script lang="ts">
	/**
	 * The Digital Universe — La Yaung as the central node, orbited by the
	 * areas of the portfolio. Implemented as animated SVG/DOM rather than
	 * WebGL: it stays lightweight, works with keyboard/screen readers, and
	 * respects prefers-reduced-motion out of the box. (Documented scope
	 * decision — see README "Digital Universe" section.)
	 */
	import { goto } from '$app/navigation';

	type Node = { label: string; href: string; angle: number; description: string };

	const nodes: Node[] = [
		{ label: 'Projects', href: '/work', angle: 0, description: 'Selected work and case studies' },
		{
			label: 'Learning',
			href: '/about',
			angle: 51,
			description: 'Currently exploring technologies'
		},
		{ label: 'Leadership', href: '/journey', angle: 102, description: 'Leadership and impact' },
		{
			label: 'YOUTHs',
			href: '/journey#youths',
			angle: 153,
			description: 'Youth empowerment initiative'
		},
		{
			label: 'Experiments',
			href: '/lab',
			angle: 204,
			description: 'The Lab — ongoing experiments'
		},
		{
			label: 'Technology',
			href: '/about#stack',
			angle: 255,
			description: 'Technology constellation'
		},
		{ label: 'Future', href: '/now', angle: 306, description: 'What is next' }
	];

	const radius = 180;
	const center = 220;
	const box = 440;

	/** Raw viewBox-unit coordinates, for the SVG connector lines. */
	function position(angleDeg: number) {
		const rad = (angleDeg * Math.PI) / 180;
		return { x: center + radius * Math.cos(rad), y: center + radius * Math.sin(rad) };
	}

	/** Same position expressed as a percentage of the container, for the HTML overlay buttons. */
	function positionPct(angleDeg: number) {
		const pos = position(angleDeg);
		return { xPct: (pos.x / box) * 100, yPct: (pos.y / box) * 100 };
	}

	const centerPct = (center / box) * 100;

	let focused = $state<string | null>(null);

	// Orbit rotation in degrees; stays 0 under reduced motion.
	let spin = $state(0);
	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let raf = 0;
		let last = performance.now();
		const tick = (now: number) => {
			// pause while a node is hovered/focused so it's easy to click
			if (!focused) spin = (spin + ((now - last) / 1000) * 6) % 360;
			last = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
</script>

<div class="mx-auto max-w-xl">
	<div class="relative mx-auto aspect-square w-full max-w-md">
		<svg
			viewBox="0 0 440 440"
			role="img"
			aria-label="Interactive map of La Yaung's work: Projects, Learning, Leadership, YOUTHs, Experiments, Technology, and Future"
			class="absolute inset-0 h-full w-full"
		>
			{#each nodes as node (node.label)}
				{@const pos = position(node.angle + spin)}
				<line
					x1={center}
					y1={center}
					x2={pos.x}
					y2={pos.y}
					stroke="currentColor"
					class="text-white/15"
					stroke-width="1"
				/>
			{/each}
		</svg>

		<div
			class="absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-center font-display text-xs font-semibold text-accent"
			style={`left:${centerPct}%; top:${centerPct}%;`}
		>
			LA YAUNG
		</div>

		{#each nodes as node (node.label)}
			{@const pos = positionPct(node.angle + spin)}
			<button
				type="button"
				class="absolute flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/15 bg-ink-soft/80 text-center text-[11px] font-medium text-paper/80 transition hover:border-accent hover:text-accent focus-visible:border-accent"
				style={`left:${pos.xPct}%; top:${pos.yPct}%;`}
				onmouseenter={() => (focused = node.label)}
				onmouseleave={() => (focused = null)}
				onfocus={() => (focused = node.label)}
				onblur={() => (focused = null)}
				onclick={() => goto(node.href)}
			>
				{node.label}
			</button>
		{/each}
	</div>

	<p class="mt-4 text-center text-sm text-paper/60" aria-live="polite">
		{focused ? nodes.find((n) => n.label === focused)?.description : 'Select a node to explore.'}
	</p>

	<!-- Accessible fallback list: same destinations as plain links, always present. -->
	<nav aria-label="Digital universe sections" class="sr-only">
		<ul>
			{#each nodes as node (node.label)}
				<li><a href={node.href}>{node.label}</a></li>
			{/each}
		</ul>
	</nav>
</div>
