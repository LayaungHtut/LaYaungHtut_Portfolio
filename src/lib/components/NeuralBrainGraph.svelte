<script lang="ts">
	/**
	 * Skills "brain": you at the core, skills (languages/topics) as the inner
	 * ring, repositories as outer neurons. The force layout is deterministic and
	 * runs in a $derived, so it renders identically during SSR — no layout jump,
	 * and it works without JS. Interaction just highlights neighbourhoods.
	 * On the client a gentle drift animates nodes around their layout spot.
	 */
	import type { SkillGraphData, SkillNode } from '$lib/types/github';

	interface Props {
		graph: SkillGraphData;
	}

	let { graph }: Props = $props();

	type Placed = SkillNode & { x: number; y: number; r: number };

	function radius(n: SkillNode) {
		if (n.kind === 'core') return 22;
		if (n.kind === 'skill') return 7 + n.weight * 15;
		return 4 + n.weight * 8;
	}

	function layout(data: SkillGraphData) {
		const nodes: Placed[] = data.nodes.map((n) => ({ ...n, x: 0, y: 0, r: radius(n) }));
		const index = new Map(nodes.map((n, i) => [n.id, i]));
		const edges = data.links
			.map((l) => ({ a: index.get(l.source)!, b: index.get(l.target)!, s: l.strength }))
			.filter((e) => e.a !== undefined && e.b !== undefined);

		// Seed: skills on an inner ring, repos just outside their first parent.
		const skills = nodes.filter((n) => n.kind === 'skill');
		skills.forEach((n, i) => {
			const a = (i / Math.max(1, skills.length)) * Math.PI * 2;
			n.x = Math.cos(a) * 150;
			n.y = Math.sin(a) * 150;
		});
		nodes.forEach((n, i) => {
			if (n.kind !== 'repo') return;
			const parent = edges.find((e) => e.b === i);
			const p = parent ? nodes[parent.a] : nodes[0];
			const base = Math.atan2(p.y, p.x) || i;
			const a = base + ((i * 0.618) % 1) - 0.5;
			n.x = p.x + Math.cos(a) * 110;
			n.y = p.y + Math.sin(a) * 110;
		});

		const iterations = 320;
		for (let t = 0; t < iterations; t++) {
			const alpha = 1 - t / iterations;
			const fx = new Float64Array(nodes.length);
			const fy = new Float64Array(nodes.length);

			for (let i = 0; i < nodes.length; i++) {
				for (let j = i + 1; j < nodes.length; j++) {
					let dx = nodes[i].x - nodes[j].x;
					let dy = nodes[i].y - nodes[j].y;
					let d2 = dx * dx + dy * dy;
					if (d2 < 0.01) {
						dx = (i - j) * 0.1;
						dy = 0.1;
						d2 = dx * dx + dy * dy;
					}
					const minD = nodes[i].r + nodes[j].r + 14;
					const f = (1800 + minD * minD * 4) / d2;
					const d = Math.sqrt(d2);
					fx[i] += (dx / d) * f;
					fy[i] += (dy / d) * f;
					fx[j] -= (dx / d) * f;
					fy[j] -= (dy / d) * f;
				}
			}

			for (const e of edges) {
				const na = nodes[e.a];
				const nb = nodes[e.b];
				const rest = na.kind === 'core' ? 150 : 95;
				const dx = nb.x - na.x;
				const dy = nb.y - na.y;
				const d = Math.sqrt(dx * dx + dy * dy) || 1;
				const f = (d - rest) * 0.04 * (0.5 + e.s);
				fx[e.a] += (dx / d) * f;
				fy[e.a] += (dy / d) * f;
				fx[e.b] -= (dx / d) * f;
				fy[e.b] -= (dy / d) * f;
			}

			for (let i = 1; i < nodes.length; i++) {
				// gentle gravity keeps disconnected bits from drifting away
				fx[i] -= nodes[i].x * 0.01;
				fy[i] -= nodes[i].y * 0.01;
				const step = Math.min(12, Math.hypot(fx[i], fy[i])) * alpha;
				const len = Math.hypot(fx[i], fy[i]) || 1;
				nodes[i].x += (fx[i] / len) * step;
				nodes[i].y += (fy[i] / len) * step;
			}
		}

		let minX = Infinity,
			minY = Infinity,
			maxX = -Infinity,
			maxY = -Infinity;
		for (const n of nodes) {
			minX = Math.min(minX, n.x - n.r - 60);
			maxX = Math.max(maxX, n.x + n.r + 60);
			minY = Math.min(minY, n.y - n.r - 20);
			maxY = Math.max(maxY, n.y + n.r + 24);
		}

		const neighbours = new Map<string, Set<string>>(nodes.map((n) => [n.id, new Set<string>()]));
		for (const e of edges) {
			neighbours.get(nodes[e.a].id)!.add(nodes[e.b].id);
			neighbours.get(nodes[e.b].id)!.add(nodes[e.a].id);
		}

		return {
			nodes,
			neighbours,
			edges: edges.map((e) => ({ ...e, source: nodes[e.a], target: nodes[e.b] })),
			viewBox: `${minX} ${minY} ${maxX - minX} ${maxY - minY}`
		};
	}

	const placed = $derived(layout(graph));
	const neighbours = $derived(placed.neighbours);

	let hoveredId = $state<string | null>(null);

	// Seconds of drift; stays 0 under reduced motion so nodes sit still.
	let t = $state(0);
	$effect(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let raf = 0;
		let last = performance.now();
		const tick = (now: number) => {
			// freeze while pointing at a node so it's easy to click
			if (!hoveredId) t += (now - last) / 1000;
			last = now;
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	const pos = $derived(
		placed.nodes.map((n, i) => {
			if (n.kind === 'core') return { x: n.x, y: n.y };
			const amp = n.kind === 'skill' ? 5 : 8;
			return {
				x: n.x + Math.sin(t * 0.6 + i * 1.7) * amp,
				y: n.y + Math.cos(t * 0.5 + i * 2.3) * amp
			};
		})
	);
	let selectedId = $state<string | null>(null);
	const activeId = $derived(hoveredId ?? selectedId);
	const selected = $derived(placed.nodes.find((n) => n.id === selectedId) ?? null);

	function isLit(id: string) {
		if (!activeId) return true;
		return id === activeId || (neighbours.get(activeId)?.has(id) ?? false);
	}

	function toggle(id: string) {
		selectedId = selectedId === id ? null : id;
	}

	function onKey(e: KeyboardEvent, id: string) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			toggle(id);
		} else if (e.key === 'Escape') {
			selectedId = null;
		}
	}

	const skillsRanked = $derived(
		placed.nodes
			.filter((n) => n.kind === 'skill' && n.share !== undefined)
			.sort((a, b) => (b.share ?? 0) - (a.share ?? 0))
	);

	const relatedRepos = $derived(
		selected && selected.kind === 'skill'
			? placed.nodes.filter((n) => n.kind === 'repo' && neighbours.get(selected.id)?.has(n.id))
			: []
	);

	const dateFmt = new Intl.DateTimeFormat('en', { dateStyle: 'medium' });
</script>

<div class="grid gap-6 lg:grid-cols-[1fr_18rem]">
	<div class="relative rounded-2xl border border-white/10 bg-ink-soft/60">
		<svg
			viewBox={placed.viewBox}
			class="h-auto w-full"
			role="group"
			aria-label="Skills graph built from GitHub repositories"
		>
			<g class="links">
				{#each placed.edges as e (e.source.id + '>' + e.target.id)}
					{@const lit = activeId !== null && (e.source.id === activeId || e.target.id === activeId)}
					<line
						x1={pos[e.a].x}
						y1={pos[e.a].y}
						x2={pos[e.b].x}
						y2={pos[e.b].y}
						stroke={lit ? e.target.color : 'var(--color-paper)'}
						stroke-opacity={activeId === null ? 0.12 + e.s * 0.15 : lit ? 0.8 : 0.04}
						stroke-width={0.6 + e.s * 1.6}
						class={lit ? 'pulse' : ''}
					/>
				{/each}
			</g>

			{#each placed.nodes as n, i (n.id)}
				{#if n.kind === 'core'}
					<g
						transform={`translate(${pos[i].x} ${pos[i].y})`}
						style:opacity={isLit(n.id) ? 1 : 0.2}
						aria-hidden="true"
					>
						<circle r={n.r + 10} fill={n.color} opacity="0.12" class="breathe" />
						<circle r={n.r} fill={n.color} />
						<text y="4" text-anchor="middle" class="fill-ink font-mono text-[9px] font-semibold"
							>LYH</text
						>
					</g>
				{:else}
					<g
						transform={`translate(${pos[i].x} ${pos[i].y})`}
						class="node"
						style:opacity={isLit(n.id) ? 1 : 0.2}
						role="button"
						tabindex="0"
						aria-label={n.kind === 'repo'
							? `${n.label}: ${n.commits ?? 0} commits in the last year`
							: n.share !== undefined
								? `${n.label}: ${Math.round(n.share * 100)}% of code`
								: n.label}
						aria-pressed={selectedId === n.id}
						onmouseenter={() => (hoveredId = n.id)}
						onmouseleave={() => (hoveredId = null)}
						onfocus={() => (hoveredId = n.id)}
						onblur={() => (hoveredId = null)}
						onclick={() => toggle(n.id)}
						onkeydown={(e) => onKey(e, n.id)}
					>
						<circle
							r={n.r}
							fill={n.kind === 'repo' ? 'var(--color-ink)' : n.color}
							fill-opacity={n.kind === 'skill' ? 0.85 : 1}
							stroke={n.color}
							stroke-width={n.kind === 'repo' ? 2 : selectedId === n.id ? 3 : 0}
						/>
						{#if n.kind === 'skill' || activeId === n.id || selectedId === n.id || n.weight > 0.75}
							<text
								y={n.r + 13}
								text-anchor="middle"
								class={n.kind === 'skill'
									? 'fill-paper font-mono text-[11px]'
									: 'fill-paper/70 font-mono text-[10px]'}
							>
								{n.label}
							</text>
						{/if}
					</g>
				{/if}
			{/each}
		</svg>
		<p class="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-paper/40">
			hover or tab to trace connections · click for details
		</p>
	</div>

	<aside class="space-y-4 font-mono text-sm">
		<div class="grid grid-cols-2 gap-3">
			<div class="rounded-xl border border-white/10 p-3">
				<p class="text-[10px] text-paper/50 uppercase">Repos</p>
				<p class="text-xl text-paper">{graph.stats.repos}</p>
			</div>
			<div class="rounded-xl border border-white/10 p-3">
				<p class="text-[10px] text-paper/50 uppercase">Commits · 1y</p>
				<p class="text-xl text-accent">{graph.stats.commits}</p>
			</div>
		</div>

		{#if selected}
			<div class="rounded-xl border border-white/10 p-4">
				<div class="flex items-start justify-between gap-2">
					<p class="font-display text-base font-semibold break-all text-paper">{selected.label}</p>
					<button
						type="button"
						class="text-paper/50 hover:text-paper"
						aria-label="Close details"
						onclick={() => (selectedId = null)}>×</button
					>
				</div>
				{#if selected.kind === 'repo'}
					{#if selected.description}<p class="mt-2 font-body text-paper/70">
							{selected.description}
						</p>{/if}
					<dl class="mt-3 grid grid-cols-2 gap-2 text-xs">
						<dt class="text-paper/50">Commits (1y)</dt>
						<dd>{selected.commits}</dd>
						<dt class="text-paper/50">Stars</dt>
						<dd>{selected.stars}</dd>
						{#if selected.pushedAt}
							<dt class="text-paper/50">Last push</dt>
							<dd>{dateFmt.format(new Date(selected.pushedAt))}</dd>
						{/if}
					</dl>
					<a
						href={selected.url}
						target="_blank"
						rel="noopener"
						class="mt-3 inline-block text-xs text-accent hover:underline">View on GitHub →</a
					>
				{:else}
					{#if selected.share !== undefined}
						<p class="mt-1 text-xs text-paper/60">
							{(selected.share * 100).toFixed(1)}% of code across shown repos
						</p>
					{/if}
					<ul class="mt-3 space-y-1 text-xs">
						{#each relatedRepos as r (r.id)}
							<li>
								<button
									type="button"
									class="text-paper/80 hover:text-accent"
									onclick={() => (selectedId = r.id)}>{r.label}</button
								>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}

		<div class="rounded-xl border border-white/10 p-4">
			<p class="text-[10px] text-paper/50 uppercase">Skills by code volume</p>
			<ul class="mt-3 space-y-2">
				{#each skillsRanked as s (s.id)}
					<li>
						<button
							type="button"
							class="w-full text-left"
							onclick={() => toggle(s.id)}
							onmouseenter={() => (hoveredId = s.id)}
							onmouseleave={() => (hoveredId = null)}
						>
							<span class="flex justify-between text-xs">
								<span class="text-paper/80">{s.label}</span>
								<span class="text-paper/50">{((s.share ?? 0) * 100).toFixed(1)}%</span>
							</span>
							<span class="mt-1 block h-1 rounded-full bg-white/5">
								<span
									class="block h-1 rounded-full"
									style:width={`${Math.max(2, (s.share ?? 0) * 100)}%`}
									style:background-color={s.color}
								></span>
							</span>
						</button>
					</li>
				{/each}
			</ul>
		</div>
	</aside>
</div>

<style>
	.node {
		cursor: pointer;
		outline: none;
		transition: opacity 200ms var(--ease-motion);
	}
	.node:focus-visible circle {
		stroke: var(--color-accent);
		stroke-width: 3;
	}
	line {
		transition:
			stroke-opacity 200ms var(--ease-motion),
			stroke 200ms;
	}
	.pulse {
		stroke-dasharray: 4 6;
		animation: flow 1.2s linear infinite;
	}
	.breathe {
		animation: breathe 3.5s ease-in-out infinite;
		transform-origin: center;
	}
	@keyframes flow {
		to {
			stroke-dashoffset: -20;
		}
	}
	@keyframes breathe {
		50% {
			transform: scale(1.25);
			opacity: 0.05;
		}
	}
</style>
