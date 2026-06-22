<script lang="ts">
	let {
		monthlyTotal,
		budgetLimit,
		percent,
		status,
	}: {
		monthlyTotal: number;
		budgetLimit: number;
		percent: number;
		status: string;
	} = $props();

	function budgetColor(pct: number): string {
		if (pct >= 95) return 'bg-red-500';
		if (pct >= 80) return 'bg-orange-500';
		if (pct >= 60) return 'bg-yellow-500';
		return 'bg-green-500';
	}

	let statusColor = $derived(
		status === 'ok' ? 'text-green-500' : status === 'warning' ? 'text-yellow-500' : 'text-red-500'
	);
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-2">
		<span class="text-sm font-medium">Monthly Budget</span>
		<span class="text-sm font-mono">${monthlyTotal.toFixed(2)} / ${budgetLimit.toFixed(2)}</span>
	</div>
	<div class="w-full surface-secondary rounded-full h-3">
		<div class="h-3 rounded-full transition-all duration-500 {budgetColor(percent)}" style="width: {Math.min(100, percent)}%"></div>
	</div>
	<div class="flex justify-between mt-1">
		<span class="text-xs t-muted">{percent.toFixed(1)}% used</span>
		<span class="text-xs {statusColor}">{status}</span>
	</div>
</div>
