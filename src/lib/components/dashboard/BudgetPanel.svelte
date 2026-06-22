<script lang="ts">
	import Skeleton from '$lib/components/Skeleton.svelte';

	let { budget }: {
		budget: { loaded: boolean; pct: string; total: string; limit: string; status: string; color: string; barColor: string };
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Monthly Budget</h3>
		<a href="/admin/costs" class="text-xs text-blue-400 hover:text-blue-300 transition">Details →</a>
	</div>
	{#if budget.loaded}
		{@const pctNum = parseFloat(budget.pct)}
		{@const isWarning = pctNum >= 60}
		{@const isCritical = pctNum >= 80}
		{@const isEmergency = pctNum >= 95}
		<div class="space-y-2">
			<div class="flex justify-between text-sm">
				<span class="{isEmergency ? 'text-red-400' : isCritical ? 'text-orange-400' : isWarning ? 'text-yellow-400' : 't-secondary'}">{budget.status}</span>
				<span>${budget.total} / ${budget.limit}</span>
			</div>
			<!-- Budget bar with tick marks -->
			<div class="relative w-full">
				<div class="w-full surface-secondary rounded-full h-3">
					<div
						class="h-3 rounded-full transition-all duration-700 {budget.barColor} {isWarning ? 'animate-pulse' : ''}"
						style="width: {Math.min(pctNum, 100)}%"
					></div>
				</div>
				<!-- Tick marks at 60%, 80%, 95% -->
				{#each [{ pct: 60, label: '60%' }, { pct: 80, label: '80%' }, { pct: 95, label: '95%' }] as tick}
					<div class="absolute top-0 h-3 w-px bg-gray-600" style="left: {tick.pct}%"></div>
					<span class="absolute text-xs t-muted -translate-x-1/2" style="left: {tick.pct}%; top: 14px">{tick.label}</span>
				{/each}
			</div>
			<div class="flex justify-between text-xs t-muted mt-4">
				<span>{budget.pct}% used</span>
				<a href="/admin/costs" class="text-blue-400 hover:text-blue-300">Set budget →</a>
			</div>
		</div>
	{:else}
		<Skeleton variant="text" lines={2} />
	{/if}
</div>
