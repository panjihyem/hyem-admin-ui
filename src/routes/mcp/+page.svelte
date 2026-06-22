<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from '$lib/stores/toast';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';
	import { getMCPServers, getMCPTools, callMCPTool, getMCPLogs } from '$lib/api';
	import type { MCPServer, MCPTool, MCPCallLog } from '$lib/api';

	let tab = $state<'inspector' | 'logs' | 'test'>('test');

	// ── Inspector tab ──
	let inspectorLoading = $state(true);
	let inspectorAvailable = $state(false);

	// ── Logs tab ──
	let logs = $state<MCPCallLog[]>([]);
	let logsLoading = $state(false);

	// ── Test Call tab ──
	let servers = $state<MCPServer[]>([]);
	let tools = $state<MCPTool[]>([]);
	let selectedServer = $state('');
	let selectedTool = $state('');
	let argsInput = $state('{}');
	let callLoading = $state(false);
	let callResult = $state<{ result: string; server: string; duration_ms: number } | null>(null);
	let callError = $state('');

	let filteredTools = $derived(
		selectedServer ? tools.filter(t => t.server === selectedServer) : tools
	);

	onMount(async () => {
		await Promise.all([loadServersAndTools(), checkInspector()]);
	});

	async function loadServersAndTools() {
		try {
			const [s, t] = await Promise.all([getMCPServers(), getMCPTools()]);
			servers = s.servers;
			tools = t.tools;
		} catch (e) {
			toast.error(`Failed to load MCP data: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	async function checkInspector() {
		inspectorLoading = true;
		try {
			const res = await fetch('http://localhost:6274', { mode: 'no-cors', signal: AbortSignal.timeout(3000) });
			inspectorAvailable = true;
		} catch {
			inspectorAvailable = false;
		}
		inspectorLoading = false;
	}

	async function loadLogs() {
		logsLoading = true;
		try {
			const data = await getMCPLogs();
			logs = data.logs;
		} catch (e) {
			toast.error(`Failed to load MCP logs: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		logsLoading = false;
	}

	async function executeCall() {
		if (!selectedTool) return;
		callLoading = true;
		callResult = null;
		callError = '';
		try {
			const args = JSON.parse(argsInput);
			callResult = await callMCPTool(selectedServer, selectedTool, args);
		} catch (e) {
			callError = e instanceof Error ? e.message : String(e);
		}
		callLoading = false;
	}

	function selectTool(tool: MCPTool) {
		selectedServer = tool.server;
		selectedTool = tool.name;
		const schema = tool.parameters;
		if (schema && typeof schema === 'object' && 'properties' in schema) {
			const props = (schema as { properties: Record<string, unknown> }).properties;
			const stub: Record<string, string> = {};
			for (const key of Object.keys(props)) stub[key] = '';
			argsInput = JSON.stringify(stub, null, 2);
		} else {
			argsInput = '{}';
		}
	}

	function fmtMs(ms: number): string {
		if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
		return `${Math.round(ms)}ms`;
	}

	function fmtTs(ts: string): string {
		try { return new Date(ts).toLocaleTimeString(); } catch { return ts; }
	}
</script>

<svelte:head><title>MCP Inspector — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">MCP Inspector</h2>
			<p class="text-sm t-muted mt-1">Debug and test MCP server tool calls</p>
		</div>
		<div class="flex items-center gap-2">
			<span class="text-xs t-muted">{servers.filter(s => s.enabled).length} servers active</span>
			<span class="text-xs t-muted">{tools.length} tools available</span>
		</div>
	</div>

	<!-- Tab Navigation -->
	<div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit">
		{#each [['test', 'Test Call'], ['logs', 'Call Log'], ['inspector', 'Inspector']] as [key, label]}
			<button
				onclick={() => { tab = key as typeof tab; if (key === 'logs') loadLogs(); }}
				class="py-2 px-5 rounded-lg text-sm font-medium transition {tab === key
					? 'bg-blue-600 t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			>
				{label}
			</button>
		{/each}
	</div>

	{#if tab === 'test'}
		<!-- ── Test Call ── -->
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
			<!-- Left: Tool selector + args -->
			<div class="space-y-4">
				<div class="surface-primary border border-theme rounded-xl p-5">
					<h3 class="text-sm font-semibold mb-3">Select Tool</h3>

					<div class="space-y-3">
						<div>
							<label class="text-xs t-muted block mb-1">Server (optional filter)</label>
							<select bind:value={selectedServer} class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm">
								<option value="">All servers</option>
								{#each servers.filter(s => s.enabled) as s}
									<option value={s.name}>{s.name}</option>
								{/each}
							</select>
						</div>

						<div>
							<label class="text-xs t-muted block mb-1">Tool</label>
							<select bind:value={selectedTool} class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm">
								<option value="">Select a tool...</option>
								{#each filteredTools as t}
									<option value={t.name}>{t.name} ({t.server})</option>
								{/each}
							</select>
						</div>

						{#if selectedTool}
							{@const toolInfo = tools.find(t => t.name === selectedTool)}
							{#if toolInfo}
								<p class="text-xs t-muted">{toolInfo.description}</p>
							{/if}
						{/if}
					</div>
				</div>

				<div class="surface-primary border border-theme rounded-xl p-5">
					<h3 class="text-sm font-semibold mb-3">Arguments (JSON)</h3>
					<textarea
						bind:value={argsInput}
						rows={6}
						class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono resize-y"
						placeholder={'{"key": "value"}'}
					></textarea>
					<div class="mt-3">
						<button
							onclick={executeCall}
							disabled={callLoading || !selectedTool}
							class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-2 rounded-lg text-sm font-medium transition"
						>
							{callLoading ? 'Executing...' : 'Execute'}
						</button>
					</div>
				</div>
			</div>

			<!-- Right: Result -->
			<div class="surface-primary border border-theme rounded-xl p-5">
				<h3 class="text-sm font-semibold mb-3">Result</h3>
				{#if callLoading}
					<Skeleton variant="card" lines={4} />
				{:else if callError}
					<div class="bg-red-900/20 border border-red-800/30 rounded-lg p-4">
						<p class="text-sm text-red-400 font-mono whitespace-pre-wrap">{callError}</p>
					</div>
				{:else if callResult}
					<div class="space-y-3">
						<div class="flex items-center gap-3 text-xs t-muted">
							<span>Server: <span class="text-blue-400">{callResult.server}</span></span>
							<span>Duration: <span class="font-mono t-secondary">{fmtMs(callResult.duration_ms)}</span></span>
						</div>
						<pre class="surface-secondary border border-theme rounded-lg p-4 text-xs font-mono t-secondary overflow-auto max-h-96 whitespace-pre-wrap">{callResult.result}</pre>
					</div>
				{:else}
					<EmptyState icon="terminal" title="No result yet" description="Select a tool and click Execute to test it." />
				{/if}
			</div>
		</div>

		<!-- Quick tool browser -->
		{#if tools.length > 0}
			<div class="surface-primary border border-theme rounded-xl overflow-hidden">
				<div class="px-5 py-3 border-b border-theme">
					<h3 class="text-sm font-semibold">Available Tools ({tools.length})</h3>
				</div>
				<div class="divide-y divide-gray-800/50 max-h-64 overflow-y-auto">
					{#each filteredTools as tool}
						<button
							onclick={() => selectTool(tool)}
							class="w-full text-left px-5 py-2.5 hover:bg-gray-800/30 transition flex items-center gap-3
								{selectedTool === tool.name ? 'bg-blue-900/20 border-l-2 border-l-blue-500' : ''}"
						>
							<span class="text-xs font-mono text-emerald-400 flex-shrink-0">{tool.name}</span>
							<span class="text-xs t-muted truncate flex-1">{tool.description}</span>
							<span class="text-xs surface-secondary px-2 py-0.5 rounded">{tool.server}</span>
						</button>
					{/each}
				</div>
			</div>
		{/if}

	{:else if tab === 'logs'}
		<!-- ── Call Log ── -->
		<div class="surface-primary border border-theme rounded-xl overflow-hidden">
			<div class="px-5 py-3 border-b border-theme flex items-center justify-between">
				<h3 class="text-sm font-semibold">Recent MCP Calls</h3>
				<button onclick={loadLogs} class="text-xs t-muted hover:t-secondary transition">Refresh</button>
			</div>

			{#if logsLoading}
				<div class="p-4 space-y-2">
					{#each Array(5) as _}<Skeleton variant="card" />{/each}
				</div>
			{:else if logs.length === 0}
				<EmptyState icon="clock" title="No MCP calls yet" description="Tool calls will appear here after execution." />
			{:else}
				<div class="overflow-x-auto">
					<table class="w-full text-xs">
						<thead>
							<tr class="t-muted border-b border-theme">
								<th class="text-left px-4 py-2 font-medium">Time</th>
								<th class="text-left px-4 py-2 font-medium">Server</th>
								<th class="text-left px-4 py-2 font-medium">Tool</th>
								<th class="text-left px-4 py-2 font-medium">Args</th>
								<th class="text-right px-4 py-2 font-medium">Duration</th>
								<th class="text-center px-4 py-2 font-medium">Status</th>
								<th class="text-left px-4 py-2 font-medium">Result</th>
							</tr>
						</thead>
						<tbody>
							{#each logs as log}
								<tr class="border-b border-theme hover:bg-gray-800/30 transition">
									<td class="px-4 py-2 t-muted font-mono whitespace-nowrap">{fmtTs(log.timestamp)}</td>
									<td class="px-4 py-2 text-blue-400">{log.server}</td>
									<td class="px-4 py-2 font-mono text-emerald-400">{log.tool}</td>
									<td class="px-4 py-2 t-muted max-w-xs truncate" title={log.args}>{log.args.slice(0, 80)}</td>
									<td class="px-4 py-2 text-right font-mono t-secondary">{fmtMs(log.duration_ms)}</td>
									<td class="px-4 py-2 text-center">
										{#if log.success}
											<span class="text-emerald-500">OK</span>
										{:else}
											<span class="text-red-500" title={log.error}>FAIL</span>
										{/if}
									</td>
									<td class="px-4 py-2 t-muted max-w-xs truncate" title={log.result_preview}>{log.result_preview.slice(0, 80) || '—'}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			{/if}
		</div>

	{:else if tab === 'inspector'}
		<!-- ── Inspector iframe ── -->
		<div class="surface-primary border border-theme rounded-xl overflow-hidden">
			<div class="px-5 py-3 border-b border-theme flex items-center justify-between">
				<h3 class="text-sm font-semibold">MCP Inspector</h3>
				<div class="flex items-center gap-2">
					<span class="w-2 h-2 rounded-full {inspectorAvailable ? 'bg-emerald-500' : 'bg-gray-600'}"></span>
					<span class="text-xs t-muted">{inspectorAvailable ? 'Connected' : 'Not running'}</span>
					<button onclick={checkInspector} class="text-xs t-muted hover:t-secondary ml-2 transition">Check</button>
				</div>
			</div>

			{#if inspectorLoading}
				<div class="p-6"><Skeleton variant="card" lines={6} /></div>
			{:else if inspectorAvailable}
				<iframe
					src="http://localhost:6274"
					class="w-full border-0"
					style="height: 70vh;"
					title="MCP Inspector"
				></iframe>
			{:else}
				<div class="p-8">
					<EmptyState
						icon="plug"
						title="MCP Inspector not running"
						description="Start the inspector to use the embedded viewer."
					/>
					<div class="mt-4 surface-secondary rounded-lg p-4 max-w-md mx-auto">
						<p class="text-xs t-muted mb-2">Start MCP Inspector:</p>
						<code class="text-xs font-mono text-emerald-400">npx @anthropic-ai/mcp-inspector</code>
						<p class="text-xs t-muted mt-2">Default: http://localhost:6274</p>
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>
