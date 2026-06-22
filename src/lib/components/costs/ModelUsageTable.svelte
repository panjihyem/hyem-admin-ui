<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';

	let {
		modelCosts,
	}: {
		modelCosts: { model: string; count: number; total_cost: number; avg_latency_ms: number }[];
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl overflow-hidden">
	<div class="px-5 py-3 bg-gray-800/50 border-b border-theme">
		<h3 class="font-semibold">Model Usage</h3>
	</div>
	{#if modelCosts.length}
		<div class="divide-y divide-gray-800/50">
			{#each modelCosts.sort((a, b) => b.total_cost - a.total_cost) as m}
				<div class="px-5 py-3 flex items-center justify-between hover:bg-gray-800/20 transition">
					<div>
						<span class="text-sm font-mono">{m.model}</span>
						<span class="text-xs t-muted ml-2">{m.count} calls</span>
					</div>
					<div class="flex items-center gap-6 text-sm">
						<span class="font-mono t-secondary">${m.total_cost.toFixed(4)}</span>
						<span class="text-xs t-muted">{m.avg_latency_ms.toFixed(0)}ms avg</span>
					</div>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState icon="&#x1F527;" title="No model usage data" description="Model costs appear after first LLM call." />
	{/if}
</div>
