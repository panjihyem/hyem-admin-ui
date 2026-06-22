<script lang="ts">
	import { Handle, Position } from '@xyflow/svelte';
	import { LEVEL_CONFIG, type AgentNodeData } from './types';

	let { data }: { data: AgentNodeData } = $props();
	let cfg = $derived(LEVEL_CONFIG[data.level] ?? LEVEL_CONFIG[2]);
</script>

<div class="rounded-xl border border-theme surface-secondary shadow-lg min-w-[180px] p-3 cursor-pointer hover:border-blue-500/50 transition-colors">
	<div class="flex items-center gap-2 mb-1">
		<span class="text-[10px] px-1.5 py-0.5 rounded {cfg.color} text-white font-medium">{cfg.label}</span>
		<span class="text-[10px] t-muted truncate">{data.provider}</span>
	</div>
	<div class="text-sm font-semibold t-primary">{data.id}</div>
	<div class="text-xs t-muted mt-0.5 truncate max-w-[200px]">{data.role}</div>
	<div class="flex gap-3 mt-2 text-[10px] t-muted">
		{#if data.childCount > 0}<span>{data.childCount} agents</span>{/if}
		{#if data.toolCount > 0}<span>{data.toolCount} tools</span>{/if}
		{#if data.hasHitl}<span class="text-amber-400">HITL</span>{/if}
	</div>
	<div class="text-[10px] t-muted mt-1 truncate">{data.model}</div>
	<Handle type="target" position={Position.Top} />
	{#if data.level === 1}
		<Handle type="source" position={Position.Bottom} />
	{/if}
</div>
