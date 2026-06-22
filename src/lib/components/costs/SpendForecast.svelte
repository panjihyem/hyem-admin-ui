<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { CostForecast } from '$lib/api';

	let {
		forecast,
	}: {
		forecast: CostForecast | null;
	} = $props();

	let chartData = $derived({
		labels: [...(forecast?.actual.map(d => d.date) ?? []), ...(forecast?.forecast.map(d => d.date) ?? [])],
		datasets: [
			{
				label: 'Actual ($)',
				data: [...(forecast?.actual.map(d => d.cost) ?? []), ...Array(forecast?.forecast.length ?? 0).fill(null)],
				borderColor: 'rgba(59,130,246,1)', backgroundColor: 'rgba(59,130,246,0.1)',
				tension: 0.3, fill: true, pointRadius: 2, spanGaps: false,
			},
			{
				label: 'Forecast ($)',
				data: [...Array(forecast?.actual.length ?? 0).fill(null), ...(forecast?.forecast.map(d => d.cost) ?? [])],
				borderColor: 'rgba(251,191,36,1)', backgroundColor: 'rgba(251,191,36,0.05)',
				borderDash: [5, 5], tension: 0.3, fill: true, pointRadius: 2, spanGaps: false,
			},
		],
	});

	const chartOptions = {
		responsive: true, maintainAspectRatio: false,
		plugins: {
			legend: { labels: { color: '#9ca3af', boxWidth: 12 } },
			tooltip: { callbacks: { label: (ctx: any) => `$${ctx.parsed.y?.toFixed(4) ?? '-'}` } },
		},
		scales: {
			x: { ticks: { color: '#9ca3af', maxTicksLimit: 10 }, grid: { color: 'rgba(255,255,255,0.04)' } },
			y: { ticks: { color: '#9ca3af', callback: (v: any) => `$${v}` }, grid: { color: 'rgba(255,255,255,0.04)' } },
		},
	};
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<div>
			<h3 class="text-lg font-semibold">Spend Forecast</h3>
			{#if forecast}
				<p class="text-xs t-muted mt-0.5">
					Trend:
					<span class={forecast.trend === 'up' ? 'text-red-400' : forecast.trend === 'down' ? 'text-green-400' : 't-secondary'}>
						{forecast.trend === 'up' ? '\u2191 rising' : forecast.trend === 'down' ? '\u2193 falling' : '\u2192 stable'}
					</span>
					&middot; Projected 30d: <span class="font-mono">${forecast.projected_monthly_usd.toFixed(2)}</span>
				</p>
			{/if}
		</div>
	</div>
	{#if forecast && (forecast.actual.length || forecast.forecast.length)}
		<div class="relative h-52">
			<Chart type="line" data={chartData} options={chartOptions} class="w-full h-full" />
		</div>
	{:else}
		<EmptyState icon="&#x1F4C8;" title="No forecast data" description="Forecast requires at least 2 days of cost history." />
	{/if}
</div>
