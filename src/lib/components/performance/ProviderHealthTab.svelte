<script lang="ts">
	import { onDestroy } from 'svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Chart from '$lib/components/Chart.svelte';
	import { getHealthStats, getHealthHistory, type HealthStat } from '$lib/api';

	let healthStats = $state<HealthStat[]>([]);
	let healthAutoRefresh = $state(false);
	let healthTimer: ReturnType<typeof setInterval> | null = null;
	let historyHours = $state(24);
	let historyData = $state<{ hours: string[]; providers: Record<string, (number | null)[]> }>({ hours: [], providers: {} });

	let healthSummary = $derived({
		total: healthStats.length,
		healthy: healthStats.filter(s => s.success_rate >= 90 && !s.circuit_open).length,
		degraded: healthStats.filter(s => s.success_rate >= 50 && s.success_rate < 90 && !s.circuit_open).length,
		down: healthStats.filter(s => s.success_rate < 50 || s.circuit_open).length,
		totalCalls: healthStats.reduce((a, s) => a + s.total_calls, 0),
		avgLatency: healthStats.length ? Math.round(healthStats.reduce((a, s) => a + s.avg_latency_ms, 0) / healthStats.length) : 0,
	});

	const trendLineColors = ['rgba(59,130,246,1)', 'rgba(34,197,94,1)', 'rgba(168,85,247,1)', 'rgba(234,179,8,1)', 'rgba(236,72,153,1)', 'rgba(6,182,212,1)'];
	let trendChartData = $derived({
		labels: historyData.hours,
		datasets: Object.entries(historyData.providers).map(([name, values], i) => ({
			label: name, data: values,
			borderColor: trendLineColors[i % trendLineColors.length],
			backgroundColor: 'transparent', tension: 0.3, pointRadius: 2, spanGaps: true,
		})),
	});
	const trendChartOptions = {
		responsive: true, maintainAspectRatio: false,
		plugins: {
			legend: { position: 'bottom' as const, labels: { color: '#9ca3af', boxWidth: 12, padding: 10 } },
			tooltip: { callbacks: { label: (ctx: any) => `${ctx.dataset.label}: ${ctx.parsed.y != null ? ctx.parsed.y.toFixed(1) + '%' : 'N/A'}` } },
		},
		scales: {
			x: { ticks: { color: '#9ca3af', maxTicksLimit: 12 }, grid: { color: 'rgba(255,255,255,0.05)' } },
			y: { min: 0, max: 100, ticks: { color: '#9ca3af', callback: (v: any) => `${v}%` }, grid: { color: 'rgba(255,255,255,0.05)' } },
		},
	};

	function rateColor(r: number) { return r >= 95 ? 'text-green-400' : r >= 80 ? 'text-yellow-400' : r >= 50 ? 'text-orange-400' : 'text-red-400'; }
	function barColor(r: number) { return r >= 95 ? 'bg-green-400' : r >= 80 ? 'bg-yellow-400' : r >= 50 ? 'bg-orange-400' : 'bg-red-400'; }

	export async function loadHealth() {
		try { healthStats = await getHealthStats(); } catch {}
	}
	async function loadHealthHistory() {
		try { historyData = await getHealthHistory(historyHours); } catch {}
	}
	function toggleHealthAutoRefresh() {
		healthAutoRefresh = !healthAutoRefresh;
		if (healthAutoRefresh) { healthTimer = setInterval(loadHealth, 10000); }
		else if (healthTimer) { clearInterval(healthTimer); healthTimer = null; }
	}

	onDestroy(() => { if (healthTimer) clearInterval(healthTimer); });

	// Load on mount — intentional standalone fetching (also used embedded in performance tab)
	loadHealth();
	loadHealthHistory();
</script>

<div class="flex items-center justify-between">
	<p class="text-sm t-muted">{healthSummary.healthy} healthy · {healthSummary.degraded} degraded · {healthSummary.down} down</p>
	<div class="flex items-center gap-3">
		<button onclick={loadHealth} class="text-xs surface-secondary hover:surface-tertiary px-3 py-1.5 rounded-lg transition">Refresh</button>
		<button onclick={toggleHealthAutoRefresh} class="text-xs px-3 py-1.5 rounded-lg transition {healthAutoRefresh ? 'bg-blue-600 hover:bg-blue-700' : 'surface-secondary hover:surface-tertiary'}">
			{healthAutoRefresh ? 'Auto ●' : 'Auto ○'}
		</button>
	</div>
</div>

<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
	<div class="surface-primary border border-theme rounded-xl p-4">
		<p class="text-xs t-muted">Total Providers</p>
		<p class="text-2xl font-bold mt-1">{healthSummary.total}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl p-4">
		<p class="text-xs t-muted">Healthy</p>
		<p class="text-2xl font-bold mt-1 text-green-400">{healthSummary.healthy}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl p-4">
		<p class="text-xs t-muted">Total Calls</p>
		<p class="text-2xl font-bold mt-1">{healthSummary.totalCalls.toLocaleString()}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl p-4">
		<p class="text-xs t-muted">Avg Latency</p>
		<p class="text-2xl font-bold mt-1">{healthSummary.avgLatency}ms</p>
	</div>
</div>

<div class="space-y-3">
	{#each healthStats as s}
		<div class="surface-primary border border-theme rounded-xl p-5 fade-in">
			<div class="flex items-center justify-between mb-3">
				<div class="flex items-center gap-3">
					<span class="w-2.5 h-2.5 rounded-full {s.circuit_open ? 'bg-red-400' : s.success_rate >= 90 ? 'bg-green-400 pulse-dot' : s.success_rate >= 50 ? 'bg-yellow-400' : 'bg-red-400'}"></span>
					<div>
						<span class="font-semibold">{s.name}</span>
						{#if s.circuit_open}<span class="text-xs text-red-400 ml-2">CIRCUIT OPEN</span>{/if}
					</div>
				</div>
				<span class="text-sm font-mono {rateColor(s.success_rate)}">{s.success_rate.toFixed(1)}%</span>
			</div>
			<div class="w-full surface-secondary rounded-full h-2 mb-3">
				<div class="h-2 rounded-full transition-all duration-500 {barColor(s.success_rate)}" style="width: {Math.min(100, s.success_rate)}%"></div>
			</div>
			<div class="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
				<div><span class="t-muted">Calls</span><span class="ml-2 font-mono">{s.total_calls.toLocaleString()}</span></div>
				<div><span class="t-muted">OK</span><span class="ml-2 font-mono text-green-400">{s.successes.toLocaleString()}</span></div>
				<div><span class="t-muted">Fail</span><span class="ml-2 font-mono text-red-400">{s.failures.toLocaleString()}</span></div>
				<div><span class="t-muted">Latency</span><span class="ml-2 font-mono">{s.avg_latency_ms.toFixed(0)}ms</span></div>
				<div><span class="t-muted">Streak</span><span class="ml-2 font-mono {s.consecutive_failures > 0 ? 'text-red-400' : 't-secondary'}">{s.consecutive_failures} fail</span></div>
			</div>
			{#if s.last_error}
				<div class="mt-2 text-xs text-red-400/70 truncate">Last error: {s.last_error}</div>
			{/if}
		</div>
	{/each}
</div>

{#if healthStats.length === 0}
	<EmptyState icon="" title="No health data" description="Stats appear after the first API call through a provider." />
{/if}

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Success Rate Trend</h3>
		<div class="flex items-center gap-2">
			<select bind:value={historyHours} onchange={loadHealthHistory} class="surface-secondary border border-theme rounded-lg px-2 py-1 text-xs">
				<option value={6}>6h</option>
				<option value={24}>24h</option>
				<option value={48}>48h</option>
				<option value={168}>7d</option>
			</select>
			<button onclick={loadHealthHistory} class="text-xs surface-secondary hover:surface-tertiary px-3 py-1.5 rounded-lg transition">Refresh</button>
		</div>
	</div>
	{#if historyData.hours.length && Object.keys(historyData.providers).length}
		<div class="relative h-56">
			<Chart type="line" data={trendChartData} options={trendChartOptions} class="w-full h-full" />
		</div>
	{:else}
		<EmptyState icon="" title="No trend data" description="Data accumulates as providers are used." />
	{/if}
</div>
