<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { ProviderSLA } from '$lib/api';

	let { sla, days }: {
		sla: { providers: ProviderSLA[]; period_days: number } | null;
		days: number;
	} = $props();

	function uptimeColor(pct: number): string {
		if (pct >= 99) return 'text-green-400';
		if (pct >= 95) return 'text-yellow-400';
		return 'text-red-400';
	}
</script>

<div class="surface-primary border border-theme rounded-xl overflow-hidden">
	<div class="px-5 py-3 bg-gray-800/50 border-b border-theme">
		<h3 class="font-semibold">Provider SLA Tracker</h3>
		<p class="text-xs t-muted mt-0.5">Uptime, latency percentiles, and call volume over {days}d</p>
	</div>
	{#if sla && sla.providers.length}
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead class="bg-gray-800/30 text-xs t-muted">
					<tr>
						<th class="px-4 py-2 text-left">Provider</th>
						<th class="px-4 py-2 text-right">Uptime</th>
						<th class="px-4 py-2 text-right">Calls</th>
						<th class="px-4 py-2 text-right">p50</th>
						<th class="px-4 py-2 text-right">p95</th>
						<th class="px-4 py-2 text-right">Avg</th>
						<th class="px-4 py-2 text-right">Max</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-800/50">
					{#each sla.providers as p}
						<tr class="hover:bg-gray-800/20 transition">
							<td class="px-4 py-3 font-mono">{p.provider}</td>
							<td class="px-4 py-3 text-right font-bold {uptimeColor(p.uptime_pct)}">
								{p.uptime_pct.toFixed(2)}%
							</td>
							<td class="px-4 py-3 text-right t-secondary">{p.total_calls}</td>
							<td class="px-4 py-3 text-right font-mono text-blue-300">{p.p50_ms}ms</td>
							<td class="px-4 py-3 text-right font-mono text-yellow-300">{p.p95_ms}ms</td>
							<td class="px-4 py-3 text-right t-secondary">{p.avg_ms}ms</td>
							<td class="px-4 py-3 text-right t-muted">{p.max_ms}ms</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<EmptyState icon="📊" title="No SLA data" description="SLA metrics populate after tracked LLM interactions." />
	{/if}
</div>
