<script lang="ts">
	import { SvelteFlow, Background, Controls, MiniMap, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/dist/style.css';
	import AgentNode from './AgentNode.svelte';
	import type { AgentFlowNode } from './types';

	const REPARENT_PROXIMITY = 80;

	let {
		nodes = $bindable(),
		edges = $bindable(),
		onnodeclick,
		onreparent
	}: {
		nodes: AgentFlowNode[];
		edges: Edge[];
		onnodeclick: (detail: { node: AgentFlowNode }) => void;
		onreparent?: (specialistId: string, newLeadId: string) => void;
	} = $props();

	const nodeTypes = { agentNode: AgentNode };

	function handleNodeDragStop({ targetNode }: { targetNode: AgentFlowNode | null; nodes: AgentFlowNode[]; event: MouseEvent | TouchEvent }) {
		if (!onreparent || !targetNode || targetNode.data.level !== 2) return;

		const leads = nodes.filter((n) => n.data.level === 1);
		let closestLead: AgentFlowNode | null = null;
		let closestDist = Infinity;

		for (const lead of leads) {
			const dx = targetNode.position.x - lead.position.x;
			const dy = targetNode.position.y - lead.position.y;
			const dist = Math.sqrt(dx * dx + dy * dy);
			if (dist < closestDist) {
				closestDist = dist;
				closestLead = lead;
			}
		}

		if (!closestLead || closestDist > REPARENT_PROXIMITY) return;

		// Check if already parented to this lead
		const alreadyParented = edges.some(
			(e) => e.source === closestLead!.id && e.target === targetNode.id
		);
		if (alreadyParented) return;

		onreparent(targetNode.id, closestLead.id);
	}
</script>

<div class="flex-1" style="height: 100%;">
	<SvelteFlow
		bind:nodes
		bind:edges
		{nodeTypes}
		fitView
		colorMode="dark"
		onnodeclick={onnodeclick}
		onnodedragstop={handleNodeDragStop}
		nodesDraggable={true}
		nodesConnectable={false}
	>
		<Background />
		<Controls />
		<MiniMap />
	</SvelteFlow>
</div>
