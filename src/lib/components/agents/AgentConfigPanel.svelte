<script lang="ts">
	import type { AgentConfig, AgentOptionsResponse } from '$lib/api';
	import { getAgentStats, type AgentStats } from '$lib/api/agents';
	import AgentTestModal from './AgentTestModal.svelte';
	import AgentConfigForm from './AgentConfigForm.svelte';
	import Tabs from '$lib/components/Tabs.svelte';

	let {
		agent,
		options,
		onupdate,
		ondelete,
		onclone,
		onclose
	}: {
		agent: AgentConfig;
		options: AgentOptionsResponse | null;
		onupdate: (id: string, changes: Partial<AgentConfig>) => void;
		ondelete: (id: string) => void;
		onclone: (id: string) => void;
		onclose: () => void;
	} = $props();

	let activeTab = $state<string>('general');
	let showTestModal = $state(false);
	let agentStats = $state<AgentStats | null>(null);

	const tabs = [
		{ key: 'general', label: 'General' },
		{ key: 'model', label: 'Model' },
		{ key: 'tools', label: 'Tools' },
		{ key: 'advanced', label: 'Advanced' },
		{ key: 'stats', label: 'Stats' }
	];

	async function loadStats() {
		try {
			const resp = await getAgentStats(agent.id);
			agentStats = resp.stats?.[0] ?? null;
		} catch {
			agentStats = null;
		}
	}

	let statsInterval: ReturnType<typeof setInterval> | undefined;

	$effect(() => {
		if (activeTab === 'stats') {
			loadStats();
			statsInterval = setInterval(loadStats, 30000);
		} else {
			clearInterval(statsInterval);
			statsInterval = undefined;
		}
		return () => clearInterval(statsInterval);
	});
</script>

<aside class="w-80 border-l border-theme surface-base flex flex-col overflow-hidden flex-shrink-0">
	<!-- Header -->
	<div class="flex items-center justify-between p-3 border-b border-theme">
		<div>
			<h3 class="text-sm font-semibold t-primary">{agent.id}</h3>
			<span class="text-[10px] t-muted">{agent.level === 1 ? 'Team Lead' : 'Specialist'}</span>
		</div>
		<div class="flex items-center gap-2">
			<button
				onclick={() => onclone(agent.id)}
				class="text-[10px] bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 px-2 py-1 rounded transition"
			>
				Clone
			</button>
			<button
				onclick={() => (showTestModal = true)}
				class="text-[10px] bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-2 py-1 rounded transition"
			>
				Test
			</button>
			<button onclick={onclose} class="t-muted hover:t-primary text-lg transition">&times;</button>
		</div>
	</div>

	<!-- Tabs -->
	<div class="px-3 pt-3">
		<Tabs {tabs} bind:active={activeTab} />
	</div>

	<!-- Tab content -->
	<div class="flex-1 overflow-y-auto p-3 space-y-3">
		<AgentConfigForm
			{agent}
			{options}
			{activeTab}
			{agentStats}
			{onupdate}
			{ondelete}
		/>
	</div>
</aside>

{#if showTestModal}
	<AgentTestModal agentId={agent.id} onclose={() => (showTestModal = false)} />
{/if}
