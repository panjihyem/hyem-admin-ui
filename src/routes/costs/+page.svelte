<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { toast } from '$lib/stores/toast';
	import BudgetBar from '$lib/components/costs/BudgetBar.svelte';
	import BudgetModal from '$lib/components/costs/BudgetModal.svelte';
	import CostSummaryCards from '$lib/components/costs/CostSummaryCards.svelte';
	import DailySpendChart from '$lib/components/costs/DailySpendChart.svelte';
	import ProviderIntentBreakdown from '$lib/components/costs/ProviderIntentBreakdown.svelte';
	import ModelUsageTable from '$lib/components/costs/ModelUsageTable.svelte';
	import LiveCostMonitor from '$lib/components/costs/LiveCostMonitor.svelte';
	import SpendForecast from '$lib/components/costs/SpendForecast.svelte';
	import WhatIfCalculator from '$lib/components/costs/WhatIfCalculator.svelte';
	import OptimizationSuggestions from '$lib/components/costs/OptimizationSuggestions.svelte';
	import { getPageData, getDailyCosts, getProviderCosts, getModelCosts, getIntentCosts, getBudget, updateBudget, getCostsForecast, getCostsWhatIf, getCostsOptimize, getCostsLive } from '$lib/api';
	import type { CostForecast, WhatIfResult, LiveCostData } from '$lib/api';

	let today = $state<{ interactions: number; total_cost: number; avg_cost: number; date: string }>({ interactions: 0, total_cost: 0, avg_cost: 0, date: '' });
	let month = $state<{ interactions: number; total_cost: number; avg_cost: number; projected_monthly: number; month: string }>({ interactions: 0, total_cost: 0, avg_cost: 0, projected_monthly: 0, month: '' });
	let budget = $state<{ status: string; monthly_total: number; budget: number; percent: number }>({ status: 'ok', monthly_total: 0, budget: 50, percent: 0 });

	let dailyCosts = $state<{ date: string; cost: number; calls: number }[]>([]);
	let providerCosts = $state<{ provider: string; cost: number }[]>([]);
	let modelCosts = $state<{ model: string; count: number; total_cost: number; avg_latency_ms: number }[]>([]);
	let intentCosts = $state<Record<string, number>>({});

	let days = $state(30);
	let showBudgetModal = $state(false);
	let budgetForm = $state({ monthly: 50, warn: 60, critical: 80, emergency: 95 });
	let budgetLoading = $state(false);

	let forecast = $state<CostForecast | null>(null);
	let liveData = $state<LiveCostData | null>(null);
	let optimize = $state<{ suggestions: any[]; total_potential_monthly_savings: number; period_days: number } | null>(null);
	let whatIfResult = $state<WhatIfResult | null>(null);
	let whatIfLoading = $state(false);
	let liveAutoRefresh = $state(false);
	let liveInterval: ReturnType<typeof setInterval> | null = null;

	onMount(async () => {
		try {
			const data = await getPageData('costs');
			today = data.today as typeof today;
			month = data.month as typeof month;
			budget = data.budget as typeof budget;
		} catch (e: any) {
			toast.error(`Failed to load cost data: ${e.message ?? 'Unknown error'}`);
		}
		await loadCharts();
		loadOptimizer();
		loadLive();
	});

	onDestroy(() => { if (liveInterval) clearInterval(liveInterval); });

	async function loadOptimizer() {
		try {
			const [f, o] = await Promise.all([getCostsForecast(60, 30), getCostsOptimize(days)]);
			forecast = f;
			optimize = o;
		} catch (e: any) {
			toast.error(`Failed to load optimizer: ${e.message ?? 'Unknown error'}`);
		}
	}

	async function loadLive() {
		try { liveData = await getCostsLive(); } catch (e: any) {
			toast.error(`Failed to load live costs: ${e.message ?? 'Unknown error'}`);
		}
	}

	function toggleLiveRefresh() {
		liveAutoRefresh = !liveAutoRefresh;
		if (liveAutoRefresh) {
			liveInterval = setInterval(loadLive, 30000);
		} else {
			if (liveInterval) { clearInterval(liveInterval); liveInterval = null; }
		}
	}

	async function runWhatIf(form: { fromModel: string; toModel: string; trafficPct: number; days: number }) {
		if (!form.fromModel || !form.toModel) return;
		whatIfLoading = true;
		try {
			whatIfResult = await getCostsWhatIf(form.fromModel, form.toModel, form.trafficPct, form.days);
		} catch (e: any) { toast.error(e.message); }
		whatIfLoading = false;
	}

	async function loadCharts() {
		try {
			const [d, p, m, i] = await Promise.all([
				getDailyCosts(days),
				getProviderCosts(days),
				getModelCosts(days),
				getIntentCosts(days),
			]);
			dailyCosts = Array.isArray(d) ? d : [];
			providerCosts = Array.isArray(p) ? p : [];
			modelCosts = Array.isArray(m) ? m : [];
			intentCosts = (i && typeof i === 'object' && !Array.isArray(i)) ? i : {};
		} catch (e: any) {
			toast.error(`Failed to load cost charts: ${e.message ?? 'Unknown error'}`);
		}
	}

	async function saveBudget() {
		budgetLoading = true;
		try {
			const r = await updateBudget(budgetForm.monthly, budgetForm.warn, budgetForm.critical, budgetForm.emergency);
			if (r.ok) {
				toast.ok(r.message);
				showBudgetModal = false;
				budget = await getBudget();
			} else { toast.error(r.message); }
		} catch (e: any) { toast.error(e.message); }
		budgetLoading = false;
	}
</script>

<svelte:head><title>Costs — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">Cost Analytics</h2>
			<p class="text-sm t-muted mt-1">Track LLM spending across providers</p>
		</div>
		<div class="flex items-center gap-3">
			<select bind:value={days} onchange={loadCharts} class="surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm">
				<option value={7}>7 days</option>
				<option value={14}>14 days</option>
				<option value={30}>30 days</option>
				<option value={90}>90 days</option>
			</select>
			<button onclick={() => { budgetForm = { monthly: budget.budget, warn: 60, critical: 80, emergency: 95 }; showBudgetModal = true; }} class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">Set Budget</button>
		</div>
	</div>

	<BudgetBar monthlyTotal={budget.monthly_total} budgetLimit={budget.budget} percent={budget.percent} status={budget.status} />
	<CostSummaryCards {today} {month} />
	<DailySpendChart {dailyCosts} />
	<ProviderIntentBreakdown {providerCosts} {intentCosts} />
	<ModelUsageTable {modelCosts} />
	<LiveCostMonitor data={liveData} autoRefresh={liveAutoRefresh} onRefresh={loadLive} onToggleAutoRefresh={toggleLiveRefresh} />
	<SpendForecast {forecast} />
	<WhatIfCalculator result={whatIfResult} loading={whatIfLoading} onSimulate={runWhatIf} />
	<OptimizationSuggestions data={optimize} />
	<BudgetModal bind:open={showBudgetModal} bind:budgetForm loading={budgetLoading} onSave={saveBudget} />
</div>
