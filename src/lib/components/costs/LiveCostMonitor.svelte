<script lang="ts">
	import type { LiveCostData } from '$lib/api';

	let {
		data,
		autoRefresh,
		onRefresh,
		onToggleAutoRefresh,
	}: {
		data: LiveCostData | null;
		autoRefresh: boolean;
		onRefresh: () => void;
		onToggleAutoRefresh: () => void;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-3">
		<h3 class="text-lg font-semibold">&#x1F4B8; Live Monitor</h3>
		<div class="flex items-center gap-2">
			<button onclick={onRefresh} class="text-xs t-muted hover:t-secondary transition">&#x21BB; Refresh</button>
			<button
				onclick={onToggleAutoRefresh}
				class="text-xs px-2 py-1 rounded {autoRefresh ? 'bg-green-700 text-green-200' : 'surface-secondary t-secondary'} transition"
			>
				{autoRefresh ? 'Auto: ON' : 'Auto: OFF'}
			</button>
		</div>
	</div>
	{#if data}
		<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
			<div>
				<p class="text-xs t-muted">Today</p>
				<p class="text-xl font-bold font-mono">${(data.today?.total_cost ?? 0).toFixed(4)}</p>
				<p class="text-xs t-muted">{data.today?.interactions ?? 0} calls</p>
			</div>
			<div>
				<p class="text-xs t-muted">Last Hour</p>
				<p class="text-xl font-bold font-mono">${(data.last_hour?.cost ?? 0).toFixed(4)}</p>
				<p class="text-xs t-muted">{data.last_hour?.calls ?? 0} calls</p>
			</div>
			<div>
				<p class="text-xs t-muted">Avg / Call Today</p>
				<p class="text-xl font-bold font-mono">${(data.today?.avg_cost ?? 0).toFixed(6)}</p>
			</div>
			<div>
				<p class="text-xs t-muted">Last Refreshed</p>
				<p class="text-sm font-mono t-secondary">{data.ts ? new Date(data.ts * 1000).toLocaleTimeString() : '—'}</p>
			</div>
		</div>
	{:else}
		<p class="text-sm t-muted">Loading live data...</p>
	{/if}
</div>
