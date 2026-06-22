<script lang="ts">
	let {
		pathSource = $bindable(''),
		pathTarget = $bindable(''),
		pathResult,
		pathLoading,
		onFind,
	}: {
		pathSource: string;
		pathTarget: string;
		pathResult: { found: boolean; path: Array<{ source: string; predicate: string; target: string }>; hop_count?: number; error?: string } | null;
		pathLoading: boolean;
		onFind: () => void;
	} = $props();
</script>

<div class="surface-secondary border border-theme rounded-xl p-4 mb-5">
	<h3 class="text-sm font-semibold t-primary mb-3">🔗 Path Finder</h3>
	<div class="flex gap-2 items-end">
		<div class="flex-1">
			<label for="path-source" class="text-xs t-muted mb-1 block">From</label>
			<input id="path-source" type="text" bind:value={pathSource} placeholder="Entity name"
				class="w-full surface-primary border border-theme t-primary text-xs rounded px-2 py-1.5" />
		</div>
		<span class="t-muted pb-1.5">→</span>
		<div class="flex-1">
			<label for="path-target" class="text-xs t-muted mb-1 block">To</label>
			<input id="path-target" type="text" bind:value={pathTarget} placeholder="Entity name"
				class="w-full surface-primary border border-theme t-primary text-xs rounded px-2 py-1.5" />
		</div>
		<button onclick={onFind} disabled={pathLoading || !pathSource || !pathTarget}
			class="text-xs px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-600 disabled:opacity-50 t-primary transition">
			{pathLoading ? '…' : 'Find'}
		</button>
	</div>
	{#if pathResult}
		<div class="mt-3">
			{#if pathResult.found && pathResult.path.length > 0}
				<p class="text-xs text-emerald-400 mb-2">✅ Path found ({pathResult.hop_count} hop{pathResult.hop_count !== 1 ? 's' : ''})</p>
				<div class="flex flex-wrap items-center gap-1">
					{#each pathResult.path as step, i}
						{#if i === 0}
							<span class="text-xs bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded">{step.source}</span>
						{/if}
						<span class="text-xs text-yellow-500">–{step.predicate}→</span>
						<span class="text-xs bg-blue-900/40 text-blue-300 px-2 py-0.5 rounded">{step.target}</span>
					{/each}
				</div>
			{:else}
				<p class="text-xs text-red-400">No path found between these entities.</p>
				{#if pathResult.error}<p class="text-xs t-muted mt-1">{pathResult.error}</p>{/if}
			{/if}
		</div>
	{/if}
</div>
