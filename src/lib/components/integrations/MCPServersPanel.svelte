<script lang="ts">
	import type { MCPServer, MCPTool } from '$lib/api';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';

	const TRANSPORT_BADGE: Record<string, string> = {
		stdio: 'surface-tertiary t-secondary',
		sse: 'bg-blue-900/40 text-blue-300',
		websocket: 'bg-purple-900/40 text-purple-300',
		http: 'bg-emerald-900/40 text-emerald-300',
	};

	let {
		servers,
		tools,
		loading,
		error,
		onRefresh,
		onToggle,
	}: {
		servers: MCPServer[];
		tools: MCPTool[];
		loading: boolean;
		error: string;
		onRefresh: () => void;
		onToggle: (server: MCPServer, enabled: boolean) => void;
	} = $props();

	let mcpTab = $state<'servers' | 'tools'>('servers');
	let expandedServer = $state<string | null>(null);

	let enabledCount = $derived(servers.filter(s => s.enabled).length);
	let toolsByServer = $derived.by(() => {
		const map: Record<string, MCPTool[]> = {};
		for (const tool of tools) {
			if (!map[tool.server]) map[tool.server] = [];
			map[tool.server].push(tool);
		}
		return map;
	});
</script>

<div class="flex items-center justify-between">
	<p class="text-sm t-muted">{servers.length} servers · {enabledCount} enabled · {tools.length} tools</p>
	<button onclick={onRefresh} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">↻ Refresh</button>
</div>

<!-- MCP sub-tabs -->
<div class="flex gap-1 border-b border-theme pb-0">
	{#each [['servers', 'Servers'], ['tools', 'Available Tools']] as [key, label]}
		<button onclick={() => (mcpTab = key as typeof mcpTab)}
			class="text-sm px-4 py-2 border-b-2 transition -mb-px {mcpTab === key ? 'border-blue-500 text-blue-400' : 'border-transparent t-muted hover:t-secondary'}">
			{label}
		</button>
	{/each}
</div>

{#if loading}
	<div class="space-y-3">{#each Array(4) as _}<Skeleton variant="card" />{/each}</div>
{:else if error}
	<div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
{:else if mcpTab === 'servers'}
	{#if servers.length === 0}
		<EmptyState icon="🔌" title="No MCP servers configured" description="Add servers to config/mcp_servers.yaml to enable MCP integrations." />
	{:else}
		<div class="space-y-3">
			{#each servers as server (server.id)}
				<div class="surface-primary border border-theme rounded-xl overflow-hidden {!server.enabled ? 'opacity-60' : ''}">
					<div class="flex items-center gap-3 p-4">
						<div class="w-2 h-2 rounded-full flex-shrink-0 {server.enabled ? 'bg-emerald-500' : 'bg-gray-600'}"></div>
						<div class="flex-1 min-w-0">
							<div class="flex items-center gap-2">
								<span class="text-sm font-semibold">{server.name}</span>
								<span class="text-xs px-1.5 py-0.5 rounded {TRANSPORT_BADGE[server.transport] ?? 'surface-tertiary t-secondary'}">{server.transport}</span>
								{#if toolsByServer[server.name]?.length}
									<span class="text-xs t-muted">{toolsByServer[server.name].length} tools</span>
								{/if}
							</div>
							{#if server.description}<p class="text-xs t-muted mt-0.5">{server.description}</p>{/if}
							{#if server.command}
								<p class="text-xs font-mono t-muted mt-0.5 truncate">{server.command} {server.args.join(' ')}</p>
							{:else if server.url}
								<p class="text-xs font-mono t-muted mt-0.5">{server.url}</p>
							{/if}
						</div>
						<div class="flex items-center gap-2 flex-shrink-0">
							{#if toolsByServer[server.name]?.length}
								<button onclick={() => (expandedServer = expandedServer === server.id ? null : server.id)}
									class="text-xs t-muted hover:t-secondary transition">
									{expandedServer === server.id ? '▴' : '▾'} tools
								</button>
							{/if}
							<button onclick={() => onToggle(server, !server.enabled)}
								class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors {server.enabled ? 'bg-emerald-600' : 'bg-gray-600'}">
								<span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform {server.enabled ? 'translate-x-4' : 'translate-x-0.5'}"></span>
							</button>
						</div>
					</div>
					{#if expandedServer === server.id && toolsByServer[server.name]?.length}
						<div class="border-t border-theme px-4 py-3 bg-gray-900/40">
							<div class="space-y-1">
								{#each toolsByServer[server.name] as tool}
									<div class="flex items-start gap-2 text-xs">
										<span class="font-mono text-emerald-400 flex-shrink-0">🌐 {tool.name}</span>
										<span class="t-muted">{tool.description}</span>
									</div>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{/each}
		</div>
	{/if}
{:else}
	{#if tools.length === 0}
		<EmptyState icon="🌐" title="No MCP tools available" description="Enable MCP servers and connect them to see available tools." />
	{:else}
		<div class="space-y-1">
			{#each tools as tool (tool.name)}
				<div class="bg-gray-900/60 border border-theme rounded-lg px-4 py-3 flex items-start gap-3">
					<span class="font-mono text-sm text-emerald-400 flex-shrink-0">{tool.name}</span>
					{#if tool.server}
						<span class="text-xs px-1.5 py-0.5 rounded surface-secondary t-secondary flex-shrink-0">{tool.server}</span>
					{/if}
					<span class="text-xs t-muted">{tool.description}</span>
				</div>
			{/each}
		</div>
	{/if}
{/if}
