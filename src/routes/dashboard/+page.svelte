<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';
	import ProviderHealthGrid from '$lib/components/dashboard/ProviderHealthGrid.svelte';
	import BudgetPanel from '$lib/components/dashboard/BudgetPanel.svelte';
	import SmartRouterPanel from '$lib/components/dashboard/SmartRouterPanel.svelte';
	import QuickStatsBar from '$lib/components/dashboard/QuickStatsBar.svelte';
	import ModelUsagePanel from '$lib/components/dashboard/ModelUsagePanel.svelte';
	import LiveMonitorPanel from '$lib/components/dashboard/LiveMonitorPanel.svelte';
	import QuickTestPanel from '$lib/components/dashboard/QuickTestPanel.svelte';
	import { getPageData, getBudget, getDailyCosts, getModelCosts, getHealthStats, getSmartRouterInfo, getQuickStats, type HealthStat, type RouterIntent, type QuickStats } from '$lib/api';
	import { toast } from '$lib/stores/toast';

	// Page data
	let stats = $state({ llm_total: 0, llm_available: 0, models_total: 0, skills: 0, plugins: 0, tools: 0 });
	let providers = $state<{ name: string; available: boolean; type: string }[]>([]);
	let statsLoading = $state(true);
	let healthLoading = $state(true);
	let modelsLoading = $state(true);
	let routerLoading = $state(true);

	// Dynamic data
	let todayCost = $state('-');
	let todayCalls = $state('0');
	let budget = $state({ loaded: false, pct: '0', total: '0', limit: '50', status: 'OK', color: '', barColor: '' });
	let models = $state<{ model: string; count: number; total_cost: number; avg_latency_ms: number }[]>([]);
	let healthStats = $state<HealthStat[]>([]);
	let routerIntents = $state<RouterIntent[]>([]);

	// Auto-refresh
	let autoRefresh = $state(false);
	let lastRefresh = $state('just now');
	let interval: ReturnType<typeof setInterval> | null = null;

	// Quick stats
	let quickStats = $state<QuickStats | null>(null);

	onMount(async () => {
		await loadPageData();
		loadDynamic();
	});

	onDestroy(() => { if (interval) clearInterval(interval); });

	$effect(() => {
		if (interval) clearInterval(interval);
		if (autoRefresh) {
			interval = setInterval(() => refreshAll(), 30000);
		}
	});

	async function loadPageData() {
		statsLoading = true;
		healthLoading = true;
		try {
			const data = await getPageData('dashboard');
			stats = data.stats as typeof stats;
			providers = data.providers as typeof providers;
		} catch (e) {
			toast.error(`Failed to load dashboard: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		finally { statsLoading = false; healthLoading = false; }
	}

	async function loadDynamic() {
		loadToday();
		loadBudget();
		loadModels();
		loadHealth();
		loadRouter();
		loadQuickStats();
	}

	async function loadQuickStats() {
		try { quickStats = await getQuickStats(); } catch (e) {
			toast.error(`Failed to load quick stats: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	function refreshAll() {
		loadDynamic();
		loadPageData();
		lastRefresh = new Date().toLocaleTimeString();
	}

	async function loadToday() {
		try {
			const data = await getDailyCosts(1);
			if (!data.length) { todayCost = '$0'; todayCalls = '0'; return; }
			todayCost = '$' + (data[0].cost || 0).toFixed(4);
			todayCalls = String(data[0].calls || 0);
		} catch { todayCost = '-'; todayCalls = '-'; }
	}

	async function loadBudget() {
		try {
			const b = await getBudget();
			const pct = Math.min(b.percent || 0, 100);
			budget = {
				loaded: true,
				pct: pct.toFixed(1),
				total: (b.monthly_total || 0).toFixed(4),
				limit: (b.budget || 0).toFixed(2),
				status: (b.status || 'ok').toUpperCase(),
				color: b.status === 'ok' ? 'text-green-400' : b.status === 'warning' ? 'text-yellow-400' : 'text-red-400',
				barColor: pct >= 95 ? 'bg-red-500' : pct >= 80 ? 'bg-yellow-500' : pct >= 60 ? 'bg-blue-500' : 'bg-green-500',
			};
		} catch {
			budget = { loaded: true, pct: '0', total: '0', limit: '?', status: 'N/A', color: 't-muted', barColor: 'bg-gray-600' };
		}
	}

	async function loadModels() {
		modelsLoading = true;
		try {
			const data = await getModelCosts(7);
			if (!data.length) { models = []; }
			else models = data.slice(0, 8);
		} catch { models = []; }
		finally { modelsLoading = false; }
	}

	async function loadHealth() {
		try { healthStats = await getHealthStats(); } catch { healthStats = []; }
	}

	async function loadRouter() {
		routerLoading = true;
		try {
			const data = await getSmartRouterInfo();
			routerIntents = data.intents || [];
		} catch { routerIntents = []; }
		finally { routerLoading = false; }
	}
</script>

<svelte:head><title>Dashboard — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex items-center justify-between">
		<h2 class="text-2xl font-bold">Dashboard</h2>
		<div class="flex items-center gap-3">
			<span class="text-xs t-muted">Refreshed {lastRefresh}</span>
			<label class="flex items-center gap-1.5 text-xs t-muted cursor-pointer">
				<input type="checkbox" bind:checked={autoRefresh} class="rounded surface-secondary border-theme text-blue-500" />
				Auto (30s)
			</label>
			<button onclick={refreshAll} class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button>
		</div>
	</div>

	<!-- Stat cards -->
	<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
		{#if statsLoading}
			{#each Array(6) as _}<Skeleton variant="stat" />{/each}
		{:else}
			<StatCard label="Providers" value={stats.llm_total} subtitle="{stats.llm_available} online" />
			<StatCard label="Models" value={stats.models_total} subtitle="all providers" />
			<StatCard label="Skills" value={stats.skills} subtitle="{stats.plugins} plugins" />
			<StatCard label="Tools" value={stats.tools} subtitle="FC + plugin" />
			<StatCard label="Today" value={todayCost} subtitle="{todayCalls} calls" />
			<StatCard label="Budget" value="{budget.pct}%" subtitle="${budget.total} / ${budget.limit}" color={budget.color} />
		{/if}
	</div>

	<!-- Provider Health -->
	<ProviderHealthGrid {providers} {healthStats} loading={healthLoading} />

	<!-- Budget bar + Smart Router -->
	<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
		<BudgetPanel {budget} />
		<SmartRouterPanel {routerIntents} loading={routerLoading} />
	</div>

	<!-- Quick Stats Bar (24h) -->
	{#if quickStats}
		<QuickStatsBar {quickStats} />
	{/if}

	<!-- Model Usage + Quick Test + Live Monitor -->
	<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
		<ModelUsagePanel {models} loading={modelsLoading} />
		<LiveMonitorPanel />
		<QuickTestPanel {providers} />
	</div>
</div>
