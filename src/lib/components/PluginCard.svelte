<script lang="ts">
  import type { PluginInfo } from '$lib/api';

  interface Props {
    plugin: PluginInfo;
    ontoggle: (id: string, newEnabled: boolean) => void;
  }

  let { plugin, ontoggle }: Props = $props();

  let expanded = $state(false);
  let confirmingDisable = $state(false);

  function handleToggle() {
    if (plugin.enabled) {
      // Show warning before disabling
      const hasItems = plugin.commands.length > 0 || plugin.tools.length > 0;
      if (hasItems) {
        confirmingDisable = true;
        return;
      }
    }
    ontoggle(plugin.id, !plugin.enabled);
  }

  function confirmDisable() {
    confirmingDisable = false;
    ontoggle(plugin.id, false);
  }
</script>

<div class="surface-secondary border border-theme rounded-xl p-4 {!plugin.enabled ? 'opacity-60' : ''}">
  <!-- Header -->
  <div class="flex items-start justify-between gap-2 mb-2">
    <div class="min-w-0">
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold t-primary">{plugin.name}</span>
        <span class="text-xs t-muted">v{plugin.version}</span>
        {#if !plugin.enabled}
          <span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-muted">disabled</span>
        {/if}
      </div>
      {#if plugin.author}
        <p class="text-xs t-muted mt-0.5">by {plugin.author}</p>
      {/if}
    </div>

    <!-- Toggle -->
    <button
      onclick={handleToggle}
      class="flex-shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer
        {plugin.enabled ? 'bg-emerald-600' : 'bg-gray-600'}"
      aria-label={plugin.enabled ? 'Disable plugin' : 'Enable plugin'}
    >
      <span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
        {plugin.enabled ? 'translate-x-4' : 'translate-x-0.5'}">
      </span>
    </button>
  </div>

  <!-- Description -->
  <p class="text-xs t-secondary mb-3">{plugin.description || 'No description'}</p>

  <!-- Counts row -->
  <div class="flex items-center gap-3 text-xs mb-3">
    <span class="t-muted">{plugin.commands.length} commands</span>
    <span class="t-muted">{plugin.tools.length} tools</span>
    <button
      onclick={() => (expanded = !expanded)}
      class="ml-auto t-muted hover:t-secondary transition"
    >
      {expanded ? 'Hide ▴' : 'Show ▾'}
    </button>
  </div>

  <!-- Expanded details -->
  {#if expanded}
    <div class="border-t border-theme pt-3 space-y-3">
      {#if plugin.commands.length > 0}
        <div>
          <p class="text-xs t-muted uppercase tracking-wide mb-1.5">Commands</p>
          <div class="space-y-1">
            {#each plugin.commands as cmd}
              <div class="flex items-start gap-2">
                <span class="font-mono text-xs text-blue-400 flex-shrink-0">/{cmd.name}</span>
                <span class="text-xs t-muted {!plugin.enabled ? 'line-through' : ''}">{cmd.description}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
      {#if plugin.tools.length > 0}
        <div>
          <p class="text-xs t-muted uppercase tracking-wide mb-1.5">Tools</p>
          <div class="space-y-1">
            {#each plugin.tools as tool}
              <div class="flex items-start gap-2">
                <span class="font-mono text-xs text-emerald-400 flex-shrink-0">🔧 {tool.name}</span>
                <span class="text-xs t-muted {!plugin.enabled ? 'line-through' : ''}">{tool.description}</span>
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}

  <!-- Disable warning -->
  {#if confirmingDisable}
    <div class="mt-3 p-3 bg-orange-900/20 border border-orange-700/30 rounded-lg">
      <p class="text-xs text-orange-300 mb-2">
        ⚠️ Disabling will deregister {plugin.commands.length} command{plugin.commands.length !== 1 ? 's' : ''}
        and {plugin.tools.length} tool{plugin.tools.length !== 1 ? 's' : ''}.
        Bot restart required.
      </p>
      <div class="flex gap-2">
        <button
          onclick={() => (confirmingDisable = false)}
          class="text-xs px-2 py-1 rounded border border-gray-600 t-secondary hover:surface-tertiary transition"
        >Cancel</button>
        <button
          onclick={confirmDisable}
          class="text-xs px-2 py-1 rounded bg-orange-700 hover:bg-orange-600 t-primary transition"
        >Disable anyway</button>
      </div>
    </div>
  {/if}
</div>
