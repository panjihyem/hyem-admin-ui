<script lang="ts">
	import { SvelteFlow, Background, Controls, MiniMap, type Node, type Edge } from '@xyflow/svelte';
	import '@xyflow/svelte/dist/style.css';
	import type { WfNode } from './types';

	let {
		nodes = $bindable(),
		edges = $bindable(),
		onnodeclick,
	}: {
		nodes: WfNode[];
		edges: Edge[];
		onnodeclick: (detail: { node: Node; event: MouseEvent | TouchEvent }) => void;
	} = $props();
</script>

<div class="flex-1" style="height: 100%;">
	<SvelteFlow
		bind:nodes
		bind:edges
		fitView
		colorMode="dark"
		onnodeclick={onnodeclick}
	>
		<Background />
		<Controls />
		<MiniMap />
	</SvelteFlow>
</div>
