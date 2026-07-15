<script lang="ts">
  import { onMount } from 'svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import GraphFilters from '$lib/components/graph/GraphFilters.svelte';
  import NodeDetailPanel from '$lib/components/graph/NodeDetailPanel.svelte';
  import PathFinder from '$lib/components/graph/PathFinder.svelte';
  import CypherQueryPanel from '$lib/components/graph/CypherQueryPanel.svelte';
  import {
    getGraphStats, getGraphNodes, getGraphEdges, runGraphQuery, findGraphPath,
    type GraphNode, type GraphEdge, type GraphStats,
  } from '$lib/api';

  // ── State ──────────────────────────────────────────────────────────────────
  let stats = $state<GraphStats | null>(null);
  let nodes = $state<GraphNode[]>([]);
  let edges = $state<GraphEdge[]>([]);
  let loadingGraph = $state(true);
  let error = $state('');

  let selectedNode = $state<GraphNode | null>(null);
  let nodeEdges = $state<GraphEdge[]>([]);

  let queryInput = $state('MATCH (e:Entity) RETURN e.name, e.entity_type LIMIT 20');
  let queryResult = $state<{ rows: unknown[][]; count: number; error?: string } | null>(null);
  let queryRunning = $state(false);
  let activeTab = $state<'graph' | 'query' | 'explorer'>('graph');

  let searchQ = $state('');
  let typeFilter = $state('');
  let nodeLimit = $state(100);

  let pathSource = $state('');
  let pathTarget = $state('');
  let pathResult = $state<{ found: boolean; path: Array<{ source: string; predicate: string; target: string }>; hop_count?: number; error?: string } | null>(null);
  let pathLoading = $state(false);

  let graphRef = $state<{ fitView: () => void; runLayout: (n: string) => void; centerOnNode: (id: string) => void } | null>(null);

  // ── Load graph data ─────────────────────────────────────────────────────────
  async function loadGraph() {
    loadingGraph = true; error = '';
    try {
      const [statsData, nodesData, edgesData] = await Promise.all([
        getGraphStats(),
        getGraphNodes({ q: searchQ || undefined, entity_type: typeFilter || undefined, limit: nodeLimit }),
        getGraphEdges({ limit: nodeLimit }),
      ]);
      stats = statsData;
      nodes = nodesData.nodes ?? [];
      edges = edgesData.edges ?? [];
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loadingGraph = false;
    }
  }

  async function handleNodeClick(node: GraphNode) {
    selectedNode = node;
    try {
      const data = await getGraphEdges({ entity: node.id, limit: 50 });
      nodeEdges = data.edges ?? [];
    } catch {
      nodeEdges = [];
    }
  }

  async function runQuery() {
    queryRunning = true; queryResult = null;
    try {
      queryResult = await runGraphQuery(queryInput);
    } catch (e) {
      queryResult = { rows: [], count: 0, error: String(e) };
    } finally {
      queryRunning = false;
    }
  }

  async function doFindPath() {
    if (!pathSource.trim() || !pathTarget.trim()) return;
    pathLoading = true; pathResult = null;
    try {
      pathResult = await findGraphPath(pathSource, pathTarget);
    } catch (e) {
      pathResult = { found: false, path: [], error: String(e) };
    } finally {
      pathLoading = false;
    }
  }

  let uniqueTypes = $derived([...new Set(nodes.map(n => n.entity_type).filter(Boolean))].sort());
  let graphUnavailable = $derived(stats?.status === 'unavailable');

  onMount(loadGraph);
</script>

<svelte:head><title>Knowledge Graph — HYEM.AI Admin</title></svelte:head>

<div class="flex flex-col h-full overflow-hidden">
  <!-- Header bar -->
  <div class="flex items-center justify-between px-5 py-3 border-b border-theme flex-shrink-0">
    <div class="flex items-center gap-3">
      <h1 class="text-base font-bold t-primary">Knowledge Graph</h1>
      {#if stats}
        <span class="text-xs px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-400">
          {stats.nodes} nodes · {stats.edges} edges
        </span>
        {#if graphUnavailable}
          <span class="text-xs text-yellow-500">⚠️ DB unavailable</span>
        {/if}
      {/if}
    </div>
    <div class="flex items-center gap-2">
      <select
        onchange={(e) => graphRef?.runLayout((e.target as HTMLSelectElement).value)}
        class="text-xs surface-secondary border border-theme t-secondary rounded px-2 py-1"
      >
        <option value="cose">Force</option>
        <option value="circle">Circle</option>
        <option value="grid">Grid</option>
        <option value="breadthfirst">Tree</option>
      </select>
      <button onclick={() => graphRef?.fitView()} class="text-xs px-2 py-1 border border-theme rounded hover:surface-secondary t-secondary transition">⊡ Fit</button>
      <button onclick={loadGraph} class="text-xs px-2 py-1 border border-theme rounded hover:surface-secondary t-secondary transition">↻</button>
    </div>
  </div>

  <!-- Tabs -->
  <div class="flex gap-1 px-5 pt-3 flex-shrink-0">
    {#each [['graph', '🕸️ Graph'], ['explorer', '🔍 Explorer'], ['query', '⚡ Cypher']] as [tab, label]}
      <button
        onclick={() => (activeTab = tab as typeof activeTab)}
        class="text-xs px-3 py-1.5 rounded-t-lg border border-b-0 transition
          {activeTab === tab ? 'border-theme surface-secondary t-primary' : 'border-transparent t-muted hover:t-secondary'}"
      >{label}</button>
    {/each}
  </div>

  <!-- Main content -->
  <div class="flex flex-1 overflow-hidden border-t border-theme min-h-0">

    {#if activeTab === 'graph'}
      <div class="flex flex-1 overflow-hidden min-h-0">
        <!-- Graph canvas -->
        <div class="flex-1 relative min-h-0">
          {#if loadingGraph}
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="t-muted text-sm animate-pulse">Loading graph…</div>
            </div>
          {:else if error}
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="text-red-400 text-sm p-4 text-center">{error}</div>
            </div>
          {:else if nodes.length === 0}
            <div class="absolute inset-0 flex items-center justify-center">
              <EmptyState
                icon="🕸️"
                title="No knowledge graph data"
                description="The knowledge graph is empty. Chat with HYEM AI to start building the graph."
              />
            </div>
          {:else}
            {#await import('$lib/components/CytoscapeGraph.svelte') then { default: CytoscapeGraph }}
              <CytoscapeGraph
                bind:this={graphRef}
                {nodes}
                {edges}
                onNodeClick={handleNodeClick}
              />
            {/await}
          {/if}
        </div>

        <!-- Right panel: filters + node detail -->
        <div class="w-64 border-l border-theme flex flex-col overflow-hidden flex-shrink-0">
          <GraphFilters
            bind:searchQ
            bind:typeFilter
            bind:nodeLimit
            {uniqueTypes}
            onApply={loadGraph}
          />
          <NodeDetailPanel
            bind:selectedNode
            {nodeEdges}
          />
        </div>
      </div>

    {:else if activeTab === 'explorer'}
      <div class="flex-1 overflow-y-auto p-5 min-h-0">
        <PathFinder
          bind:pathSource
          bind:pathTarget
          {pathResult}
          {pathLoading}
          onFind={doFindPath}
        />

        <!-- Node list -->
        <div>
          <div class="flex items-center gap-2 mb-3">
            <h3 class="text-sm font-semibold t-primary">Entities ({nodes.length})</h3>
            <input type="text" bind:value={searchQ}
              onkeydown={(e) => e.key === 'Enter' && loadGraph()}
              placeholder="Search…"
              class="ml-auto text-xs surface-secondary border border-theme t-primary rounded px-2 py-1" />
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {#each nodes as node}
              <button
                onclick={() => { handleNodeClick(node); activeTab = 'graph'; graphRef?.centerOnNode(node.id); }}
                class="surface-secondary hover:surface-hover border border-theme rounded-lg p-2 text-left transition group"
              >
                <p class="text-xs font-medium t-primary truncate">{node.id}</p>
                <p class="text-xs t-muted">{node.entity_type}</p>
              </button>
            {/each}
          </div>
        </div>
      </div>

    {:else}
      <CypherQueryPanel
        bind:queryInput
        {queryResult}
        {queryRunning}
        onRun={runQuery}
      />
    {/if}
  </div>
</div>
