<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { HealthStat } from '$lib/api';

	let { providers, healthStats, loading }: {
		providers: { name: string; available: boolean; type: string }[];
		healthStats: HealthStat[];
		loading: boolean;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<h3 class="text-lg font-semibold mb-4">Provider Health</h3>
	{#if loading}
		<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
			{#each Array(4) as _}
				<div class="bg-gray-800/50 rounded-lg px-3 py-2.5 animate-pulse h-10"></div>
			{/each}
		</div>
	{:else if providers.length === 0}
		<EmptyState icon="🔌" title="No providers configured" description="Add an LLM provider to start." action={{ label: 'Add Provider', onclick: () => window.location.href = '/admin/providers' }} />
	{:else}
		<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
			{#each providers as p}
				{@const hs = healthStats.find(h => h.name === p.name)}
				{@const isDegraded = hs && hs.success_rate < 90 && hs.success_rate >= 50}
				{@const isDown = hs && (hs.success_rate < 50 || hs.circuit_open)}
				<div class="flex items-center gap-2 bg-gray-800/50 rounded-lg px-3 py-2.5">
					<span class="w-2.5 h-2.5 rounded-full flex-shrink-0 {isDown ? 'bg-red-400' : isDegraded ? 'bg-yellow-400' : p.available ? 'bg-green-400 pulse-dot' : 'bg-gray-600'}"></span>
					<span class="text-sm font-medium truncate">{p.name}</span>
					<div class="ml-auto text-right flex-shrink-0">
						{#if hs}
							<span class="text-xs {hs.success_rate >= 90 ? 'text-green-400' : hs.success_rate >= 50 ? 'text-yellow-400' : 'text-red-400'}">{hs.success_rate.toFixed(0)}%</span>
						{:else}
							<span class="text-xs t-muted">{p.type.slice(0, 8)}</span>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
