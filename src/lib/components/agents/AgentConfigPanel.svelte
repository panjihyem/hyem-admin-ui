<script lang="ts">
	import type { AgentConfig, AgentOptionsResponse } from '$lib/api';
	import { getAgentStats, type AgentStats } from '$lib/api/agents';
	import AgentTestModal from './AgentTestModal.svelte';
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

	// ── Local edit state (synced from agent prop) ──

	let role = $state('');
	let description = $state('');
	let level = $state(1);
	let model = $state('');
	let provider = $state('');
	let fallbackModel = $state('');
	let fallbackProvider = $state('');
	let systemPrompt = $state('');
	let userPromptTemplate = $state('');
	let toolsEnabled = $state(false);
	let hitlApproval = $state(false);
	let maxTokens = $state(4096);
	let timeoutS = $state(60);

	// Sync when agent changes
	$effect(() => {
		role = agent.role;
		description = agent.description ?? '';
		level = agent.level;
		model = agent.model;
		provider = agent.provider;
		fallbackModel = agent.fallback_model ?? '';
		fallbackProvider = agent.fallback_provider ?? '';
		systemPrompt = agent.system_prompt ?? '';
		userPromptTemplate = agent.user_prompt_template ?? '';
		toolsEnabled = agent.tools_enabled;
		hitlApproval = agent.hitl_config?.require_approval ?? false;
		maxTokens = agent.constraints?.max_tokens ?? 4096;
		timeoutS = agent.constraints?.timeout_s ?? 60;
	});

	let saveTimer: ReturnType<typeof setTimeout>;
	function debouncedUpdate(changes: Partial<AgentConfig>) {
		clearTimeout(saveTimer);
		const targetId = agent.id; // capture ID at call time, not fire time
		saveTimer = setTimeout(() => onupdate(targetId, changes), 500);
	}

	// Clear pending debounce when switching agents
	$effect(() => {
		agent.id; // subscribe to agent changes
		return () => clearTimeout(saveTimer);
	});

	function toggleTool(toolName: string) {
		const current = agent.tool_filter ?? [];
		const next = current.includes(toolName)
			? current.filter((t) => t !== toolName)
			: [...current, toolName];
		onupdate(agent.id, { tool_filter: next });
	}

	function toggleSkill(skillName: string) {
		const current = agent.skills ?? [];
		const next = current.includes(skillName)
			? current.filter((s) => s !== skillName)
			: [...current, skillName];
		onupdate(agent.id, { skills: next });
	}

	function toggleMcp(serverName: string) {
		const current = agent.mcp_servers ?? [];
		const next = current.includes(serverName)
			? current.filter((s) => s !== serverName)
			: [...current, serverName];
		onupdate(agent.id, { mcp_servers: next });
	}

	function toggleChannel(channelId: string) {
		const current = agent.output_channels ?? [];
		const next = current.includes(channelId)
			? current.filter((c) => c !== channelId)
			: [...current, channelId];
		onupdate(agent.id, { output_channels: next });
	}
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
		{#if activeTab === 'general'}
			<div>
				<label class="text-xs t-muted block mb-1">ID</label>
				<input
					type="text"
					value={agent.id}
					disabled
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-muted opacity-60"
				/>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Role</label>
				<input
					type="text"
					bind:value={role}
					oninput={() => debouncedUpdate({ role })}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				/>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Description</label>
				<textarea
					bind:value={description}
					oninput={() => debouncedUpdate({ description: description || undefined })}
					rows={2}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary resize-y"
				></textarea>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Level</label>
				<select
					bind:value={level}
					onchange={() => onupdate(agent.id, { level })}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				>
					<option value={1}>1 — Team Lead</option>
					<option value={2}>2 — Specialist</option>
				</select>
			</div>
			{#if agent.level === 1}
				<div>
					<label class="text-xs t-muted block mb-1">Can Spawn</label>
					<div class="text-xs t-secondary space-y-0.5">
						{#each agent.can_spawn as child}
							<span class="inline-block surface-secondary px-2 py-0.5 rounded mr-1"
								>{child}</span
							>
						{/each}
						{#if agent.can_spawn.length === 0}
							<span class="t-muted">No sub-agents</span>
						{/if}
					</div>
				</div>
			{/if}

		{:else if activeTab === 'model'}
			<div>
				<label class="text-xs t-muted block mb-1">Model</label>
				<select
					bind:value={model}
					onchange={() => {
						const m = options?.models.find((m) => m.id === model);
						provider = m?.provider ?? provider;
						onupdate(agent.id, { model, provider });
					}}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				>
					{#if options?.models.length}
						{#each options.models as m}
							<option value={m.id}>{m.id} ({m.provider})</option>
						{/each}
					{:else}
						<option value={agent.model}>{agent.model}</option>
					{/if}
				</select>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Provider</label>
				<input
					type="text"
					value={provider}
					disabled
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-muted opacity-60"
				/>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Fallback Model</label>
				<select
					bind:value={fallbackModel}
					onchange={() => {
						if (fallbackModel) {
							const m = options?.models.find((m) => m.id === fallbackModel);
							fallbackProvider = m?.provider ?? '';
							onupdate(agent.id, {
								fallback_model: fallbackModel,
								fallback_provider: fallbackProvider || undefined
							});
						} else {
							fallbackProvider = '';
							onupdate(agent.id, {
								fallback_model: undefined,
								fallback_provider: undefined
							});
						}
					}}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				>
					<option value="">None (no fallback)</option>
					{#if options?.models.length}
						{#each options.models as m}
							<option value={m.id}>{m.id} ({m.provider})</option>
						{/each}
					{/if}
				</select>
			</div>
			{#if fallbackModel}
				<div>
					<label class="text-xs t-muted block mb-1">Fallback Provider</label>
					<input
						type="text"
						value={fallbackProvider}
						disabled
						class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-muted opacity-60"
					/>
				</div>
			{/if}
			<div>
				<label class="text-xs t-muted block mb-1">System Prompt</label>
				<textarea
					bind:value={systemPrompt}
					oninput={() =>
						debouncedUpdate({ system_prompt: systemPrompt || undefined })}
					rows={4}
					placeholder="Custom system prompt for this agent..."
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary font-mono resize-y"
				></textarea>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">User Prompt Template</label>
				<textarea
					bind:value={userPromptTemplate}
					oninput={() =>
						debouncedUpdate({
							user_prompt_template: userPromptTemplate || undefined
						})}
					rows={3}
					placeholder={'Use {query} for user input...'}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary font-mono resize-y"
				></textarea>
			</div>

		{:else if activeTab === 'tools'}
			<div>
				<label class="text-xs t-muted block mb-1">Tools Enabled</label>
				<button
					onclick={() => {
						toolsEnabled = !toolsEnabled;
						onupdate(agent.id, { tools_enabled: toolsEnabled });
					}}
					class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors
						{toolsEnabled ? 'bg-emerald-600' : 'bg-gray-600'}"
				>
					<span
						class="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform
							{toolsEnabled ? 'translate-x-4' : 'translate-x-0.5'}"
					></span>
				</button>
			</div>

			{#if toolsEnabled && options}
				<div>
					<label class="text-xs t-muted block mb-1"
						>Tool Filter ({agent.tool_filter?.length ?? 0})</label
					>
					<div class="max-h-40 overflow-y-auto space-y-1">
						{#each options.tools.slice(0, 30) as tool}
							<label class="flex items-start gap-2 text-xs t-secondary cursor-pointer">
								<input
									type="checkbox"
									checked={agent.tool_filter?.includes(tool.name)}
									onchange={() => toggleTool(tool.name)}
									class="rounded mt-0.5"
								/>
								<span>
									{tool.name}
									{#if tool.description}
										<span class="block text-[10px] t-muted leading-tight">{tool.description}</span>
									{/if}
								</span>
							</label>
						{/each}
					</div>
				</div>
			{/if}

			{#if options}
				<div>
					<label class="text-xs t-muted block mb-1"
						>Skills ({agent.skills?.length ?? 0})</label
					>
					<div class="max-h-40 overflow-y-auto space-y-1">
						{#each options.skills as skill}
							<label class="flex items-start gap-2 text-xs t-secondary cursor-pointer">
								<input
									type="checkbox"
									checked={agent.skills?.includes(skill.name)}
									onchange={() => toggleSkill(skill.name)}
									class="rounded mt-0.5"
								/>
								<span>
									{skill.name}
									{#if skill.description}
										<span class="block text-[10px] t-muted leading-tight">{skill.description}</span>
									{/if}
								</span>
							</label>
						{/each}
						{#if options.skills.length === 0}
							<span class="text-xs t-muted">No skills available</span>
						{/if}
					</div>
				</div>
				<div>
					<label class="text-xs t-muted block mb-1"
						>MCP Servers ({agent.mcp_servers?.length ?? 0})</label
					>
					<div class="space-y-0.5">
						{#each options.mcp_servers as server}
							<label class="flex items-center gap-2 text-xs t-secondary cursor-pointer">
								<input
									type="checkbox"
									checked={agent.mcp_servers?.includes(server)}
									onchange={() => toggleMcp(server)}
									class="rounded"
								/>
								{server}
							</label>
						{/each}
						{#if options.mcp_servers.length === 0}
							<span class="text-xs t-muted">No MCP servers configured</span>
						{/if}
					</div>
				</div>
			{/if}

		{:else if activeTab === 'advanced'}
			<div>
				<label class="text-xs t-muted block mb-1">HITL — Require Approval</label>
				<button
					onclick={() => {
						hitlApproval = !hitlApproval;
						onupdate(agent.id, {
							hitl_config: { require_approval: hitlApproval }
						});
					}}
					class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors
						{hitlApproval ? 'bg-amber-600' : 'bg-gray-600'}"
				>
					<span
						class="inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform
							{hitlApproval ? 'translate-x-4' : 'translate-x-0.5'}"
					></span>
				</button>
				<p class="text-[10px] t-muted mt-1">Pause execution for human approval before this agent runs</p>
			</div>

			{#if options}
				<div>
					<label class="text-xs t-muted block mb-1"
						>Output Channels ({agent.output_channels?.length ?? 0})</label
					>
					<div class="space-y-0.5">
						{#each options.channels as channel}
							<label class="flex items-center gap-2 text-xs t-secondary cursor-pointer">
								<input
									type="checkbox"
									checked={agent.output_channels?.includes(channel)}
									onchange={() => toggleChannel(channel)}
									class="rounded"
								/>
								{channel}
							</label>
						{/each}
						{#if options.channels.length === 0}
							<span class="text-xs t-muted">No channels configured</span>
						{/if}
					</div>
				</div>
			{/if}

			<div>
				<label class="text-xs t-muted block mb-1">Max Tokens</label>
				<input
					type="number"
					bind:value={maxTokens}
					oninput={() =>
						debouncedUpdate({ constraints: { max_tokens: maxTokens, timeout_s: timeoutS } })}
					min={256}
					max={32768}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				/>
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Timeout (seconds)</label>
				<input
					type="number"
					bind:value={timeoutS}
					oninput={() =>
						debouncedUpdate({ constraints: { max_tokens: maxTokens, timeout_s: timeoutS } })}
					min={10}
					max={600}
					class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
				/>
			</div>

			<div class="pt-3 border-t border-theme">
				<button
					onclick={() => ondelete(agent.id)}
					class="w-full bg-red-900/40 hover:bg-red-900/60 text-red-400 text-xs py-2 rounded-lg transition"
				>
					Delete Agent
				</button>
			</div>
		{:else if activeTab === 'stats'}
			{#if agentStats}
				<div class="space-y-2">
					<div class="grid grid-cols-2 gap-2">
						<div class="surface-secondary rounded-lg p-2 text-center">
							<div class="text-lg font-bold t-primary">{agentStats.total_calls}</div>
							<div class="text-[10px] t-muted">Total Calls</div>
						</div>
						<div class="surface-secondary rounded-lg p-2 text-center">
							<div class="text-lg font-bold text-emerald-400">
								{agentStats.total_calls > 0
									? ((agentStats.succeeded / agentStats.total_calls) * 100).toFixed(0)
									: 0}%
							</div>
							<div class="text-[10px] t-muted">Success Rate</div>
						</div>
						<div class="surface-secondary rounded-lg p-2 text-center">
							<div class="text-lg font-bold t-primary">
								{(agentStats.avg_duration_ms / 1000).toFixed(1)}s
							</div>
							<div class="text-[10px] t-muted">Avg Latency</div>
						</div>
						<div class="surface-secondary rounded-lg p-2 text-center">
							<div class="text-lg font-bold text-amber-400">
								${agentStats.total_cost_usd.toFixed(4)}
							</div>
							<div class="text-[10px] t-muted">Total Cost</div>
						</div>
					</div>
					<div class="surface-secondary rounded-lg p-2 text-xs t-secondary space-y-1">
						<div class="flex justify-between">
							<span class="t-muted">Succeeded</span><span>{agentStats.succeeded}</span>
						</div>
						<div class="flex justify-between">
							<span class="t-muted">Failed</span><span class="text-red-400">{agentStats.failed}</span>
						</div>
						<div class="flex justify-between">
							<span class="t-muted">Tokens In</span><span>{agentStats.total_tokens_in.toLocaleString()}</span>
						</div>
						<div class="flex justify-between">
							<span class="t-muted">Tokens Out</span><span>{agentStats.total_tokens_out.toLocaleString()}</span>
						</div>
					</div>
				</div>
			{:else}
				<div class="text-xs t-muted text-center py-8">No stats available yet</div>
			{/if}
		{/if}
	</div>
</aside>

{#if showTestModal}
	<AgentTestModal agentId={agent.id} onclose={() => (showTestModal = false)} />
{/if}
