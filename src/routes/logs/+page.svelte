<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { getLogs, type LogEntry } from '$lib/api';
	import { toast } from '$lib/stores/toast';
	import EmptyState from '$lib/components/EmptyState.svelte';

	let logs = $state<LogEntry[]>([]);
	let loading = $state(true);
	let level = $state('all');
	let streaming = $state(false);
	let eventSource: EventSource | null = null;
	let autoScroll = $state(true);
	let search = $state('');

	let filtered = $derived(
		logs.filter(l => {
			if (level !== 'all' && l.level.toLowerCase() !== level) return false;
			if (search && !l.message.toLowerCase().includes(search.toLowerCase()) && !l.logger.toLowerCase().includes(search.toLowerCase())) return false;
			return true;
		})
	);

	onMount(async () => {
		await loadLogs();
		loading = false;
	});

	onDestroy(() => {
		stopStream();
	});

	async function loadLogs() {
		try {
			logs = await getLogs('all');
		} catch (e) {
			toast.error(`Failed to load logs: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	function startStream() {
		stopStream();
		streaming = true;
		const url = `/admin/api/logs/stream`;
		eventSource = new EventSource(url);
		eventSource.onmessage = (event) => {
			try {
				const entry = JSON.parse(event.data) as LogEntry;
				logs = [...logs.slice(-499), entry];
				if (autoScroll) {
					requestAnimationFrame(() => {
						const el = document.getElementById('log-container');
						if (el) el.scrollTop = el.scrollHeight;
					});
				}
			} catch {}
		};
		eventSource.onerror = () => {
			stopStream();
		};
	}

	function stopStream() {
		if (eventSource) {
			eventSource.close();
			eventSource = null;
		}
		streaming = false;
	}

	function toggleStream() {
		if (streaming) stopStream();
		else startStream();
	}

	function clearLogs() {
		logs = [];
	}

	function levelColor(lev: string): string {
		switch (lev.toLowerCase()) {
			case 'error': return 'text-red-400';
			case 'warning': return 'text-yellow-400';
			case 'info': return 'text-blue-400';
			case 'debug': return 't-muted';
			default: return 't-secondary';
		}
	}

	function levelBg(lev: string): string {
		switch (lev.toLowerCase()) {
			case 'error': return 'bg-red-900/20';
			case 'warning': return 'bg-yellow-900/10';
			default: return '';
		}
	}

	let counts = $derived({
		all: logs.length,
		error: logs.filter(l => l.level.toLowerCase() === 'error').length,
		warning: logs.filter(l => l.level.toLowerCase() === 'warning').length,
		info: logs.filter(l => l.level.toLowerCase() === 'info').length,
		debug: logs.filter(l => l.level.toLowerCase() === 'debug').length,
	});
</script>

<svelte:head><title>Logs — HYEM.AI Admin</title></svelte:head>

<div class="space-y-4 flex flex-col h-[calc(100vh-8rem)]">
	<div class="flex items-center justify-between flex-shrink-0">
		<div>
			<h2 class="text-2xl font-bold">Logs</h2>
			<p class="text-sm t-muted mt-1">{filtered.length} entries shown</p>
		</div>
		<div class="flex items-center gap-3">
			<input type="text" bind:value={search} placeholder="Filter..." class="surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm w-40" />
			<button onclick={loadLogs} class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button>
			<button onclick={toggleStream} class="text-xs px-3 py-1.5 rounded-lg transition {streaming ? 'bg-green-600 hover:bg-green-700' : 'surface-secondary hover:surface-hover'}">
				{streaming ? 'Live ●' : 'Live ○'}
			</button>
			<button onclick={clearLogs} class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Clear</button>
		</div>
	</div>

	<!-- Level Filter Tabs -->
	<div class="flex gap-1 flex-shrink-0">
		{#each ['all', 'error', 'warning', 'info', 'debug'] as lev}
			<button
				onclick={() => level = lev}
				class="text-xs px-3 py-1.5 rounded-lg transition {level === lev ? 'surface-tertiary t-primary' : 'bg-gray-800/50 t-muted hover:t-secondary'}"
			>
				{lev.charAt(0).toUpperCase() + lev.slice(1)}
				<span class="ml-1 t-muted">{counts[lev as keyof typeof counts]}</span>
			</button>
		{/each}
	</div>

	<!-- Log Entries -->
	<div id="log-container" class="flex-1 overflow-y-auto surface-primary border border-theme rounded-xl">
		<div class="divide-y divide-gray-800/30">
			{#each filtered as entry}
				<div class="px-4 py-2 font-mono text-xs hover:bg-gray-800/30 transition {levelBg(entry.level)}">
					<span class="t-muted mr-2">{entry.time}</span>
					<span class="inline-block w-16 {levelColor(entry.level)} font-bold">{entry.level.toUpperCase().padEnd(7)}</span>
					<span class="t-muted mr-2">[{entry.logger}]</span>
					<span class="t-secondary">{entry.message}</span>
				</div>
			{/each}
		</div>

		{#if filtered.length === 0 && !loading}
			{#if search}
				<EmptyState icon="🔍" title="No matching logs" description="Try a different filter term." action={{ label: 'Clear Filter', onclick: () => { search = ''; } }} />
			{:else}
				<EmptyState icon="📋" title="No logs captured" description="Start the stream to capture logs in real time." />
			{/if}
		{/if}
	</div>

	<!-- Footer -->
	<div class="flex items-center justify-between text-xs t-muted flex-shrink-0">
		<label class="flex items-center gap-2 cursor-pointer">
			<input type="checkbox" bind:checked={autoScroll} class="rounded border-theme surface-secondary" />
			Auto-scroll
		</label>
		{#if streaming}
			<span class="text-green-500">Connected — streaming live</span>
		{:else}
			<span>Disconnected — click Live to stream</span>
		{/if}
	</div>
</div>
