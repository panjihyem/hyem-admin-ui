<script lang="ts">
	import { onMount } from 'svelte';
	import { getSwarmRuns, getSwarmRunDetail, runSwarm, type SwarmRun, type SwarmRunDetail } from '$lib/api/agents';
	import DataTable from '$lib/components/DataTable.svelte';
	import StatCard from '$lib/components/StatCard.svelte';

	let runs = $state<SwarmRun[]>([]);
	let loading = $state(true);
	let expandedRunId = $state<string | null>(null);
	let expandedDetail = $state<SwarmRunDetail | null>(null);
	let detailLoading = $state(false);

	// Run swarm form
	let runQuery = $state('');
	let runLoading = $state(false);
	let runResult = $state<{ response: string; swarm_used: boolean; error?: string } | null>(null);

	async function executeSwarm() {
		if (!runQuery.trim()) return;
		runLoading = true;
		runResult = null;
		try {
			runResult = await runSwarm(runQuery);
			await load(); // Refresh runs list
		} catch (e: unknown) {
			runResult = { response: '', swarm_used: false, error: e instanceof Error ? e.message : String(e) };
		} finally {
			runLoading = false;
		}
	}

	// Summary stats
	let totalRuns = $derived(runs.length);
	let successRate = $derived(
		totalRuns > 0
			? ((runs.filter((r) => r.status === 'completed').length / totalRuns) * 100).toFixed(0)
			: '0'
	);
	let avgDuration = $derived(
		totalRuns > 0 ? (runs.reduce((s, r) => s + r.duration_ms, 0) / totalRuns / 1000).toFixed(1) : '0'
	);
	let totalCost = $derived(runs.reduce((s, r) => s + r.total_cost_usd, 0).toFixed(4));

	async function load() {
		loading = true;
		try {
			const resp = await getSwarmRuns(50);
			runs = resp.runs;
		} catch {
			runs = [];
		} finally {
			loading = false;
		}
	}

	async function toggleExpand(runId: string) {
		if (expandedRunId === runId) {
			expandedRunId = null;
			expandedDetail = null;
			return;
		}
		expandedRunId = runId;
		detailLoading = true;
		try {
			expandedDetail = await getSwarmRunDetail(runId);
		} catch {
			expandedDetail = null;
		} finally {
			detailLoading = false;
		}
	}

	// Auto-refresh every 30s
	let interval: ReturnType<typeof setInterval>;
	onMount(() => {
		load();
		interval = setInterval(load, 30000);
		return () => clearInterval(interval);
	});

	const columns = [
		{ key: 'query', label: 'Query' },
		{ key: 'task_count', label: 'Tasks' },
		{ key: 'status', label: 'Status' },
		{ key: 'duration_ms', label: 'Duration' },
		{ key: 'total_cost_usd', label: 'Cost' },
		{ key: 'created_at', label: 'Time' }
	];
</script>

<div class="p-6 space-y-6 overflow-y-auto h-full">
	<!-- Stats -->
	<div class="grid grid-cols-4 gap-4">
		<StatCard label="Total Runs" value={String(totalRuns)} />
		<StatCard label="Success Rate" value="{successRate}%" />
		<StatCard label="Avg Duration" value="{avgDuration}s" />
		<StatCard label="Total Cost" value="${totalCost}" />
	</div>

	<!-- Run Swarm -->
	<div class="surface-base border border-theme rounded-xl p-4 space-y-3">
		<h3 class="text-xs font-semibold t-primary">Run Swarm Query</h3>
		<div class="flex gap-2">
			<textarea
				bind:value={runQuery}
				rows={2}
				placeholder="Enter a multi-step query to execute with the agent swarm..."
				class="flex-1 surface-secondary border border-theme rounded-lg px-3 py-2 text-xs t-primary resize-y"
				onkeydown={(e) => {
					if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) executeSwarm();
				}}
			></textarea>
			<button
				onclick={executeSwarm}
				disabled={runLoading || !runQuery.trim()}
				class="self-end px-4 py-2 text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition whitespace-nowrap"
			>
				{runLoading ? 'Running...' : 'Run (Ctrl+Enter)'}
			</button>
		</div>
		{#if runResult}
			{#if runResult.error}
				<div class="bg-red-900/30 border border-red-800 rounded-lg p-3">
					<p class="text-xs text-red-400">{runResult.error}</p>
				</div>
			{:else}
				<div class="surface-secondary border border-theme rounded-lg p-3">
					<div class="text-[10px] t-muted mb-1">
						{runResult.swarm_used ? 'Multi-agent swarm execution' : 'Single agent execution'}
					</div>
					<pre class="text-xs t-primary whitespace-pre-wrap break-words max-h-40 overflow-y-auto">{runResult.response}</pre>
				</div>
			{/if}
		{/if}
	</div>

	<!-- Runs Table -->
	{#if loading && runs.length === 0}
		<div class="text-sm t-muted text-center py-12">Loading runs...</div>
	{:else if runs.length === 0}
		<div class="text-sm t-muted text-center py-12">
			No swarm runs yet. Runs appear when multi-agent queries are processed.
		</div>
	{:else}
		<div class="surface-base border border-theme rounded-xl overflow-hidden">
			<table class="w-full text-xs">
				<thead>
					<tr class="border-b border-theme text-left">
						{#each columns as col}
							<th class="px-3 py-2 t-muted font-medium">{col.label}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each runs as run}
						<tr
							class="border-b border-theme hover:surface-secondary cursor-pointer transition"
							onclick={() => toggleExpand(run.id)}
						>
							<td class="px-3 py-2 t-primary max-w-[200px] truncate">{run.query}</td>
							<td class="px-3 py-2 t-secondary">
								<span class="text-emerald-400">{run.tasks_succeeded}</span>/<span>{run.task_count}</span>
								{#if run.tasks_failed > 0}
									<span class="text-red-400 ml-1">({run.tasks_failed} failed)</span>
								{/if}
							</td>
							<td class="px-3 py-2">
								<span
									class="px-1.5 py-0.5 rounded text-[10px] {run.status === 'completed'
										? 'bg-emerald-900/40 text-emerald-400'
										: run.status === 'partial'
											? 'bg-amber-900/40 text-amber-400'
											: 'bg-gray-700 t-muted'}"
								>
									{run.status}
								</span>
							</td>
							<td class="px-3 py-2 t-secondary">{(run.duration_ms / 1000).toFixed(1)}s</td>
							<td class="px-3 py-2 t-secondary">${run.total_cost_usd.toFixed(4)}</td>
							<td class="px-3 py-2 t-muted">{new Date(run.created_at).toLocaleString()}</td>
						</tr>

						<!-- Expanded detail row -->
						{#if expandedRunId === run.id}
							<tr>
								<td colspan={columns.length} class="px-3 py-3 surface-secondary">
									{#if detailLoading}
										<div class="text-xs t-muted">Loading tasks...</div>
									{:else if expandedDetail?.tasks}
										<table class="w-full text-[11px]">
											<thead>
												<tr class="text-left t-muted">
													<th class="px-2 py-1">Task</th>
													<th class="px-2 py-1">Agent</th>
													<th class="px-2 py-1">Model</th>
													<th class="px-2 py-1">Layer</th>
													<th class="px-2 py-1">Tokens</th>
													<th class="px-2 py-1">Duration</th>
													<th class="px-2 py-1">Status</th>
												</tr>
											</thead>
											<tbody>
												{#each expandedDetail.tasks as task}
													<tr class="border-t border-theme/50">
														<td class="px-2 py-1 t-primary">{task.task_id}</td>
														<td class="px-2 py-1 t-secondary">{task.agent_id}</td>
														<td class="px-2 py-1 t-muted">{task.model}</td>
														<td class="px-2 py-1 t-muted">{task.layer_index}</td>
														<td class="px-2 py-1 t-secondary">{task.tokens_in}+{task.tokens_out}</td>
														<td class="px-2 py-1 t-secondary">{(task.duration_ms / 1000).toFixed(1)}s</td>
														<td class="px-2 py-1">
															{#if task.error}
																<span class="text-red-400" title={task.error}>failed</span>
															{:else}
																<span class="text-emerald-400">{task.status}</span>
															{/if}
														</td>
													</tr>
												{/each}
											</tbody>
										</table>
									{:else}
										<div class="text-xs t-muted">No task details available</div>
									{/if}
								</td>
							</tr>
						{/if}
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>
