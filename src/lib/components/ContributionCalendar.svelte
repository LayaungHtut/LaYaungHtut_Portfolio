<script lang="ts">
	import type { ContributionSnapshot } from '$lib/types/github';

	interface Props {
		calendar: ContributionSnapshot['calendar'];
		theme?: 'light' | 'dark';
	}

	let { calendar, theme = 'dark' }: Props = $props();

	const CELL = 11;
	const GAP = 3;

	const palettes = {
		dark: ['rgba(247,246,242,0.06)', '#14532d', '#15803d', '#34d399', '#6ee7b7'],
		light: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']
	};

	// GitHub-style quartile buckets relative to the busiest day.
	const max = $derived(Math.max(1, ...calendar.map((d) => d.count)));
	function level(count: number) {
		if (count === 0) return 0;
		return Math.min(4, Math.ceil((count / max) * 4));
	}

	// Calendar days arrive oldest-first starting on a Sunday; place by weekday.
	const cells = $derived.by(() => {
		if (calendar.length === 0) return [];
		const firstDow = new Date(calendar[0].date + 'T00:00:00Z').getUTCDay();
		return calendar.map((d, i) => {
			const idx = i + firstDow;
			return { ...d, col: Math.floor(idx / 7), row: idx % 7 };
		});
	});
	const cols = $derived(cells.length ? cells[cells.length - 1].col + 1 : 0);
</script>

<div class="overflow-x-auto">
	<svg
		width={cols * (CELL + GAP)}
		height={7 * (CELL + GAP)}
		role="img"
		aria-label={`Contribution calendar: ${calendar.reduce((a, d) => a + d.count, 0)} contributions in the last year`}
	>
		{#each cells as cell (cell.date)}
			<rect
				x={cell.col * (CELL + GAP)}
				y={cell.row * (CELL + GAP)}
				width={CELL}
				height={CELL}
				rx="2"
				fill={palettes[theme][level(cell.count)]}
			>
				<title>{cell.count} contribution{cell.count === 1 ? '' : 's'} on {cell.date}</title>
			</rect>
		{/each}
	</svg>
</div>
