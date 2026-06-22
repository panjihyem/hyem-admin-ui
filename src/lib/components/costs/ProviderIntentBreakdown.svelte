<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';

	let {
		providerCosts,
		intentCosts,
	}: {
		providerCosts: { provider: string; cost: number }[];
		intentCosts: Record<string, number>;
	} = $props();

	const providerColors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500', 'bg-red-500'];
	const chartColors = ['rgba(59,130,246,0.8)', 'rgba(34,197,94,0.8)', 'rgba(168,85,247,0.8)', 'rgba(234,179,8,0.8)', 'rgba(236,72,153,0.8)', 'rgba(6,182,212,0.8)', 'rgba(249,115,22,0.8)', 'rgba(239,68,68,0.8)'];

	let doughnutChartData = $derived({
		labels: providerCosts.map(p => p.provider),
		datasets: [{ data: providerCosts.map(p => p.cost), backgroundColor: chartColors, borderWidth: 1, borderColor: 'rgba(0,0,0,0.3)' }],
	});

	const doughnutChartOptions = {
		responsive: true, maintainAspectRatio: false,
		plugins: {
			legend: { position: 'bottom' as const, labels: { color: '#9ca3af', boxWidth: 12, padding: 12 } },
			tooltip: { callbacks: { label: (ctx: any) => `${ctx.label}: $${ctx.parsed.toFixed(4)}` } },
		},
	};

	let intentTotal = $derived(Object.values(intentCosts).reduce((a, b) => a + b, 0));
</script>

<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
	<!-- Provider Breakdown (Doughnut) -->
	<div class="surface-primary border border-theme rounded-xl p-5">
		<h3 class="text-lg font-semibold mb-4">By Provider</h3>
		{#if providerCosts.length}
			<div class="relative h-48">
				<Chart type="doughnut" data={doughnutChartData} options={doughnutChartOptions} class="w-full h-full" />
			</div>
		{:else}
			<EmptyState icon="&#x1F4B8;" title="No cost data yet" description="Costs appear after the first API call." />
		{/if}
	</div>

	<!-- Intent Breakdown -->
	<div class="surface-primary border border-theme rounded-xl p-5">
		<h3 class="text-lg font-semibold mb-4">By Intent</h3>
		{#if Object.keys(intentCosts).length}
			<div class="space-y-3">
				{#each Object.entries(intentCosts).sort((a, b) => b[1] - a[1]) as [intent, cost], i}
					<div>
						<div class="flex items-center justify-between text-sm mb-1">
							<span class="font-medium">{intent}</span>
							<span class="font-mono t-secondary">${cost.toFixed(4)}</span>
						</div>
						<div class="w-full surface-secondary rounded-full h-2">
							<div class="h-2 rounded-full {providerColors[(i + 3) % providerColors.length]}" style="width: {intentTotal > 0 ? (cost / intentTotal * 100) : 0}%"></div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<EmptyState icon="&#x1F3F7;&#xFE0F;" title="No intent breakdown" description="Intent data populates after LLM interactions." />
		{/if}
	</div>
</div>
