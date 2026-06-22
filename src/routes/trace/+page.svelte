<script lang="ts">
  import { onMount } from 'svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import { getTraceList, getTrace, type TraceRecord, type TraceDetail, type TraceStep } from '$lib/api';
  import { toast } from '$lib/stores/toast';

  // ── State ──────────────────────────────────────────────────────────────────
  let traces = $state<TraceRecord[]>([]);
  let selectedTrace = $state<TraceDetail | null>(null);
  let loadingList = $state(true);
  let loadingDetail = $state(false);
  let listError = $state('');
  let selectedId = $state<number | null>(null);

  // ── Colors per step type ───────────────────────────────────────────────────
  const STEP_COLORS: Record<string, string> = {
    routing:     '#60a5fa',  // blue
    llm_call:    '#34d399',  // emerald
    tool_call:   '#f59e0b',  // amber
    postprocess: '#94a3b8',  // slate
    error:       '#f87171',  // red
  };

  function stepColor(type: string): string {
    return STEP_COLORS[type] ?? '#6b7280';
  }

  // ── Data loading ───────────────────────────────────────────────────────────
  async function loadTraceList() {
    loadingList = true; listError = '';
    try {
      const data = await getTraceList(50);
      traces = data.traces ?? [];
    } catch (e) {
      listError = e instanceof Error ? e.message : String(e);
    } finally {
      loadingList = false;
    }
  }

  async function loadTrace(id: number) {
    selectedId = id;
    loadingDetail = true;
    selectedTrace = null;
    try {
      selectedTrace = await getTrace(id);
    } catch (e) {
      selectedTrace = null;
      toast.error(`Failed to load trace: ${e instanceof Error ? e.message : 'Unknown error'}`);
    } finally {
      loadingDetail = false;
    }
  }

  // ── Waterfall calculations ──────────────────────────────────────────────────
  function waterfallBars(steps: TraceStep[], totalMs: number) {
    const total = totalMs || 1;
    return steps.map(s => ({
      ...s,
      leftPct: Math.min(100, (s.start_offset_ms / total) * 100),
      widthPct: Math.max(0.5, Math.min(100 - (s.start_offset_ms / total) * 100, (s.duration_ms / total) * 100)),
      color: stepColor(s.step_type),
    }));
  }

  // ── Formatting ─────────────────────────────────────────────────────────────
  function fmtMs(ms: number): string {
    if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
    return `${Math.round(ms)}ms`;
  }

  function fmtTs(ts: string): string {
    try { return new Date(ts).toLocaleString(); } catch { return ts; }
  }

  function fmtCost(usd: number): string {
    if (!usd) return '$0.000000';
    return `$${usd.toFixed(6)}`;
  }

  onMount(loadTraceList);
</script>

<svelte:head><title>Trace Viewer — HYEM.AI Admin</title></svelte:head>

<div class="flex h-full overflow-hidden">
  <!-- Left: trace list -->
  <div class="w-72 border-r border-theme flex flex-col flex-shrink-0 overflow-hidden">
    <div class="p-4 border-b border-theme flex items-center justify-between">
      <h2 class="text-sm font-bold t-primary">Recent Traces</h2>
      <button onclick={loadTraceList} class="t-muted hover:t-secondary text-xs transition">↻</button>
    </div>

    <div class="flex-1 overflow-y-auto">
      {#if loadingList}
        <div class="p-3 space-y-2">
          {#each Array(5) as _}<Skeleton variant="card" />{/each}
        </div>
      {:else if listError}
        <p class="text-xs text-red-400 p-4">{listError}</p>
      {:else if traces.length === 0}
        <EmptyState icon="🔍" title="No traces yet" description="Chat interactions will appear here." />
      {:else}
        {#each traces as trace}
          <button
            onclick={() => loadTrace(trace.id)}
            class="w-full text-left px-4 py-3 border-b border-theme hover:bg-gray-800/50 transition
              {selectedId === trace.id ? 'bg-blue-900/20 border-l-2 border-l-blue-500' : ''}"
          >
            <div class="flex items-center gap-2 mb-0.5">
              <span class="w-2 h-2 rounded-full flex-shrink-0 {trace.success ? 'bg-emerald-500' : 'bg-red-500'}"></span>
              <span class="text-xs t-secondary truncate">{trace.query || '(empty query)'}</span>
            </div>
            <div class="flex items-center gap-2 ml-4">
              {#if trace.intent}
                <span class="text-xs text-blue-500">{trace.intent}</span>
              {/if}
              <span class="text-xs t-muted">{fmtMs(trace.duration_ms)}</span>
              {#if trace.tool_name}
                <span class="text-xs text-amber-600">🔧 {trace.tool_name}</span>
              {/if}
            </div>
            <div class="text-xs t-muted ml-4 mt-0.5">{fmtTs(trace.timestamp)}</div>
          </button>
        {/each}
      {/if}
    </div>
  </div>

  <!-- Right: trace detail -->
  <div class="flex-1 overflow-y-auto min-w-0">
    {#if !selectedId}
      <div class="flex h-full items-center justify-center">
        <EmptyState
          icon="📊"
          title="Select a trace"
          description="Click any interaction on the left to see its waterfall breakdown."
        />
      </div>

    {:else if loadingDetail}
      <div class="p-6 space-y-4">
        <Skeleton variant="card" lines={2} />
        <Skeleton variant="card" lines={6} />
      </div>

    {:else if selectedTrace}
      <div class="p-6 max-w-4xl">
        <!-- Header -->
        <div class="flex items-center gap-3 mb-6">
          <span class="w-3 h-3 rounded-full {selectedTrace.success ? 'bg-emerald-500' : 'bg-red-500'}"></span>
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium t-primary truncate">{selectedTrace.query || '(no query)'}</p>
            <p class="text-xs t-muted">{fmtTs(selectedTrace.timestamp)}</p>
          </div>
          <div class="text-right flex-shrink-0">
            <p class="text-lg font-mono font-bold t-primary">{fmtMs(selectedTrace.duration_ms)}</p>
            <p class="text-xs t-muted">total duration</p>
          </div>
        </div>

        <!-- Summary stats -->
        <div class="grid grid-cols-5 gap-3 mb-6">
          {#each [
            { label: 'Intent', value: selectedTrace.intent || '—' },
            { label: 'Model', value: selectedTrace.model || '—' },
            { label: 'Provider', value: selectedTrace.provider || '—' },
            { label: 'Tokens', value: `${(selectedTrace.tokens_in || 0) + (selectedTrace.tokens_out || 0)}` },
            { label: 'Cost', value: fmtCost(selectedTrace.cost_usd) },
          ] as stat}
            <div class="surface-secondary rounded-lg p-3 text-center">
              <p class="text-xs t-muted mb-0.5">{stat.label}</p>
              <p class="text-xs font-medium t-primary truncate" title={stat.value}>{stat.value}</p>
            </div>
          {/each}
        </div>

        {#if selectedTrace.reconstructed}
          <div class="text-xs text-yellow-600/80 bg-yellow-900/10 border border-yellow-800/20 rounded-lg px-3 py-2 mb-5">
            ⚠️ Approximate trace — reconstructed from audit record. Real-time instrumentation not available for this interaction.
          </div>
        {/if}

        <!-- Waterfall chart -->
        <div class="surface-secondary rounded-xl p-4 mb-5">
          <h3 class="text-xs font-semibold t-secondary uppercase tracking-wide mb-4">Waterfall</h3>

          <!-- Time axis labels -->
          <div class="flex justify-between text-xs t-muted mb-2 px-1">
            <span>0ms</span>
            <span>{fmtMs(selectedTrace.duration_ms / 2)}</span>
            <span>{fmtMs(selectedTrace.duration_ms)}</span>
          </div>

          <!-- Steps -->
          <div class="space-y-2">
            {#each waterfallBars(selectedTrace.steps, selectedTrace.duration_ms) as bar}
              <div class="flex items-center gap-2 group">
                <!-- Step label -->
                <div class="w-36 flex-shrink-0 text-xs t-secondary truncate text-right pr-2" title={bar.label}>
                  {bar.label}
                </div>

                <!-- Bar track -->
                <div class="flex-1 relative h-6 surface-primary rounded overflow-hidden">
                  <div
                    class="absolute top-0 h-full rounded transition-all"
                    style="left: {bar.leftPct}%; width: {bar.widthPct}%; background: {bar.color}; opacity: {bar.success ? 0.85 : 0.5};"
                  ></div>
                  <!-- Error indicator -->
                  {#if !bar.success}
                    <div class="absolute inset-0 flex items-center justify-end pr-1">
                      <span class="text-red-400 text-xs">✕</span>
                    </div>
                  {/if}
                </div>

                <!-- Duration label -->
                <div class="w-16 flex-shrink-0 text-xs t-muted font-mono">
                  {fmtMs(bar.duration_ms)}
                </div>
              </div>
            {/each}
          </div>
        </div>

        <!-- Step detail table -->
        <div class="surface-secondary rounded-xl overflow-hidden">
          <div class="px-4 py-3 border-b border-theme">
            <h3 class="text-xs font-semibold t-secondary uppercase tracking-wide">Step Details</h3>
          </div>
          <table class="w-full text-xs">
            <thead>
              <tr class="t-muted border-b border-theme">
                <th class="text-left px-4 py-2 font-medium">#</th>
                <th class="text-left px-4 py-2 font-medium">Type</th>
                <th class="text-left px-4 py-2 font-medium">Label</th>
                <th class="text-right px-4 py-2 font-medium">Start</th>
                <th class="text-right px-4 py-2 font-medium">Duration</th>
                <th class="text-right px-4 py-2 font-medium">Tokens</th>
                <th class="text-center px-4 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {#each selectedTrace.steps as step}
                <tr class="border-b border-theme hover:surface-hover/30 transition">
                  <td class="px-4 py-2 t-muted">{step.step_index + 1}</td>
                  <td class="px-4 py-2">
                    <span class="px-1.5 py-0.5 rounded text-xs font-medium"
                      style="background: {stepColor(step.step_type)}20; color: {stepColor(step.step_type)}">
                      {step.step_type}
                    </span>
                  </td>
                  <td class="px-4 py-2 t-secondary max-w-xs truncate">{step.label}</td>
                  <td class="px-4 py-2 text-right t-muted font-mono">{fmtMs(step.start_offset_ms)}</td>
                  <td class="px-4 py-2 text-right font-mono t-secondary">{fmtMs(step.duration_ms)}</td>
                  <td class="px-4 py-2 text-right t-muted">
                    {#if step.tokens_in || step.tokens_out}
                      <span title="in: {step.tokens_in}, out: {step.tokens_out}">{step.tokens_in + step.tokens_out}</span>
                    {:else}
                      <span class="t-muted">—</span>
                    {/if}
                  </td>
                  <td class="px-4 py-2 text-center">
                    {#if step.success}
                      <span class="text-emerald-500">✓</span>
                    {:else}
                      <span class="text-red-500" title={step.error}>✕</span>
                    {/if}
                  </td>
                </tr>
                {#if step.tool_args && step.tool_args !== '{}' && step.tool_args !== ''}
                  <tr class="border-b border-theme bg-gray-900/30">
                    <td colspan={7} class="px-12 py-1.5">
                      <span class="t-muted mr-2">args:</span>
                      <code class="text-xs text-amber-400/70">{step.tool_args.slice(0, 200)}</code>
                    </td>
                  </tr>
                {/if}
                {#if step.error}
                  <tr class="border-b border-theme bg-red-900/10">
                    <td colspan={7} class="px-12 py-1.5">
                      <span class="t-muted mr-2">error:</span>
                      <code class="text-xs text-red-400/70">{step.error.slice(0, 200)}</code>
                    </td>
                  </tr>
                {/if}
              {/each}
            </tbody>
          </table>
        </div>

        <!-- Token breakdown -->
        {#if selectedTrace.tokens_in || selectedTrace.tokens_out}
          <div class="surface-secondary rounded-xl p-4 mt-5">
            <h3 class="text-xs font-semibold t-secondary uppercase tracking-wide mb-3">Token Breakdown</h3>
            <div class="flex gap-4">
              <div class="flex-1">
                <div class="flex justify-between text-xs t-muted mb-1">
                  <span>Input tokens</span>
                  <span class="font-mono">{(selectedTrace.tokens_in || 0).toLocaleString()}</span>
                </div>
                <div class="h-2 surface-primary rounded-full overflow-hidden">
                  <div class="h-full bg-blue-500 rounded-full"
                    style="width: {((selectedTrace.tokens_in || 0) + (selectedTrace.tokens_out || 0)) > 0 ? ((selectedTrace.tokens_in || 0) / ((selectedTrace.tokens_in || 0) + (selectedTrace.tokens_out || 0)) * 100).toFixed(1) : 0}%">
                  </div>
                </div>
              </div>
              <div class="flex-1">
                <div class="flex justify-between text-xs t-muted mb-1">
                  <span>Output tokens</span>
                  <span class="font-mono">{(selectedTrace.tokens_out || 0).toLocaleString()}</span>
                </div>
                <div class="h-2 surface-primary rounded-full overflow-hidden">
                  <div class="h-full bg-emerald-500 rounded-full"
                    style="width: {((selectedTrace.tokens_in || 0) + (selectedTrace.tokens_out || 0)) > 0 ? ((selectedTrace.tokens_out || 0) / ((selectedTrace.tokens_in || 0) + (selectedTrace.tokens_out || 0)) * 100).toFixed(1) : 0}%">
                  </div>
                </div>
              </div>
            </div>
          </div>
        {/if}
      </div>
    {:else}
      <div class="flex h-full items-center justify-center">
        <p class="text-sm text-red-400">Failed to load trace</p>
      </div>
    {/if}
  </div>
</div>
