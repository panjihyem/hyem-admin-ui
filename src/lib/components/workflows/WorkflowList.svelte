<script lang="ts">
	import type { WorkflowSummary } from '$lib/api';
	import type { NodeType } from './types';
	import NodePalette from './NodePalette.svelte';

	let {
		workflows,
		loadingList,
		currentId,
		onnew,
		onselect,
		ondelete,
		onaddnode,
	}: {
		workflows: WorkflowSummary[];
		loadingList: boolean;
		currentId: string | null;
		onnew: () => void;
		onselect: (id: string) => void;
		ondelete: (id: string) => void;
		onaddnode: (type: NodeType) => void;
	} = $props();

	function handleDeleteClick(e: MouseEvent, id: string) {
		e.stopPropagation();
		ondelete(id);
	}
</script>

<aside class="w-60 flex-shrink-0 border-r border-theme flex flex-col">
	<div class="p-3 border-b border-theme flex items-center justify-between">
		<h2 class="text-sm font-semibold t-secondary">Workflows</h2>
		<button
			onclick={onnew}
			class="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded t-primary"
		>+ New</button>
	</div>

	{#if loadingList}
		<div class="p-4 text-sm t-muted">Loading...</div>
	{:else if workflows.length === 0}
		<div class="p-4 text-sm t-muted text-center">No workflows yet.<br/>Click + New to create one.</div>
	{:else}
		<ul class="flex-1 overflow-y-auto p-2 space-y-1">
			{#each workflows as wf}
				<li class="group relative">
					<div
						role="button"
						tabindex="0"
						onclick={() => onselect(wf.id)}
						onkeydown={(e) => { if (e.key === 'Enter') onselect(wf.id); }}
						class="w-full text-left px-3 py-2 rounded-lg text-sm transition cursor-pointer {currentId === wf.id ? 'bg-blue-600/20 text-blue-400' : 'hover:surface-secondary t-secondary hover:t-primary'}"
					>
						<div class="flex items-center justify-between">
							<span class="truncate font-medium">{wf.name}</span>
							<button
								onclick={(e) => handleDeleteClick(e, wf.id)}
								class="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 ml-1 text-xs px-1"
								title="Delete"
							>&#10005;</button>
						</div>
						<div class="text-xs mt-0.5 opacity-60">{wf.node_count} nodes &middot; {wf.edge_count} edges</div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}

	<NodePalette onaddnode={onaddnode} />
</aside>
