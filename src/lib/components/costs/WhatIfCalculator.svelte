<script lang="ts">
	import type { WhatIfResult } from '$lib/api';

	let {
		result,
		loading,
		onSimulate,
	}: {
		result: WhatIfResult | null;
		loading: boolean;
		onSimulate: (form: { fromModel: string; toModel: string; trafficPct: number; days: number }) => void;
	} = $props();

	let form = $state({ fromModel: '', toModel: '', trafficPct: 100, days: 30 });
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<h3 class="text-lg font-semibold mb-4">What-If Calculator</h3>
	<p class="text-xs t-muted mb-4">Simulate the cost impact of routing traffic from one model to another.</p>

	<div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
		<div>
			<label class="text-xs t-secondary block mb-1">From model</label>
			<input
				type="text" bind:value={form.fromModel} placeholder="e.g. gpt-4o"
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono"
			/>
		</div>
		<div>
			<label class="text-xs t-secondary block mb-1">To model</label>
			<input
				type="text" bind:value={form.toModel} placeholder="e.g. gemini-2.5-flash"
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono"
			/>
		</div>
		<div>
			<label class="text-xs t-secondary block mb-1">Traffic shift %</label>
			<input
				type="number" bind:value={form.trafficPct} min="0" max="100" step="10"
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
			/>
		</div>
		<div>
			<label class="text-xs t-secondary block mb-1">Lookback days</label>
			<select bind:value={form.days} class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm">
				<option value={7}>7d</option>
				<option value={14}>14d</option>
				<option value={30}>30d</option>
				<option value={60}>60d</option>
			</select>
		</div>
	</div>

	<button
		onclick={() => onSimulate(form)}
		disabled={loading || !form.fromModel || !form.toModel}
		class="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-medium transition"
	>
		{loading ? 'Calculating...' : 'Simulate'}
	</button>

	{#if result}
		{#if result.error}
			<p class="mt-3 text-sm text-red-400">{result.error}</p>
		{:else}
			<div class="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
				<div class="surface-secondary rounded-lg p-3">
					<p class="text-xs t-muted">Current monthly</p>
					<p class="text-lg font-bold font-mono">${result.current_monthly_usd.toFixed(4)}</p>
				</div>
				<div class="surface-secondary rounded-lg p-3">
					<p class="text-xs t-muted">Projected monthly</p>
					<p class="text-lg font-bold font-mono">${result.projected_monthly_usd.toFixed(4)}</p>
				</div>
				<div class="surface-secondary rounded-lg p-3 {result.cheaper ? 'border border-green-700' : 'border border-red-700'}">
					<p class="text-xs t-muted">Monthly savings</p>
					<p class="text-lg font-bold font-mono {result.cheaper ? 'text-green-400' : 'text-red-400'}">
						{result.cheaper ? '+' : ''}${result.monthly_savings_usd.toFixed(4)}
					</p>
				</div>
				<div class="surface-secondary rounded-lg p-3">
					<p class="text-xs t-muted">Cost delta</p>
					<p class="text-lg font-bold {result.cheaper ? 'text-green-400' : 'text-red-400'}">
						{result.cheaper ? '&#x25BC;' : '&#x25B2;'} {Math.abs(result.savings_pct).toFixed(1)}%
					</p>
				</div>
			</div>
			<p class="mt-2 text-xs t-muted">
				Based on {result.from_calls} calls to <span class="font-mono">{result.from_model}</span>
				in last {result.period_days}d &middot;
				from-cost: $<span class="font-mono">{result.from_cost_per_call.toFixed(6)}</span>/call &middot;
				to-cost: $<span class="font-mono">{result.to_cost_per_call.toFixed(6)}</span>/call
			</p>
		{/if}
	{/if}
</div>
