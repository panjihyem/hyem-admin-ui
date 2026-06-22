<script lang="ts">
	import { onMount } from 'svelte';
	import type { Edge } from '@xyflow/svelte';
	import {
		getAgents,
		getAgentOptions,
		createAgent,
		updateAgent,
		deleteAgent,
		updateHierarchy,
		type AgentConfig,
		type AgentHierarchy,
		type AgentOptionsResponse
	} from '$lib/api';
	import { cloneAgent } from '$lib/api/agents';
	import { toast } from '$lib/stores/toast';
	import Modal from '$lib/components/Modal.svelte';
	import AgentList from '$lib/components/agents/AgentList.svelte';
	import AgentCanvas from '$lib/components/agents/AgentCanvas.svelte';
	import AgentConfigPanel from '$lib/components/agents/AgentConfigPanel.svelte';
	import AgentWizard from '$lib/components/agents/AgentWizard.svelte';
	import AgentRunsTab from '$lib/components/agents/AgentRunsTab.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Tabs from '$lib/components/Tabs.svelte';
	import type { AgentFlowNode } from '$lib/components/agents/types';

	// ── State ──

	let agents = $state<AgentConfig[]>([]);
	let hierarchy = $state<AgentHierarchy>({});
	let options = $state<AgentOptionsResponse | null>(null);
	let loading = $state(true);
	let selectedAgentId = $state<string | null>(null);

	let nodes = $state<AgentFlowNode[]>([]);
	let edges = $state<Edge[]>([]);

	let createModalOpen = $state(false);
	let deleteModalOpen = $state(false);
	let deleteTargetId = $state<string | null>(null);
	let wizardOpen = $state(false);

	// Create form
	let newId = $state('');
	let newRole = $state('');
	let newLevel = $state(2);
	let newModel = $state('gemini-2.5-flash');
	let newProvider = $state('gemini');

	let selectedAgent = $derived(agents.find((a) => a.id === selectedAgentId) ?? null);

	let pageTab = $state<string>('studio');
	const pageTabs = [
		{ key: 'studio', label: 'Studio' },
		{ key: 'runs', label: 'Runs' }
	];

	// ── Layout ──

	const LEAD_GAP = 300;
	const CHILD_GAP = 220;
	const LEVEL1_Y = 60;
	const LEVEL2_Y = 300;

	function layoutAgents(agentList: AgentConfig[], hier: AgentHierarchy) {
		const leads = agentList.filter((a) => a.level === 1);
		const childIds = new Set(leads.flatMap((l) => l.can_spawn));
		const orphans = agentList.filter((a) => a.level === 2 && !childIds.has(a.id));

		const newNodes: AgentFlowNode[] = [];
		const newEdges: Edge[] = [];
		let leadX = 50;

		for (const lead of leads) {
			newNodes.push({
				id: lead.id,
				type: 'agentNode',
				position: { x: leadX, y: LEVEL1_Y },
				data: {
					id: lead.id,
					label: lead.id,
					role: lead.role,
					level: lead.level,
					model: lead.model,
					provider: lead.provider,
					childCount: lead.can_spawn.length,
					toolCount: lead.tool_filter?.length ?? 0,
					hasHitl: lead.hitl_config?.require_approval ?? false
				}
			});

			const children = agentList.filter((a) => lead.can_spawn.includes(a.id));
			const startX = leadX - ((children.length - 1) * CHILD_GAP) / 2;

			children.forEach((child, ci) => {
				newNodes.push({
					id: child.id,
					type: 'agentNode',
					position: { x: startX + ci * CHILD_GAP, y: LEVEL2_Y },
					data: {
						id: child.id,
						label: child.id,
						role: child.role,
						level: child.level,
						model: child.model,
						provider: child.provider,
						childCount: 0,
						toolCount: child.tool_filter?.length ?? 0,
						hasHitl: child.hitl_config?.require_approval ?? false
					}
				});
				newEdges.push({
					id: `e-${lead.id}-${child.id}`,
					source: lead.id,
					target: child.id
				});
			});

			leadX += Math.max(children.length, 1) * CHILD_GAP + LEAD_GAP - CHILD_GAP;
		}

		// Orphan level 2 agents
		orphans.forEach((orphan, i) => {
			newNodes.push({
				id: orphan.id,
				type: 'agentNode',
				position: { x: leadX + i * CHILD_GAP, y: LEVEL2_Y },
				data: {
					id: orphan.id,
					label: orphan.id,
					role: orphan.role,
					level: orphan.level,
					model: orphan.model,
					provider: orphan.provider,
					childCount: 0,
					toolCount: orphan.tool_filter?.length ?? 0,
					hasHitl: orphan.hitl_config?.require_approval ?? false
				}
			});
		});

		nodes = newNodes;
		edges = newEdges;
	}

	// ── Data Loading ──

	async function loadAll() {
		loading = true;
		try {
			const [agentsRes, optionsRes] = await Promise.all([getAgents(), getAgentOptions()]);
			agents = agentsRes.agents;
			hierarchy = agentsRes.hierarchy;
			options = optionsRes;
			layoutAgents(agents, hierarchy);
		} catch {
			toast.error('Failed to load agents');
		} finally {
			loading = false;
		}
	}

	// ── Handlers ──

	function handleNodeClick({ node }: { node: AgentFlowNode }) {
		selectedAgentId = node.id;
	}

	async function handleReparent(specialistId: string, newLeadId: string) {
		// Find current parent and remove specialist from its can_spawn
		const currentLead = agents.find((a) => a.level === 1 && a.can_spawn.includes(specialistId));
		const targetLead = agents.find((a) => a.id === newLeadId && a.level === 1);
		if (!targetLead) return;
		if (currentLead?.id === newLeadId) return;

		try {
			// Build updated hierarchy payload
			const agentsPayload: Record<string, { level: number; can_spawn: string[] }> = {};
			const workerToLead: Record<string, string> = {};

			if (currentLead) {
				agentsPayload[currentLead.id] = {
					level: 1,
					can_spawn: currentLead.can_spawn.filter((id) => id !== specialistId)
				};
			}
			agentsPayload[newLeadId] = {
				level: 1,
				can_spawn: [...targetLead.can_spawn, specialistId]
			};
			workerToLead[specialistId] = newLeadId;

			await updateHierarchy({ agents: agentsPayload, worker_to_lead: workerToLead });
			await loadAll();
			toast.ok(`Moved ${specialistId} under ${newLeadId}`);
		} catch {
			toast.error('Failed to reparent agent');
			// Re-layout to snap back to original position
			layoutAgents(agents, hierarchy);
		}
	}

	async function handleUpdate(id: string, changes: Partial<AgentConfig>) {
		try {
			await updateAgent(id, changes);
			await loadAll();
			toast.ok('Agent updated');
		} catch {
			toast.error('Failed to update agent');
		}
	}

	function openCreateModal() {
		newId = '';
		newRole = '';
		newLevel = 2;
		newModel = 'gemini-2.5-flash';
		newProvider = 'gemini';
		createModalOpen = true;
	}

	async function confirmCreate() {
		if (!newId.trim() || !newRole.trim()) return;
		try {
			await createAgent({
				id: newId.trim(),
				role: newRole.trim(),
				level: newLevel,
				model: newModel,
				provider: newProvider,
				can_spawn: [],
				skills: [],
				tools_enabled: false,
				tool_filter: [],
				mcp_servers: [],
				output_channels: []
			});
			createModalOpen = false;
			await loadAll();
			selectedAgentId = newId.trim();
			toast.ok('Agent created');
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Failed to create agent');
		}
	}

	async function handleClone(id: string) {
		try {
			const res = await cloneAgent(id);
			await loadAll();
			selectedAgentId = res.id;
			toast.ok(`Cloned as ${res.id}`);
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Failed to clone agent');
		}
	}

	function confirmDelete(id: string) {
		deleteTargetId = id;
		deleteModalOpen = true;
	}

	async function doDelete() {
		if (!deleteTargetId) return;
		try {
			await deleteAgent(deleteTargetId);
			deleteModalOpen = false;
			if (selectedAgentId === deleteTargetId) selectedAgentId = null;
			deleteTargetId = null;
			await loadAll();
			toast.ok('Agent deleted');
		} catch (e) {
			toast.error(e instanceof Error ? e.message : 'Failed to delete agent');
		}
	}

	async function handleWizardApply(suggested: Partial<AgentConfig>[], suggestion: import('$lib/api').WizardSuggestion) {
		let created = 0;
		const createdIds = new Set<string>();
		for (const agent of suggested) {
			if (!agent.id || !agent.role) continue;
			try {
				await createAgent({
					id: agent.id,
					role: agent.role,
					level: agent.level ?? 2,
					model: agent.model ?? 'gemini-2.5-flash',
					provider: agent.provider ?? 'gemini',
					can_spawn: agent.can_spawn ?? [],
					skills: agent.skills ?? [],
					tools_enabled: agent.tools_enabled ?? false,
					tool_filter: agent.tool_filter ?? [],
					mcp_servers: agent.mcp_servers ?? [],
					output_channels: agent.output_channels ?? []
				});
				created++;
				createdIds.add(agent.id);
			} catch {
				// skip duplicates silently
			}
		}

		// Wire hierarchy: update worker_to_lead mapping from wizard suggestion
		if (suggestion.worker_to_lead && Object.keys(suggestion.worker_to_lead).length > 0) {
			try {
				// Build hierarchy payload from created leads
				const agentsPayload: Record<string, { level: number; can_spawn: string[] }> = {};
				for (const agent of suggested) {
					if (agent.id && agent.level === 1 && createdIds.has(agent.id)) {
						agentsPayload[agent.id] = {
							level: 1,
							can_spawn: (agent.can_spawn ?? []).filter((c) => createdIds.has(c))
						};
					}
				}
				// Only include worker_to_lead for created agents
				const w2l: Record<string, string> = {};
				for (const [worker, lead] of Object.entries(suggestion.worker_to_lead)) {
					if (createdIds.has(lead)) {
						w2l[worker] = lead;
					}
				}
				if (Object.keys(agentsPayload).length > 0) {
					await updateHierarchy({ agents: agentsPayload, worker_to_lead: w2l });
				}
			} catch {
				// hierarchy wiring is best-effort
			}
		}

		await loadAll();
		toast.ok(`Created ${created} agent${created !== 1 ? 's' : ''}`);
	}

	// ── Lifecycle ──

	onMount(() => {
		loadAll();
	});
</script>

<!-- Create Agent Modal -->
<Modal bind:open={createModalOpen} title="New Agent">
	<div class="space-y-4">
		<div>
			<label class="block text-sm t-secondary mb-1">Agent ID</label>
			<input
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
				bind:value={newId}
				placeholder="e.g. content_writer"
			/>
			<p class="text-[10px] t-muted mt-1">Lowercase, letters/numbers/underscores, 3-49 chars</p>
		</div>
		<div>
			<label class="block text-sm t-secondary mb-1">Role</label>
			<input
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
				bind:value={newRole}
				placeholder="e.g. Creates engaging blog posts and articles"
			/>
		</div>
		<div>
			<label class="block text-sm t-secondary mb-1">Level</label>
			<select
				bind:value={newLevel}
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
			>
				<option value={1}>1 — Team Lead</option>
				<option value={2}>2 — Specialist</option>
			</select>
		</div>
		<div>
			<label class="block text-sm t-secondary mb-1">Model</label>
			<select
				bind:value={newModel}
				onchange={() => {
					const m = options?.models.find((m) => m.id === newModel);
					if (m) newProvider = m.provider;
				}}
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
			>
				{#if options?.models.length}
					{#each options.models as m}
						<option value={m.id}>{m.id} ({m.provider})</option>
					{/each}
				{:else}
					<option value="gemini-2.5-flash">gemini-2.5-flash (gemini)</option>
				{/if}
			</select>
		</div>
		<div class="flex gap-2 justify-end">
			<button onclick={() => { createModalOpen = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
				Cancel
			</button>
			<button onclick={confirmCreate} class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded-lg t-primary">
				Create
			</button>
		</div>
	</div>
</Modal>

<!-- Delete Confirm Modal -->
<Modal bind:open={deleteModalOpen} title="Delete Agent">
	<p class="text-sm t-secondary mb-4">
		Are you sure you want to delete <span class="font-semibold t-primary">{deleteTargetId}</span>? This cannot be undone.
	</p>
	<div class="flex gap-2 justify-end">
		<button onclick={() => { deleteModalOpen = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button>
		<button onclick={doDelete} class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded-lg t-primary">Delete</button>
	</div>
</Modal>

<!-- AI Wizard -->
<AgentWizard bind:open={wizardOpen} onapply={handleWizardApply} />

<!-- Page Tabs -->
<div class="flex h-full flex-col surface-primary t-primary overflow-hidden">
	<div class="px-4 pt-2 border-b border-theme flex-shrink-0">
		<Tabs tabs={pageTabs} bind:active={pageTab} />
	</div>

{#if pageTab === 'runs'}
	<AgentRunsTab />
{:else}
<!-- Studio Layout -->
<div class="flex flex-1 overflow-hidden">
	<AgentList
		{agents}
		{loading}
		{selectedAgentId}
		oncreate={openCreateModal}
		onselect={(id) => { selectedAgentId = id; }}
	/>

	<div class="flex-1 flex flex-col min-w-0">
		<!-- Toolbar -->
		<div class="flex items-center justify-between px-4 py-2 border-b border-theme">
			<div class="flex items-center gap-3">
				<h2 class="text-sm font-semibold t-primary">Agent Studio</h2>
				<span class="text-xs t-muted">
					{agents.length} agents &middot; {agents.filter((a) => a.level === 1).length} leads
				</span>
			</div>
			<div class="flex items-center gap-2">
				<button
					onclick={() => { wizardOpen = true; }}
					class="text-xs bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg transition"
				>
					AI Create Team
				</button>
				<button
					onclick={openCreateModal}
					class="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition"
				>
					+ Add Agent
				</button>
			</div>
		</div>

		<!-- Canvas or Empty State -->
		{#if !loading && agents.length === 0}
			<EmptyState
				title="No agents defined"
				description="Create your first agent or use the AI wizard to generate an optimized team."
				action={{ label: 'AI Create Team', onclick: () => { wizardOpen = true; } }}
			/>
		{:else}
			<AgentCanvas bind:nodes bind:edges onnodeclick={handleNodeClick} onreparent={handleReparent} />
		{/if}
	</div>

	{#if selectedAgent}
		<AgentConfigPanel
			agent={selectedAgent}
			{options}
			onupdate={handleUpdate}
			ondelete={confirmDelete}
			onclone={handleClone}
			onclose={() => { selectedAgentId = null; }}
		/>
	{/if}
</div>
{/if}
</div>
