<script lang="ts">
	import { onMount } from 'svelte';
	import type { Node, Edge } from '@xyflow/svelte';
	import {
		getWorkflows,
		getWorkflow,
		createWorkflow,
		updateWorkflow,
		deleteWorkflow,
		type WorkflowSummary,
	} from '$lib/api';
	import Modal from '$lib/components/Modal.svelte';
	import WorkflowRunModal from '$lib/components/workflows/WorkflowRunModal.svelte';
	import WorkflowToolbar from '$lib/components/workflows/WorkflowToolbar.svelte';
	import WorkflowList from '$lib/components/workflows/WorkflowList.svelte';
	import WorkflowCanvas from '$lib/components/workflows/WorkflowCanvas.svelte';
	import NodeConfigPanel from '$lib/components/workflows/NodeConfigPanel.svelte';
	import { nodeTypeConfig, type WfNode, type NodeType, type NodeData } from '$lib/components/workflows/types';

	// ── State ──────────────────────────────────────────────────────────────────

	let workflows = $state<WorkflowSummary[]>([]);
	let loadingList = $state(true);
	let saving = $state(false);
	let currentId = $state<string | null>(null);
	let currentName = $state('Untitled Workflow');
	let currentDescription = $state('');
	let selectedNode = $state<WfNode | null>(null);
	let toast = $state('');
	let toastError = $state(false);
	let newWfModalOpen = $state(false);
	let newWfName = $state('');
	let newWfDesc = $state('');
	let deleteModalOpen = $state(false);
	let deleteTargetId = $state<string | null>(null);
	let runModalOpen = $state(false);

	// ── Default starter graph ──────────────────────────────────────────────────

	function makeDefaultNodes(): WfNode[] {
		return [
			{ id: '1', type: 'trigger', position: { x: 100, y: 200 }, data: { label: 'Start', description: '' } },
			{ id: '2', type: 'llm_call', position: { x: 350, y: 200 }, data: { label: 'LLM Call', model: 'gemini-2.5-flash', system_prompt: 'You are a helpful assistant.', temperature: 0.7 } },
			{ id: '3', type: 'output', position: { x: 600, y: 200 }, data: { label: 'Output', format: 'text' } },
		];
	}

	function makeDefaultEdges(): Edge[] {
		return [
			{ id: 'e1-2', source: '1', target: '2' },
			{ id: 'e2-3', source: '2', target: '3' },
		];
	}

	let nodes = $state<WfNode[]>(makeDefaultNodes());
	let edges = $state<Edge[]>(makeDefaultEdges());

	// ── Toast ──────────────────────────────────────────────────────────────────

	function showToast(msg: string, error = false) {
		toast = msg;
		toastError = error;
		setTimeout(() => { toast = ''; }, 3000);
	}

	// ── Workflows CRUD ─────────────────────────────────────────────────────────

	async function loadList() {
		loadingList = true;
		try {
			const res = await getWorkflows();
			workflows = res.workflows;
		} catch { showToast('Failed to load workflows', true); }
		finally { loadingList = false; }
	}

	async function loadWorkflow(id: string) {
		try {
			const wf = await getWorkflow(id);
			currentId = id;
			currentName = (wf.name as string) ?? 'Untitled';
			currentDescription = (wf.description as string) ?? '';
			nodes = ((wf.nodes as WfNode[]) ?? makeDefaultNodes());
			edges = ((wf.edges as Edge[]) ?? makeDefaultEdges());
			selectedNode = null;
		} catch { showToast('Failed to load workflow', true); }
	}

	function newWorkflow() {
		newWfName = '';
		newWfDesc = '';
		newWfModalOpen = true;
	}

	async function confirmNewWorkflow() {
		if (!newWfName.trim()) return;
		try {
			const res = await createWorkflow({
				name: newWfName.trim(),
				description: newWfDesc.trim(),
				nodes: makeDefaultNodes() as unknown[],
				edges: makeDefaultEdges() as unknown[],
			});
			newWfModalOpen = false;
			await loadList();
			await loadWorkflow(res.id);
			showToast('Workflow created');
		} catch { showToast('Failed to create workflow', true); }
	}

	async function saveWorkflow() {
		saving = true;
		try {
			if (currentId) {
				await updateWorkflow(currentId, {
					name: currentName, description: currentDescription,
					nodes: nodes as unknown[], edges: edges as unknown[],
				});
				showToast('Workflow saved');
				await loadList();
			}
		} catch { showToast('Failed to save workflow', true); }
		finally { saving = false; }
	}

	function confirmDelete(id: string) {
		deleteTargetId = id;
		deleteModalOpen = true;
	}

	async function doDelete() {
		if (!deleteTargetId) return;
		try {
			await deleteWorkflow(deleteTargetId);
			deleteModalOpen = false;
			if (currentId === deleteTargetId) {
				currentId = null;
				currentName = 'Untitled Workflow';
				currentDescription = '';
				nodes = makeDefaultNodes();
				edges = makeDefaultEdges();
			}
			deleteTargetId = null;
			await loadList();
			showToast('Workflow deleted');
		} catch { showToast('Failed to delete workflow', true); }
	}

	// ── Export / Import ────────────────────────────────────────────────────────

	function exportJSON() {
		const payload = JSON.stringify({ name: currentName, description: currentDescription, nodes, edges }, null, 2);
		const blob = new Blob([payload], { type: 'application/json' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${currentName.replace(/\s+/g, '_')}.json`;
		a.click();
		URL.revokeObjectURL(url);
	}

	function importJSON() {
		const input = document.createElement('input');
		input.type = 'file';
		input.accept = '.json';
		input.onchange = async () => {
			const file = input.files?.[0];
			if (!file) return;
			try {
				const text = await file.text();
				const data = JSON.parse(text);
				currentName = data.name ?? 'Imported';
				currentDescription = data.description ?? '';
				nodes = data.nodes ?? makeDefaultNodes();
				edges = data.edges ?? makeDefaultEdges();
				currentId = null;
				showToast('Workflow imported — save to persist');
			} catch { showToast('Invalid JSON file', true); }
		};
		input.click();
	}

	// ── Node operations ───────────────────────────────────────────────────────

	let nextId = $state(100);

	function addNode(type: NodeType) {
		const id = String(nextId++);
		const cfg = nodeTypeConfig[type];
		const baseData: NodeData = { label: cfg.label };
		if (type === 'llm_call') Object.assign(baseData, { model: 'gemini-2.5-flash', system_prompt: '', temperature: 0.7 });
		else if (type === 'tool_call') Object.assign(baseData, { tool_name: '', parameters: '{}' });
		else if (type === 'condition') Object.assign(baseData, { condition_expression: '' });
		else if (type === 'webhook') Object.assign(baseData, { url: '', method: 'POST', headers: '{}', body_template: '' });
		else if (type === 'output') Object.assign(baseData, { format: 'text' });
		else if (type === 'trigger') Object.assign(baseData, { description: '' });
		nodes = [...nodes, { id, type, position: { x: 200 + Math.random() * 200, y: 100 + Math.random() * 200 }, data: baseData }];
	}

	function handleNodeClick({ node }: { node: Node; event: MouseEvent | TouchEvent }) {
		selectedNode = node as WfNode;
	}

	function updateSelectedNodeData(key: keyof NodeData, value: string | number) {
		if (!selectedNode) return;
		const updated = { ...selectedNode.data, [key]: value };
		selectedNode = { ...selectedNode, data: updated };
		nodes = nodes.map(n => n.id === selectedNode!.id ? { ...n, data: updated } : n);
	}

	function deleteSelectedNode() {
		if (!selectedNode) return;
		const id = selectedNode.id;
		nodes = nodes.filter(n => n.id !== id);
		edges = edges.filter(e => e.source !== id && e.target !== id);
		selectedNode = null;
	}

	// ── Lifecycle ──────────────────────────────────────────────────────────────

	onMount(() => { loadList(); });
</script>

<!-- Toast -->
{#if toast}
	<div class="fixed top-4 right-4 z-50 px-4 py-2 rounded-lg text-sm font-medium shadow-lg {toastError ? 'bg-red-600 t-primary' : 'bg-green-600 t-primary'}">
		{toast}
	</div>
{/if}

<!-- New Workflow Modal -->
<Modal bind:open={newWfModalOpen} title="New Workflow">
	<div class="space-y-4">
		<div>
			<label class="block text-sm t-secondary mb-1">Name</label>
			<input class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary" bind:value={newWfName} placeholder="My Workflow" />
		</div>
		<div>
			<label class="block text-sm t-secondary mb-1">Description</label>
			<input class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary" bind:value={newWfDesc} placeholder="Optional description" />
		</div>
		<div class="flex gap-2 justify-end">
			<button onclick={() => { newWfModalOpen = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button>
			<button onclick={confirmNewWorkflow} class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded t-primary">Create</button>
		</div>
	</div>
</Modal>

<!-- Delete Confirm Modal -->
<Modal bind:open={deleteModalOpen} title="Delete Workflow">
	<p class="text-sm t-secondary mb-4">Are you sure you want to delete this workflow? This cannot be undone.</p>
	<div class="flex gap-2 justify-end">
		<button onclick={() => { deleteModalOpen = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button>
		<button onclick={doDelete} class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded t-primary">Delete</button>
	</div>
</Modal>

<!-- Run Workflow Modal -->
<WorkflowRunModal bind:open={runModalOpen} workflowId={currentId} />

<!-- Main layout -->
<div class="flex h-full surface-primary t-primary overflow-hidden">
	<WorkflowList {workflows} {loadingList} {currentId} onnew={newWorkflow} onselect={loadWorkflow} ondelete={confirmDelete} onaddnode={addNode} />

	<div class="flex-1 flex flex-col min-w-0">
		<WorkflowToolbar bind:currentName {currentId} {saving} onsave={saveWorkflow} onrun={() => { if (currentId) runModalOpen = true; else showToast('Save the workflow first', true); }} onexport={exportJSON} onimport={importJSON} />
		<WorkflowCanvas bind:nodes bind:edges onnodeclick={handleNodeClick} />
	</div>

	{#if selectedNode}
		<NodeConfigPanel {selectedNode} onupdate={updateSelectedNodeData} ondelete={deleteSelectedNode} onclose={() => { selectedNode = null; }} />
	{/if}
</div>
