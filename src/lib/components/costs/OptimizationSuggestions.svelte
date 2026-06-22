<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { OptimizeResult } from '$lib/api';

	let {
		data,
	}: {
		data: OptimizeResult | null;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl overflow-hidden">
	<div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between">
		<div>
			<h3 class="font-semibold">Routing Optimization Tips</h3>
			{#if data && data.suggestions.length}
				<p class="text-xs t-muted mt-0.5">
					Potential savings: <span class="text-green-400 font-mono">${data.total_potential_monthly_savings.toFixed(4)}/mo</span>
				</p>
			{/if}
		</div>
	</div>
	{#if data}
		{#if data.suggestions.length}
			<div class="divide-y divide-gray-800/50">
				{#each data.suggestions as s}
					<div class="px-5 py-4 hover:bg-gray-800/20 transition">
						<div class="flex items-start justify-between gap-4">
							<div class="flex-1 min-w-0">
								<div class="flex items-center gap-2 mb-1">
									<span class="text-xs surface-tertiary px-2 py-0.5 rounded font-mono">{s.intent}</span>
									<span class="text-green-400 text-xs font-semibold">&#x25BC; {s.savings_pct}% cheaper</span>
								</div>
								<p class="text-sm">
									Route <span class="font-mono text-red-400">{s.current_model}</span>
									&rarr; <span class="font-mono text-green-400">{s.alt_model}</span>
								</p>
								<p class="text-xs t-muted mt-1">
									{s.current_calls} calls in lookback &middot; alt success rate: {(s.alt_success_rate * 100).toFixed(0)}%
								</p>
							</div>
							<div class="text-right shrink-0">
								<p class="text-lg font-bold text-green-400 font-mono">+${s.monthly_savings_usd.toFixed(4)}</p>
								<p class="text-xs t-muted">est. / month</p>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{:else}
			<EmptyState icon="&#x2705;" title="No optimization suggestions" description="All intents are already routed to the most cost-effective models available." />
		{/if}
	{:else}
		<div class="px-5 py-6 text-sm t-muted">Loading suggestions...</div>
	{/if}
</div>
