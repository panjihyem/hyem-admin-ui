<script lang="ts">
	interface GraphNode { id: string; label: string; entity_type: string; aliases?: string[]; created_at?: string; }
	interface GraphEdge { id: string; source: string; predicate: string; target: string; confidence: number; source_label: string; }

	let {
		selectedNode = $bindable<GraphNode | null>(null),
		nodeEdges,
	}: {
		selectedNode: GraphNode | null;
		nodeEdges: GraphEdge[];
	} = $props();
</script>

{#if selectedNode}
	<div class="flex-1 overflow-y-auto p-3 min-h-0">
		<div class="flex items-center justify-between mb-2">
			<p class="text-xs t-secondary uppercase tracking-wide font-medium">Node Detail</p>
			<button onclick={() => (selectedNode = null)} class="t-muted hover:t-secondary text-xs">✕</button>
		</div>
		<div class="space-y-2">
			<div>
				<p class="text-xs t-muted">Name</p>
				<p class="text-sm font-medium t-primary">{selectedNode.id}</p>
			</div>
			<div>
				<p class="text-xs t-muted">Type</p>
				<span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary">{selectedNode.entity_type}</span>
			</div>
			<div>
				<p class="text-xs t-muted mb-1">Connections ({nodeEdges.length})</p>
				<div class="space-y-1 max-h-40 overflow-y-auto">
					{#each nodeEdges as e}
						<div class="text-xs bg-gray-800/60 rounded px-2 py-1">
							<span class="text-blue-400">{e.source === selectedNode.id ? '→' : '←'}</span>
							<span class="text-yellow-400 mx-1">{e.predicate}</span>
							<span class="t-secondary">{e.source === selectedNode.id ? e.target : e.source}</span>
						</div>
					{/each}
					{#if nodeEdges.length === 0}
						<p class="text-xs t-muted italic">No connections</p>
					{/if}
				</div>
			</div>
		</div>
	</div>
{:else}
	<div class="flex-1 flex items-center justify-center p-4">
		<p class="text-xs t-muted text-center">Click a node to see details</p>
	</div>
{/if}
