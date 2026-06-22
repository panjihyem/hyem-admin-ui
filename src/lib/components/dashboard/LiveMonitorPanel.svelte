<script lang="ts">
	import { onDestroy } from 'svelte';
	import { getCostsLive } from '$lib/api';

	let liveCost = $state<{ today: any; last_hour: { calls: number; cost: number } } | null>(null);
	let liveTimer = $state<ReturnType<typeof setInterval> | null>(null);

	async function loadLiveCost() {
		try { liveCost = await getCostsLive(); } catch {}
	}

	function startLiveMonitor() {
		loadLiveCost();
		liveTimer = setInterval(loadLiveCost, 30000);
	}

	function stopLiveMonitor() {
		if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
	}

	onDestroy(() => { stopLiveMonitor(); });
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Live Cost Monitor</h3>
		{#if liveTimer}
			<button onclick={stopLiveMonitor} class="text-xs bg-red-900/40 hover:bg-red-900/60 text-red-400 px-3 py-1.5 rounded-lg transition">Stop</button>
		{:else}
			<button onclick={startLiveMonitor} class="text-xs bg-green-900/40 hover:bg-green-900/60 text-green-400 px-3 py-1.5 rounded-lg transition">Start</button>
		{/if}
	</div>
	{#if liveCost}
		<div class="space-y-3">
			<div class="flex items-center justify-between">
				<span class="text-sm t-secondary">Today</span>
				<span class="font-mono text-lg">${(liveCost.today?.total_cost || 0).toFixed(4)}</span>
			</div>
			<div class="flex items-center justify-between">
				<span class="text-sm t-secondary">Last hour</span>
				<span class="font-mono">${(liveCost.last_hour?.cost || 0).toFixed(4)} ({liveCost.last_hour?.calls || 0} calls)</span>
			</div>
			<div class="text-xs t-muted text-right">Auto-refresh 30s</div>
		</div>
	{:else}
		<div class="text-sm t-muted text-center py-4">
			Click Start to begin live monitoring
		</div>
	{/if}
</div>
