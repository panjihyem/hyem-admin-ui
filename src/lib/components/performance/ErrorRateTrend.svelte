<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Chart from '$lib/components/Chart.svelte';
	import type { ErrorRateTrend } from '$lib/api';

	let { errorRate }: { errorRate: ErrorRateTrend | null } = $props();

	const CHART_COLORS = [
		'rgba(59,130,246,1)', 'rgba(34,197,94,1)', 'rgba(168,85,247,1)',
		'rgba(234,179,8,1)', 'rgba(239,68,68,1)', 'rgba(6,182,212,1)',
	];

	let errorChartData = $derived.by(() => {
		if (!errorRate) return { labels: [], datasets: [] };
		const providers = Object.keys(errorRate.by_provider);
		const allDates = [...new Set(
			providers.flatMap(p => errorRate!.by_provider[p].map(d => d.date))
		)].sort();

		return {
			labels: allDates,
			datasets: providers.map((p, i) => ({
				label: p,
				data: allDates.map(date => {
					const found = errorRate!.by_provider[p].find(d => d.date === date);
					return found ? found.error_rate : null;
				}),
				borderColor: CHART_COLORS[i % CHART_COLORS.length],
				backgroundColor: CHART_COLORS[i % CHART_COLORS.length].replace('1)', '0.15)'),
				tension: 0.3, pointRadius: 3, spanGaps: false,
			})),
		};
	});

	const errorChartOptions = {
		responsive: true,
		maintainAspectRatio: false,
		plugins: {
			legend: { labels: { color: '#9ca3af', boxWidth: 12 } },
			tooltip: { callbacks: { label: (ctx: any) => `${ctx.dataset.label}: ${ctx.parsed.y?.toFixed(1) ?? '-'}%` } },
		},
		scales: {
			x: { ticks: { color: '#9ca3af', maxTicksLimit: 14 }, grid: { color: 'rgba(255,255,255,0.04)' } },
			y: {
				ticks: { color: '#9ca3af', callback: (v: any) => `${v}%` },
				grid: { color: 'rgba(255,255,255,0.04)' },
				min: 0,
			},
		},
	};
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<h3 class="text-lg font-semibold mb-4">Error Rate Trend</h3>
	{#if errorRate && Object.keys(errorRate.by_provider).length}
		<div class="relative h-64">
			<Chart type="line" data={errorChartData} options={errorChartOptions} class="w-full h-full" />
		</div>

		<!-- Per-provider summary table -->
		<div class="mt-4 divide-y divide-gray-800/50">
			{#each Object.entries(errorRate.by_provider) as [provider, records]}
				{@const totalCalls = records.reduce((a, r) => a + r.total, 0)}
				{@const totalErrors = records.reduce((a, r) => a + r.errors, 0)}
				{@const avgErrRate = totalCalls > 0 ? (totalErrors / totalCalls * 100).toFixed(2) : '0.00'}
				<div class="flex items-center justify-between py-2 text-sm">
					<span class="font-mono t-secondary">{provider}</span>
					<div class="flex items-center gap-6">
						<span class="t-muted">{totalCalls} calls</span>
						<span class="t-muted">{totalErrors} errors</span>
						<span class={parseFloat(avgErrRate) > 5 ? 'text-red-400' : parseFloat(avgErrRate) > 1 ? 'text-yellow-400' : 'text-green-400'} >
							{avgErrRate}% avg err
						</span>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState icon="📉" title="No error rate data" description="Error trends appear after interactions with error/success tracking." />
	{/if}
</div>
