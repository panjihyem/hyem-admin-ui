<script lang="ts">
  import { onMount } from 'svelte';
  import { getToolsUnified } from '$lib/api';
  import type { ToolInfo, ToolsSummary } from '$lib/api';
  import EmptyState from '$lib/components/EmptyState.svelte';

  let tools = $state<ToolInfo[]>([]);
  let summary = $state<ToolsSummary>({ total: 0, framework: 0, sidecar: 0, mcp: 0 });
  let loading = $state(true);
  let error = $state('');
  let search = $state('');
  let sourceFilter = $state<'all' | 'framework' | 'sidecar' | 'mcp'>('all');
  let expandedTool = $state<string | null>(null);

  onMount(fetchTools);

  async function fetchTools() {
    loading = true; error = '';
    try {
      const data = await getToolsUnified();
      tools = data.tools;
      summary = data.summary;
    } catch (e) {
      error = `Failed to load tools: ${e instanceof Error ? e.message : String(e)}`;
    } finally {
      loading = false;
    }
  }

  let filtered = $derived.by(() => {
    let t = tools;
    if (sourceFilter !== 'all') t = t.filter(tool => tool.source === sourceFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      t = t.filter(tool =>
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q)
      );
    }
    return t;
  });

  const SOURCE_BADGE: Record<string, string> = {
    framework: 'bg-blue-900/40 text-blue-300 border-blue-700/30',
    sidecar: 'bg-purple-900/40 text-purple-300 border-purple-700/30',
    mcp: 'bg-emerald-900/40 text-emerald-300 border-emerald-700/30',
  };

  const SOURCE_LABEL: Record<string, string> = {
    framework: 'Framework',
    sidecar: 'Sidecar',
    mcp: 'MCP',
  };

  function toggleExpand(name: string) {
    expandedTool = expandedTool === name ? null : name;
  }

  function hasParams(tool: ToolInfo): boolean {
    const p = tool.parameters;
    if (!p) return false;
    const props = (p as { properties?: Record<string, unknown> }).properties;
    if (props && Object.keys(props).length > 0) return true;
    return false;
  }
</script>

<svelte:head><title>Tools — HYEM.AI Admin</title></svelte:head>

<div class="p-6 max-w-5xl mx-auto">
  <!-- Header -->
  <div class="flex items-center justify-between mb-6">
    <div>
      <h1 class="text-xl font-bold t-primary">Tools</h1>
      <p class="text-sm t-muted mt-0.5">
        {summary.total} total &middot; {summary.framework} framework &middot; {summary.sidecar} sidecar &middot; {summary.mcp} MCP
      </p>
    </div>
    <button onclick={fetchTools} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">Refresh</button>
  </div>

  <!-- Source legend -->
  <div class="flex items-center gap-3 mb-4 flex-wrap text-xs">
    <span class="px-2 py-1 rounded border bg-blue-900/40 text-blue-300 border-blue-700/30">Framework @tool</span>
    <span class="px-2 py-1 rounded border bg-purple-900/40 text-purple-300 border-purple-700/30">Sidecar (exec-injected)</span>
    <span class="px-2 py-1 rounded border bg-emerald-900/40 text-emerald-300 border-emerald-700/30">MCP</span>
  </div>

  <!-- Search + filter -->
  <div class="flex items-center gap-3 mb-4 flex-wrap">
    <input
      type="search"
      bind:value={search}
      placeholder="Search tools..."
      class="surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 w-64
        focus:outline-none focus:ring-1 focus:ring-blue-500"
    />
    <div class="flex gap-1">
      {#each [['all','All'], ['framework','Framework'], ['sidecar','Sidecar'], ['mcp','MCP']] as [src, label]}
        <button
          onclick={() => (sourceFilter = src as typeof sourceFilter)}
          class="text-xs px-3 py-1.5 rounded-lg border transition
            {sourceFilter === src
              ? 'bg-blue-600/20 border-blue-500 text-blue-300'
              : 'border-theme t-muted hover:border-theme hover:t-secondary'}"
        >{label}</button>
      {/each}
    </div>
  </div>

  <!-- Content -->
  {#if loading}
    <div class="space-y-2">
      {#each Array(8) as _}
        <div class="h-12 surface-secondary rounded-lg animate-pulse"></div>
      {/each}
    </div>
  {:else if error}
    <div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
  {:else if filtered.length === 0}
    <EmptyState icon="wrench" title="No tools found" description={search ? 'Try a different search.' : 'No tools registered yet.'} />
  {:else}
    <div class="space-y-1">
      {#each filtered as tool (tool.name)}
        <!-- Tool row -->
        <div class="bg-gray-800/60 border border-theme rounded-lg overflow-hidden">
          <button
            onclick={() => toggleExpand(tool.name)}
            class="w-full flex items-center gap-3 px-4 py-3 text-left hover:surface-secondary transition"
          >
            <!-- Source badge -->
            <span class="flex-shrink-0 text-xs px-1.5 py-0.5 rounded border {SOURCE_BADGE[tool.source] ?? ''}">
              {SOURCE_LABEL[tool.source] ?? tool.source}
            </span>
            <!-- Name -->
            <span class="font-mono text-sm t-primary font-medium flex-shrink-0">{tool.name}</span>
            <!-- Description -->
            <span class="text-xs t-muted truncate flex-1">{tool.description}</span>
            <!-- Expand indicator -->
            {#if hasParams(tool)}
              <span class="text-xs t-muted flex-shrink-0">{expandedTool === tool.name ? '▴' : '▾'} params</span>
            {/if}
          </button>

          <!-- Expanded: parameter schema -->
          {#if expandedTool === tool.name}
            <div class="border-t border-theme px-4 py-3 bg-gray-900/40">
              <div class="flex items-start gap-6">
                <!-- Meta -->
                <div class="text-xs space-y-1 flex-shrink-0">
                  <div><span class="t-muted">category:</span> <span class="t-secondary">{tool.category}</span></div>
                  {#if tool.plugin}
                    <div><span class="t-muted">plugin:</span> <span class="t-secondary font-mono">{tool.plugin}</span></div>
                  {/if}
                </div>
                <!-- Parameters schema -->
                {#if hasParams(tool)}
                  <div class="flex-1 min-w-0">
                    <p class="text-xs t-muted mb-1.5 uppercase tracking-wide">Parameters</p>
                    <div class="space-y-1">
                      {#each Object.entries(((tool.parameters as { properties?: Record<string, { type?: string; description?: string }> }).properties) ?? {}) as [pname, pschema]}
                        <div class="flex items-start gap-2 text-xs">
                          <span class="font-mono text-emerald-400 flex-shrink-0">{pname}</span>
                          <span class="t-muted">({(pschema as { type?: string }).type ?? 'any'})</span>
                          <span class="t-muted">{(pschema as { description?: string }).description ?? ''}</span>
                        </div>
                      {/each}
                    </div>
                  </div>
                {:else}
                  <span class="text-xs t-muted">No parameters</span>
                {/if}
              </div>
            </div>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
