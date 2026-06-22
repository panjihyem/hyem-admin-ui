<script lang="ts">
	import StatCard from '$lib/components/StatCard.svelte';

	let {
		today,
		month,
	}: {
		today: { interactions: number; total_cost: number; avg_cost: number; date: string };
		month: { interactions: number; total_cost: number; avg_cost: number; projected_monthly: number; month: string };
	} = $props();
</script>

<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
	<StatCard label="Today" value={'$' + today.total_cost.toFixed(4)} subtitle="{today.interactions} calls" />
	<StatCard label="This Month" value={'$' + month.total_cost.toFixed(4)} subtitle="{month.interactions} calls" />
	<StatCard label="Avg per Call" value={'$' + month.avg_cost.toFixed(6)} />
	<StatCard label="Projected Monthly" value={'$' + month.projected_monthly.toFixed(2)} />
</div>
