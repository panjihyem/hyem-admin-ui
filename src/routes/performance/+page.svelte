<script lang="ts">
	import { onMount } from 'svelte';
	import LatencyHeatmap from '$lib/components/performance/LatencyHeatmap.svelte';
	import ErrorRateTrend from '$lib/components/performance/ErrorRateTrend.svelte';
	import ProviderSLATable from '$lib/components/performance/ProviderSLATable.svelte';
	import ModelQualityTable from '$lib/components/performance/ModelQualityTable.svelte';
	import ProviderHealthTab from '$lib/components/performance/ProviderHealthTab.svelte';
	import {
		getLatencyHeatmap, getErrorRateTrend, getProviderSLA, getModelQuality,
	} from '$lib/api';
	import { toast } from '$lib/stores/toast';
	import type { LatencyHeatmap as LatencyHeatmapT, ErrorRateTrend as ErrorRateTrendT, ProviderSLA, ModelQuality } from '$lib/api';

	let days = $state(30);
	let tab = $state<'heatmap' | 'errors' | 'sla' | 'quality' | 'health'>('heatmap');

	let heatmap = $state<LatencyHeatmapT | null>(null);
	let errorRate = $state<ErrorRateTrendT | null>(null);
	let sla = $state<{ providers: ProviderSLA[]; period_days: number } | null>(null);
	let quality = $state<{ models: ModelQuality[]; period_days: number } | null>(null);
	let loading = $state(false);

	const TABS = [
		{ key: 'heatmap', label: 'Latency Heatmap' },
		{ key: 'errors', label: 'Error Rate Trend' },
		{ key: 'sla', label: 'Provider SLA' },
		{ key: 'quality', label: 'Model Quality' },
		{ key: 'health', label: 'Provider Health' },
	] as const;

	onMount(() => { loadAll(); });

	async function loadAll() {
		loading = true;
		try {
			const [h, e, s, q] = await Promise.all([
				getLatencyHeatmap(days),
				getErrorRateTrend(days),
				getProviderSLA(days),
				getModelQuality(days),
			]);
			heatmap = h; errorRate = e; sla = s; quality = q;
		} catch (e) {
			toast.error(`Failed to load analytics: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		loading = false;
	}
</script>

<svelte:head><title>Performance — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">Performance Analytics</h2>
			<p class="text-sm t-muted mt-1">Latency, error rates, SLA, and model quality</p>
		</div>
		<div class="flex items-center gap-3">
			<select
				bind:value={days}
				onchange={loadAll}
				class="surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm"
			>
				<option value={7}>7 days</option>
				<option value={14}>14 days</option>
				<option value={30}>30 days</option>
				<option value={60}>60 days</option>
				<option value={90}>90 days</option>
			</select>
		</div>
	</div>

	<!-- Tab Navigation -->
	<div class="flex gap-1 surface-primary border border-theme rounded-xl p-1">
		{#each TABS as t}
			<button
				onclick={() => (tab = t.key)}
				class="flex-1 py-2 px-3 rounded-lg text-sm font-medium transition {tab === t.key
					? 'bg-blue-600 t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			>
				{t.label}
			</button>
		{/each}
	</div>

	{#if loading}
		<div class="text-center py-12 t-muted text-sm">Loading analytics…</div>
	{:else if tab === 'heatmap'}
		<LatencyHeatmap {heatmap} />
	{:else if tab === 'errors'}
		<ErrorRateTrend {errorRate} />
	{:else if tab === 'sla'}
		<ProviderSLATable {sla} {days} />
	{:else if tab === 'quality'}
		<ModelQualityTable {quality} />
	{:else if tab === 'health'}
		<ProviderHealthTab />
	{/if}
</div>
