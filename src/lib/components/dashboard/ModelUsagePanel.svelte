<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';

	let { models, loading }: {
		models: { model: string; count: number; total_cost: number; avg_latency_ms: number }[];
		loading: boolean;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Model Usage (7d)</h3>
		<a href="/admin/audit" class="text-xs text-blue-400 hover:text-blue-300 transition">Audit →</a>
	</div>
	<div class="space-y-1 max-h-56 overflow-y-auto">
		{#if loading}
			<Skeleton variant="text" lines={5} />
		{:else if models.length === 0}
			<EmptyState icon="💸" title="No activity yet" description="Model usage appears after first API call." />
		{/if}
		{#each models as m}
			<div class="flex items-center justify-between py-1.5 px-2 rounded hover:bg-gray-800/30">
				<span class="font-mono text-sm t-secondary truncate max-w-[180px]">{m.model || 'unknown'}</span>
				<div class="flex items-center gap-3 text-xs t-muted">
					<span>{m.count} calls</span>
					<span>${(m.total_cost || 0).toFixed(4)}</span>
					<span>{(m.avg_latency_ms || 0).toFixed(0)}ms</span>
				</div>
			</div>
		{/each}
	</div>
</div>
