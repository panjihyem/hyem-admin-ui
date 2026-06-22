<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import type { ModelQuality } from '$lib/api';

	let { quality }: {
		quality: { models: ModelQuality[]; period_days: number } | null;
	} = $props();

	function scoreColor(score: number): string {
		if (score >= 80) return 'text-green-400';
		if (score >= 60) return 'text-yellow-400';
		return 'text-red-400';
	}
</script>

<div class="surface-primary border border-theme rounded-xl overflow-hidden">
	<div class="px-5 py-3 bg-gray-800/50 border-b border-theme">
		<h3 class="font-semibold">Model Quality Scores</h3>
		<p class="text-xs t-muted mt-0.5">Composite: 50% success rate · 30% speed · 20% cost efficiency</p>
	</div>
	{#if quality && quality.models.length}
		<div class="overflow-x-auto">
			<table class="w-full text-sm">
				<thead class="bg-gray-800/30 text-xs t-muted">
					<tr>
						<th class="px-4 py-2 text-left">Model</th>
						<th class="px-4 py-2 text-left">Provider</th>
						<th class="px-4 py-2 text-right">Score</th>
						<th class="px-4 py-2 text-right">Success</th>
						<th class="px-4 py-2 text-right">Avg latency</th>
						<th class="px-4 py-2 text-right">Avg cost</th>
						<th class="px-4 py-2 text-right">Tokens/$</th>
						<th class="px-4 py-2 text-right">Calls</th>
					</tr>
				</thead>
				<tbody class="divide-y divide-gray-800/50">
					{#each quality.models as m, i}
						<tr class="hover:bg-gray-800/20 transition">
							<td class="px-4 py-3">
								{#if i < 3}
									<span class="text-xs mr-1">{['🥇', '🥈', '🥉'][i]}</span>
								{/if}
								<span class="font-mono text-xs">{m.model}</span>
							</td>
							<td class="px-4 py-3 t-muted text-xs">{m.provider}</td>
							<td class="px-4 py-3 text-right font-bold text-lg {scoreColor(m.quality_score)}">
								{m.quality_score}
							</td>
							<td class="px-4 py-3 text-right {m.success_rate >= 95 ? 'text-green-400' : m.success_rate >= 80 ? 'text-yellow-400' : 'text-red-400'}">
								{m.success_rate.toFixed(1)}%
							</td>
							<td class="px-4 py-3 text-right font-mono t-secondary">{m.avg_latency_ms.toFixed(0)}ms</td>
							<td class="px-4 py-3 text-right font-mono t-secondary">${m.avg_cost_usd.toFixed(5)}</td>
							<td class="px-4 py-3 text-right t-muted text-xs">{m.tokens_per_dollar > 0 ? Math.round(m.tokens_per_dollar).toLocaleString() : '—'}</td>
							<td class="px-4 py-3 text-right t-muted">{m.total_calls}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<EmptyState icon="🏆" title="No quality data" description="Model quality scores appear after at least 3 tracked calls per model." />
	{/if}
</div>
