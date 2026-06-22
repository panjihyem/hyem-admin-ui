<script lang="ts">
	import type { QuickStats } from '$lib/api';

	let { quickStats }: { quickStats: QuickStats } = $props();
</script>

<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">Calls 24h</p>
		<p class="text-xl font-bold">{quickStats.calls_24h.toLocaleString()}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">Avg Latency</p>
		<p class="text-xl font-bold font-mono">{quickStats.avg_latency_ms.toFixed(0)}ms</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">Error Rate</p>
		<p class="text-xl font-bold {quickStats.error_rate_24h > 5 ? 'text-red-400' : quickStats.error_rate_24h > 1 ? 'text-yellow-400' : 'text-green-400'}">
			{quickStats.error_rate_24h.toFixed(1)}%
		</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">Cost 24h</p>
		<p class="text-xl font-bold font-mono">${quickStats.cost_24h.toFixed(4)}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3 col-span-2 md:col-span-1">
		<p class="text-xs t-muted">Top Model</p>
		<p class="text-sm font-mono truncate" title={quickStats.top_model_24h}>{quickStats.top_model_24h}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">Audit Rows</p>
		<p class="text-xl font-bold">{quickStats.total_audit_rows.toLocaleString()}</p>
	</div>
	<div class="surface-primary border border-theme rounded-xl px-4 py-3">
		<p class="text-xs t-muted">DB Size</p>
		<p class="text-xl font-bold font-mono">{quickStats.db_size_mb}MB</p>
	</div>
</div>
