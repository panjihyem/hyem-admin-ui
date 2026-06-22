<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { LatencyHeatmap } from '$lib/api';

	let { heatmap }: { heatmap: LatencyHeatmap | null } = $props();

	const HOURS = Array.from({ length: 24 }, (_, i) => i);
	const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

	let heatmapMax = $derived.by(() => {
		if (!heatmap) return 1;
		let max = 1;
		for (const dayData of Object.values(heatmap.grid)) {
			for (const cell of Object.values(dayData)) {
				if (cell.avg_ms && cell.avg_ms > max) max = cell.avg_ms;
			}
		}
		return max;
	});

	function heatCell(ms: number | null, max: number): string {
		if (ms === null) return 'surface-secondary t-muted';
		const pct = ms / max;
		if (pct < 0.25) return 'bg-blue-900/60 text-blue-300';
		if (pct < 0.5) return 'bg-green-900/60 text-green-300';
		if (pct < 0.75) return 'bg-yellow-900/60 text-yellow-300';
		return 'bg-red-900/60 text-red-300';
	}
</script>

<div class="surface-primary border border-theme rounded-xl p-5 overflow-x-auto">
	<h3 class="text-lg font-semibold mb-1">Latency Heatmap</h3>
	<p class="text-xs t-muted mb-4">Avg response time by day-of-week × hour. Darker red = slower.</p>

	{#if heatmap && Object.keys(heatmap.grid).length}
		<div class="min-w-max">
			<!-- Hour axis labels -->
			<div class="flex items-center mb-1 ml-10">
				{#each HOURS as h}
					<div class="w-7 text-center text-xs t-muted">{h}</div>
				{/each}
			</div>

			{#each DOW as dayName}
				{#if heatmap.grid[dayName]}
					<div class="flex items-center gap-0.5 mb-0.5">
						<div class="w-9 text-xs t-muted shrink-0">{dayName}</div>
						{#each HOURS as h}
							{@const cell = heatmap.grid[dayName][h]}
							<div
								class="w-7 h-7 rounded text-center leading-7 text-xs cursor-default transition {heatCell(cell?.avg_ms ?? null, heatmapMax)}"
								title={cell?.avg_ms != null ? `${cell.avg_ms}ms (${cell.calls} calls)` : 'No data'}
							>
								{cell?.avg_ms != null ? Math.round(cell.avg_ms / 100) : ''}
							</div>
						{/each}
					</div>
				{/if}
			{/each}

			<!-- Legend -->
			<div class="flex items-center gap-3 mt-3 text-xs t-muted">
				<span>Fast:</span>
				<span class="bg-blue-900/60 px-2 py-0.5 rounded text-blue-300">&lt;25%</span>
				<span class="bg-green-900/60 px-2 py-0.5 rounded text-green-300">25–50%</span>
				<span class="bg-yellow-900/60 px-2 py-0.5 rounded text-yellow-300">50–75%</span>
				<span class="bg-red-900/60 px-2 py-0.5 rounded text-red-300">&gt;75%</span>
				<span>Slow (of max {Math.round(heatmapMax)}ms)</span>
			</div>
		</div>
	{:else}
		<EmptyState icon="🕐" title="No latency data" description="Heatmap populates after LLM interactions with timing data." />
	{/if}
</div>
