<script lang="ts">
	import { onMount } from 'svelte';
	import { getChannels, addChannel, deleteChannel, toggleChannel, testChannel } from '$lib/api';
	import { getMCPServers, getMCPTools, toggleMCPServer } from '$lib/api';
	import type { ChannelConfig, ChannelAddBody, MCPServer, MCPTool } from '$lib/api';
	import ChannelsList from '$lib/components/integrations/ChannelsList.svelte';
	import AddChannelModal from '$lib/components/integrations/AddChannelModal.svelte';
	import MCPServersPanel from '$lib/components/integrations/MCPServersPanel.svelte';

	let tab = $state<'channels' | 'mcp'>('channels');

	// ── Channels state ──
	let channels = $state<ChannelConfig[]>([]);
	let channelsLoading = $state(true);
	let channelsError = $state('');
	let showAddModal = $state(false);
	let testingId = $state<string | null>(null);
	let testResult = $state<{ id: string; status: string; info?: Record<string, unknown>; error?: string } | null>(null);
	let channelToast = $state('');
	let channelToastTimer: ReturnType<typeof setTimeout>;
	let addSubmitting = $state(false);
	let addError = $state('');

	// ── MCP state ──
	let servers = $state<MCPServer[]>([]);
	let tools = $state<MCPTool[]>([]);
	let mcpLoading = $state(true);
	let mcpError = $state('');
	let mcpToast = $state('');
	let mcpToastTimer: ReturnType<typeof setTimeout>;

	onMount(() => { fetchChannels(); fetchMCP(); });

	// ── Channel functions ──
	async function fetchChannels() {
		channelsLoading = true; channelsError = '';
		try {
			const data = await getChannels();
			channels = data.channels;
		} catch (e) {
			channelsError = `Failed to load channels: ${e instanceof Error ? e.message : String(e)}`;
		} finally { channelsLoading = false; }
	}

	async function handleAdd(body: ChannelAddBody) {
		addSubmitting = true; addError = '';
		try {
			await addChannel(body);
			showAddModal = false;
			await fetchChannels();
			showChannelToast('Channel added.');
		} catch (e) { addError = e instanceof Error ? e.message : String(e); }
		finally { addSubmitting = false; }
	}

	async function handleDelete(ch: ChannelConfig) {
		if (!confirm(`Delete channel "${ch.name}"?`)) return;
		try {
			await deleteChannel(ch.id);
			channels = channels.filter(c => c.id !== ch.id);
			showChannelToast('Channel removed.');
		} catch { showChannelToast('Failed to remove channel.'); }
	}

	async function handleToggle(ch: ChannelConfig) {
		channels = channels.map(c => c.id === ch.id ? { ...c, enabled: !c.enabled } : c);
		try { await toggleChannel(ch.id); }
		catch { channels = channels.map(c => c.id === ch.id ? { ...c, enabled: !c.enabled } : c); }
	}

	async function handleTest(ch: ChannelConfig) {
		testingId = ch.id; testResult = null;
		try {
			const result = await testChannel(ch.id);
			testResult = { id: ch.id, ...result };
		} catch (e) {
			testResult = { id: ch.id, status: 'error', error: String(e) };
		} finally { testingId = null; }
	}

	function showChannelToast(msg: string) {
		channelToast = msg;
		clearTimeout(channelToastTimer);
		channelToastTimer = setTimeout(() => (channelToast = ''), 4000);
	}

	// ── MCP functions ──
	async function fetchMCP() {
		mcpLoading = true; mcpError = '';
		try {
			const [serversData, toolsData] = await Promise.all([getMCPServers(), getMCPTools()]);
			servers = serversData.servers;
			tools = toolsData.tools;
		} catch (e) {
			mcpError = `Failed to load MCP data: ${e instanceof Error ? e.message : String(e)}`;
		} finally { mcpLoading = false; }
	}

	async function handleMCPToggle(server: MCPServer, newEnabled: boolean) {
		servers = servers.map(s => s.id === server.id ? { ...s, enabled: newEnabled } : s);
		try {
			await toggleMCPServer(server.id, newEnabled);
			showMCPToast(`${server.name} ${newEnabled ? 'enabled' : 'disabled'}.`);
		} catch {
			servers = servers.map(s => s.id === server.id ? { ...s, enabled: !newEnabled } : s);
			showMCPToast('Failed to toggle server.');
		}
	}

	function showMCPToast(msg: string) {
		mcpToast = msg;
		clearTimeout(mcpToastTimer);
		mcpToastTimer = setTimeout(() => (mcpToast = ''), 4000);
	}
</script>

<svelte:head><title>Integrations — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">Integrations</h2>
			<p class="text-sm t-muted mt-1">Messaging channels · MCP servers</p>
		</div>
	</div>

	<!-- Tab Navigation -->
	<div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit">
		{#each [['channels', '📡 Channels'], ['mcp', '🔌 MCP Servers']] as [key, label]}
			<button
				onclick={() => (tab = key as typeof tab)}
				class="py-2 px-5 rounded-lg text-sm font-medium transition {tab === key
					? 'bg-blue-600 t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			>
				{label}
			</button>
		{/each}
	</div>

	{#if tab === 'channels'}
		<ChannelsList
			{channels}
			loading={channelsLoading}
			error={channelsError}
			{testingId}
			{testResult}
			onAdd={() => (showAddModal = true)}
			onTest={handleTest}
			onToggle={handleToggle}
			onDelete={handleDelete}
		/>
	{:else}
		<MCPServersPanel
			{servers}
			{tools}
			loading={mcpLoading}
			error={mcpError}
			onRefresh={fetchMCP}
			onToggle={handleMCPToggle}
		/>
	{/if}
</div>

<AddChannelModal
	bind:open={showAddModal}
	submitting={addSubmitting}
	error={addError}
	onsubmit={handleAdd}
/>

{#if channelToast}
	<div class="fixed bottom-4 right-4 z-50 surface-secondary border border-theme rounded-xl px-4 py-3 text-sm t-primary shadow-xl">{channelToast}</div>
{/if}
{#if mcpToast}
	<div class="fixed bottom-4 right-4 z-50 surface-secondary border border-theme rounded-xl px-4 py-3 text-sm t-primary shadow-xl">{mcpToast}</div>
{/if}
