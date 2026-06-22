<script lang="ts">
  import { onMount } from 'svelte';
  import { getPlugins, togglePlugin } from '$lib/api';
  import type { PluginInfo } from '$lib/api';
  import PluginCard from '$lib/components/PluginCard.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';

  let plugins = $state<PluginInfo[]>([]);
  let loading = $state(true);
  let error = $state('');
  let toast = $state('');
  let toastTimer: ReturnType<typeof setTimeout>;

  onMount(fetchPlugins);

  async function fetchPlugins() {
    loading = true;
    error = '';
    try {
      const data = await getPlugins();
      plugins = data.plugins;
    } catch (e) {
      error = `Failed to load plugins: ${e instanceof Error ? e.message : String(e)}`;
    } finally {
      loading = false;
    }
  }

  async function handleToggle(id: string, newEnabled: boolean) {
    plugins = plugins.map(p => p.id === id ? { ...p, enabled: newEnabled } : p);
    try {
      await togglePlugin(id);
      showToast(`Plugin ${newEnabled ? 'enabled' : 'disabled'}. Restart bot for changes to take effect.`);
    } catch (e) {
      plugins = plugins.map(p => p.id === id ? { ...p, enabled: !newEnabled } : p);
      showToast('Failed to toggle plugin.');
    }
  }

  function showToast(msg: string) {
    toast = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ''), 4000);
  }

  let totalCommands = $derived(plugins.reduce((s, p) => s + p.commands.length, 0));
  let totalTools = $derived(plugins.reduce((s, p) => s + p.tools.length, 0));
</script>

<svelte:head><title>Plugins — HYEM.AI Admin</title></svelte:head>

<div class="p-6 max-w-4xl mx-auto">
  <!-- Header -->
  <div class="flex items-center justify-between mb-6">
    <div>
      <h1 class="text-xl font-bold t-primary">Plugins</h1>
      <p class="text-sm t-muted mt-0.5">
        {plugins.length} plugins · {totalCommands} commands · {totalTools} tools
      </p>
    </div>
    <button
      onclick={fetchPlugins}
      class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition"
    >↻ Refresh</button>
  </div>

  <!-- Bot restart notice -->
  <div class="mb-4 p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-xs text-yellow-400">
    ⚠️ Plugin changes require a bot restart to take effect.
  </div>

  <!-- Content -->
  {#if loading}
    <div class="space-y-4">
      {#each Array(4) as _}
        <Skeleton variant="card" />
      {/each}
    </div>
  {:else if error}
    <div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
  {:else if plugins.length === 0}
    <EmptyState
      icon="🧩"
      title="No plugins installed"
      description="Add plugin directories to the plugins/ folder. Each plugin needs a plugin.yaml file."
    />
  {:else}
    <div class="space-y-4">
      {#each plugins as plugin (plugin.id)}
        <PluginCard {plugin} ontoggle={handleToggle} />
      {/each}
    </div>
  {/if}
</div>

<!-- Toast -->
{#if toast}
  <div class="fixed bottom-4 right-4 z-50 surface-secondary border border-theme rounded-xl px-4 py-3 text-sm t-primary shadow-xl max-w-sm">
    {toast}
  </div>
{/if}
