<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';

	let {
		dailyCosts,
	}: {
		dailyCosts: { date: string; cost: number; calls: number }[];
	} = $props();

	let chartData = $derived({
		labels: dailyCosts.map(d => d.date),
		datasets: [{
			label: 'Daily Spend ($)',
			data: dailyCosts.map(d => d.cost),
			borderColor: 'rgba(59,130,246,1)',
			backgroundColor: 'rgba(59,130,246,0.15)',
			tension: 0.4, fill: true, pointRadius: 4, pointHoverRadius: 6,
		}],
	});

	const chartOptions = {
		responsive: true, maintainAspectRatio: false,
		plugins: { legend: { display: false }, tooltip: { callbacks: { label: (ctx: any) => `$${ctx.parsed.y.toFixed(4)}` } } },
		scales: {
			x: { ticks: { color: '#9ca3af', maxRotation: 45 }, grid: { color: 'rgba(255,255,255,0.05)' } },
			y: { ticks: { color: '#9ca3af', callback: (v: any) => `$${v}` }, grid: { color: 'rgba(255,255,255,0.05)' } },
		},
	};
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<h3 class="text-lg font-semibold mb-4">Daily Spend</h3>
	{#if dailyCosts.length}
		<div class="relative h-48">
			<Chart type="line" data={chartData} options={chartOptions} class="w-full h-full" />
		</div>
	{:else}
		<EmptyState icon="&#x1F4B8;" title="No cost data yet" description="Costs appear after the first API call." />
	{/if}
</div>
