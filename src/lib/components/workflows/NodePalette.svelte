<script lang="ts">
	import { nodeTypeConfig, nodeTypePalette, type NodeType } from './types';

	let {
		onaddnode,
	}: {
		onaddnode: (type: NodeType) => void;
	} = $props();
</script>

<div class="border-t border-theme p-2">
	<p class="text-xs t-muted mb-2 px-1">Add Node</p>
	<div class="grid grid-cols-2 gap-1">
		{#each nodeTypePalette as nt}
			{@const cfg = nodeTypeConfig[nt]}
			<button
				onclick={() => onaddnode(nt)}
				class="flex flex-col items-center gap-1 p-2 rounded-lg text-xs {cfg.color} hover:opacity-80 transition t-primary"
				title={cfg.label}
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={cfg.icon} />
				</svg>
				<span class="leading-none">{cfg.label}</span>
			</button>
		{/each}
	</div>
</div>
