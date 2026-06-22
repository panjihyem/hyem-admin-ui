<script lang="ts">
	import { onMount } from 'svelte';
	import {
		searchAudit, getAuditExportUrl, listSessions,
		type AuditRow, type ChatSession,
	} from '$lib/api';
	import { toast } from '$lib/stores/toast';
	import Skeleton from '$lib/components/Skeleton.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import SessionTimeline from '$lib/components/audit/SessionTimeline.svelte';
	import RetentionSettings from '$lib/components/audit/RetentionSettings.svelte';

	// ── Tab state ──
	const tabs = [
		{ key: 'flat', label: 'Flat Log' },
		{ key: 'session', label: 'By Session' },
		{ key: 'retention', label: 'Retention' },
	];
	let activeTab = $state('flat');

	// ── Flat Log state ──
	let rows = $state<AuditRow[]>([]);
	let hasMore = $state(false);
	let loading = $state(false);
	let initialLoad = $state(true);
	let expandedRow = $state<number | null>(null);

	// Filters
	let q = $state('');
	let intent = $state('');
	let model = $state('');
	let provider = $state('');
	let userId = $state('');
	let sessionId = $state('');
	let days = $state(7);

	// Sorting
	type SortCol = 'timestamp' | 'cost_usd' | 'duration_ms' | 'success';
	let sortCol = $state<SortCol>('timestamp');
	let sortAsc = $state(false);

	// ── By Session state ──
	let sessions = $state<ChatSession[]>([]);
	let sessionsLoading = $state(false);
	let sessionsHasMore = $state(false);

	onMount(async () => {
		await doSearch();
		initialLoad = false;
	});

	async function doSearch(append = false) {
		loading = true;
		try {
			const params: Record<string, any> = { days };
			if (q) params.q = q;
			if (intent) params.intent = intent;
			if (model) params.model = model;
			if (provider) params.provider = provider;
			if (userId) params.user_id = userId;
			if (sessionId) params.session_id = sessionId;
			if (append && rows.length) params.before_id = rows[rows.length - 1].id;

			const r = await searchAudit(params);
			if (append) {
				rows = [...rows, ...r.rows];
			} else {
				rows = r.rows;
			}
			hasMore = r.has_more;
		} catch (e) {
			toast.error(`Failed to search audit: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		loading = false;
	}

	function resetFilters() {
		q = ''; intent = ''; model = ''; provider = ''; userId = ''; sessionId = ''; days = 7;
		doSearch();
	}

	function setDays(d: number) {
		days = d;
		doSearch();
	}

	function toggleSort(col: SortCol) {
		if (sortCol === col) {
			sortAsc = !sortAsc;
		} else {
			sortCol = col;
			sortAsc = false;
		}
	}

	function formatTime(ts: string): string {
		try {
			const d = new Date(ts);
			return d.toLocaleString('en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
		} catch { return ts; }
	}

	function exportCSV() {
		const url = getAuditExportUrl({ days, intent, provider, model });
		window.location.href = url;
	}

	function filterBySession(sid: string) {
		sessionId = sid;
		activeTab = 'flat';
		doSearch();
	}

	let sortedRows = $derived([...rows].sort((a, b) => {
		const va = (a as any)[sortCol] ?? 0;
		const vb = (b as any)[sortCol] ?? 0;
		return sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
	}));

	let totalCost = $derived(rows.reduce((a, r) => a + (r.cost_usd || 0), 0));
	let successRate = $derived(rows.length ? (rows.filter(r => r.success).length / rows.length * 100) : 0);

	function sortIcon(col: SortCol) {
		if (sortCol !== col) return '⇅';
		return sortAsc ? '↑' : '↓';
	}

	// ── Session loading ──
	async function loadSessions() {
		if (sessions.length > 0) return;
		sessionsLoading = true;
		try {
			const r = await listSessions({ limit: 50 });
			sessions = r.sessions;
			sessionsHasMore = r.has_more;
		} catch (e) {
			toast.error(`Failed to load sessions: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		sessionsLoading = false;
	}

	async function loadMoreSessions() {
		if (!sessionsHasMore || sessionsLoading) return;
		sessionsLoading = true;
		try {
			const last = sessions[sessions.length - 1];
			const r = await listSessions({ limit: 50, before: last?.updated_at });
			sessions = [...sessions, ...r.sessions];
			sessionsHasMore = r.has_more;
		} catch (e) {
			toast.error(`Failed to load more sessions: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		sessionsLoading = false;
	}

	$effect(() => {
		if (activeTab === 'session') loadSessions();
	});
</script>

<svelte:head><title>Audit — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-start justify-between">
		<div>
			<h2 class="text-2xl font-bold">Audit Log</h2>
			<p class="text-sm t-muted mt-1">
				{rows.length} interactions{hasMore ? '+' : ''} — ${totalCost.toFixed(4)} total — {successRate.toFixed(0)}% success
			</p>
		</div>
		{#if activeTab === 'flat'}
			<button onclick={exportCSV} class="flex items-center gap-2 surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">
				Export CSV
			</button>
		{/if}
	</div>

	<!-- Tabs -->
	<Tabs {tabs} bind:active={activeTab} />

	<!-- Tab: Flat Log -->
	{#if activeTab === 'flat'}
		<!-- Time Range Quick Filters -->
		<div class="flex gap-2 flex-wrap">
			{#each [{ label: 'Today', d: 1 }, { label: '7d', d: 7 }, { label: '30d', d: 30 }, { label: '90d', d: 90 }] as r}
				<button
					onclick={() => setDays(r.d)}
					class="px-3 py-1.5 rounded-lg text-xs font-medium transition {days === r.d ? 'bg-blue-600 t-primary' : 'surface-secondary hover:surface-hover t-secondary'}"
				>
					{r.label}
				</button>
			{/each}
		</div>

		<!-- Filters -->
		<div class="surface-primary border border-theme rounded-xl p-4">
			<form onsubmit={(e) => { e.preventDefault(); doSearch(); }} class="flex flex-wrap items-end gap-3">
				<div class="flex-1 min-w-[200px]">
					<label class="text-xs t-muted block mb-1">Search</label>
					<input type="text" bind:value={q} placeholder="Query text..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="w-32">
					<label class="text-xs t-muted block mb-1">Intent</label>
					<input type="text" bind:value={intent} placeholder="e.g. chat" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="w-32">
					<label class="text-xs t-muted block mb-1">Provider</label>
					<input type="text" bind:value={provider} placeholder="e.g. gemini" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="w-32">
					<label class="text-xs t-muted block mb-1">Model</label>
					<input type="text" bind:value={model} placeholder="e.g. flash" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="w-28">
					<label class="text-xs t-muted block mb-1">User ID</label>
					<input type="text" bind:value={userId} placeholder="Filter..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="w-28">
					<label class="text-xs t-muted block mb-1">Session</label>
					<input type="text" bind:value={sessionId} placeholder="Filter..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
				</div>
				<div class="flex gap-2">
					<button type="submit" class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">Search</button>
					<button type="button" onclick={resetFilters} class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">Reset</button>
				</div>
			</form>
		</div>

		<!-- Results Table -->
		<div class="surface-primary border border-theme rounded-xl overflow-hidden">
			<div class="overflow-x-auto">
				<table class="w-full text-sm">
					<thead>
						<tr class="bg-gray-800/50 t-muted text-xs uppercase">
							<th class="px-4 py-3 text-left cursor-pointer hover:t-secondary select-none" onclick={() => toggleSort('timestamp')}>
								Time {sortIcon('timestamp')}
							</th>
							<th class="px-4 py-3 text-left">Query</th>
							<th class="px-4 py-3 text-left">Intent</th>
							<th class="px-4 py-3 text-left">Provider</th>
							<th class="px-4 py-3 text-left">Model</th>
							<th class="px-4 py-3 text-left">Channel</th>
							<th class="px-4 py-3 text-right cursor-pointer hover:t-secondary select-none" onclick={() => toggleSort('cost_usd')}>
								Cost {sortIcon('cost_usd')}
							</th>
							<th class="px-4 py-3 text-right cursor-pointer hover:t-secondary select-none" onclick={() => toggleSort('duration_ms')}>
								Latency {sortIcon('duration_ms')}
							</th>
							<th class="px-4 py-3 text-center cursor-pointer hover:t-secondary select-none" onclick={() => toggleSort('success')}>
								{sortIcon('success')}
							</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-gray-800/50">
						{#each sortedRows as row}
							<tr
								class="hover:bg-gray-800/20 transition cursor-pointer {expandedRow === row.id ? 'bg-gray-800/30' : ''}"
								onclick={() => expandedRow = expandedRow === row.id ? null : row.id}
							>
								<td class="px-4 py-2.5 text-xs t-muted whitespace-nowrap">{formatTime(row.timestamp)}</td>
								<td class="px-4 py-2.5 max-w-[250px] truncate">{row.query}</td>
								<td class="px-4 py-2.5">
									{#if row.intent}
										<span class="text-xs surface-secondary px-2 py-0.5 rounded t-secondary">{row.intent}</span>
									{/if}
								</td>
								<td class="px-4 py-2.5 text-xs font-mono t-secondary">{row.provider}</td>
								<td class="px-4 py-2.5 text-xs font-mono t-muted">{row.model}</td>
								<td class="px-4 py-2.5 text-xs t-muted">{row.channel || '—'}</td>
								<td class="px-4 py-2.5 text-right font-mono text-xs">${row.cost_usd?.toFixed(6) ?? '—'}</td>
								<td class="px-4 py-2.5 text-right text-xs t-muted">{row.duration_ms ? `${row.duration_ms}ms` : '—'}</td>
								<td class="px-4 py-2.5 text-center">
									<span class="w-2 h-2 inline-block rounded-full {row.success ? 'bg-green-400' : 'bg-red-400'}"></span>
								</td>
							</tr>
							{#if expandedRow === row.id}
								<tr class="bg-gray-800/40">
									<td colspan="9" class="px-6 py-4">
										<div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
											<div>
												<span class="t-muted block mb-1">Full Query</span>
												<span class="t-primary break-all">{row.query}</span>
											</div>
											<div>
												<span class="t-muted block mb-1">Timestamp</span>
												<span class="font-mono t-secondary">{row.timestamp}</span>
											</div>
											<div>
												<span class="t-muted block mb-1">Provider / Model</span>
												<span class="font-mono t-secondary">{row.provider} / {row.model}</span>
											</div>
											<div>
												<span class="t-muted block mb-1">Cost / Latency</span>
												<span class="font-mono t-secondary">${row.cost_usd?.toFixed(6) ?? '—'} / {row.duration_ms ?? '—'}ms</span>
											</div>
											{#if row.user_id}
												<div>
													<span class="t-muted block mb-1">User ID</span>
													<span class="font-mono t-secondary">{row.user_id}</span>
												</div>
											{/if}
											{#if row.session_id}
												<div>
													<span class="t-muted block mb-1">Session</span>
													<button
														onclick={(e) => { e.stopPropagation(); filterBySession(row.session_id!); }}
														class="font-mono text-blue-400 hover:text-blue-300 underline"
													>{row.session_id.slice(0, 8)}...</button>
												</div>
											{/if}
										</div>
									</td>
								</tr>
							{/if}
						{/each}
					</tbody>
				</table>
			</div>

			{#if rows.length === 0 && !loading && !initialLoad}
				<EmptyState icon="🔍" title="No matching interactions" description="Adjust filters or expand the time range." action={{ label: 'Clear Filters', onclick: () => { q = ''; intent = ''; model = ''; provider = ''; userId = ''; sessionId = ''; days = 7; doSearch(); } }} />
			{/if}

			{#if loading && initialLoad}
				<table class="w-full text-sm"><tbody><Skeleton variant="table" lines={8} /></tbody></table>
			{:else if loading}
				<div class="p-4 text-center t-muted text-sm animate-pulse">Loading more...</div>
			{/if}

			{#if hasMore && !loading}
				<div class="p-4 text-center border-t border-theme">
					<button onclick={() => doSearch(true)} class="text-sm text-blue-400 hover:text-blue-300 transition">Load more...</button>
				</div>
			{/if}
		</div>

	<!-- Tab: By Session -->
	{:else if activeTab === 'session'}
		{#if sessionsLoading && sessions.length === 0}
			<div class="space-y-3">
				{#each Array(5) as _}
					<div class="surface-primary border border-theme rounded-xl p-4 animate-pulse">
						<div class="h-4 bg-gray-700 rounded w-1/3 mb-2"></div>
						<div class="h-3 bg-gray-700 rounded w-2/3"></div>
					</div>
				{/each}
			</div>
		{:else if sessions.length === 0}
			<EmptyState icon="💬" title="No sessions yet" description="Chat sessions will appear here once users start conversations." />
		{:else}
			<div class="space-y-3">
				{#each sessions as session (session.id)}
					<SessionTimeline {session} />
				{/each}
			</div>

			{#if sessionsHasMore}
				<div class="text-center py-4">
					<button
						onclick={loadMoreSessions}
						disabled={sessionsLoading}
						class="text-sm text-blue-400 hover:text-blue-300 transition"
					>
						{sessionsLoading ? 'Loading...' : 'Load more sessions'}
					</button>
				</div>
			{/if}
		{/if}

	<!-- Tab: Retention -->
	{:else if activeTab === 'retention'}
		<RetentionSettings />
	{/if}
</div>
