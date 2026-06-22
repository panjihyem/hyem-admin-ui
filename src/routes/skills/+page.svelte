<script lang="ts">
  import { onMount } from 'svelte';
  import { marked } from 'marked';
  import DOMPurify from 'dompurify';
  import { getSkills, toggleSkill, getSkillContent } from '$lib/api';
  import type { SkillInfo } from '$lib/api';
  import SkillCard from '$lib/components/SkillCard.svelte';
  import EmptyState from '$lib/components/EmptyState.svelte';
  import Skeleton from '$lib/components/Skeleton.svelte';

  let skills = $state<SkillInfo[]>([]);
  let loading = $state(true);
  let error = $state('');
  let search = $state('');
  let activeTab = $state<'all' | 'always' | 'active' | 'disabled'>('all');

  // Drawer state
  let drawerSkill = $state<SkillInfo | null>(null);
  let drawerContent = $state('');
  let drawerLoading = $state(false);

  // Toast state
  let toast = $state('');
  let toastTimer: ReturnType<typeof setTimeout>;

  onMount(fetchSkills);

  async function fetchSkills() {
    loading = true;
    error = '';
    try {
      const data = await getSkills();
      skills = data.skills;
    } catch (e) {
      error = `Failed to load skills: ${e instanceof Error ? e.message : String(e)}`;
    } finally {
      loading = false;
    }
  }

  // Filtered skills (derived)
  let filtered = $derived((() => {
    let s = skills;
    // Tab filter
    if (activeTab === 'always') s = s.filter(sk => sk.always_active);
    else if (activeTab === 'active') s = s.filter(sk => sk.enabled && !sk.always_active);
    else if (activeTab === 'disabled') s = s.filter(sk => !sk.enabled);
    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      s = s.filter(sk =>
        sk.name.toLowerCase().includes(q) ||
        sk.description.toLowerCase().includes(q) ||
        sk.allowed_tools.some(t => t.toLowerCase().includes(q))
      );
    }
    return s;
  })());

  let tabCounts = $derived({
    all: skills.length,
    always: skills.filter(sk => sk.always_active).length,
    active: skills.filter(sk => sk.enabled && !sk.always_active).length,
    disabled: skills.filter(sk => !sk.enabled).length,
  });

  async function handleToggle(id: string, newEnabled: boolean) {
    // Optimistic update
    skills = skills.map(sk => sk.id === id ? { ...sk, enabled: newEnabled } : sk);
    try {
      await toggleSkill(id);
      showToast(`Skill ${newEnabled ? 'enabled' : 'disabled'}. Restart bot for changes to take effect.`);
    } catch (e) {
      // Revert on error
      skills = skills.map(sk => sk.id === id ? { ...sk, enabled: !newEnabled } : sk);
      showToast('Failed to toggle skill. Please try again.');
    }
  }

  async function openDrawer(skill: SkillInfo) {
    drawerSkill = skill;
    drawerContent = '';
    drawerLoading = true;
    try {
      const data = await getSkillContent(skill.id);
      const raw = marked(data.content) as string;
      drawerContent = DOMPurify.sanitize(raw);
    } catch {
      drawerContent = '<p class="text-red-400">Failed to load skill content.</p>';
    } finally {
      drawerLoading = false;
    }
  }

  function closeDrawer() {
    drawerSkill = null;
    drawerContent = '';
  }

  function showToast(msg: string) {
    toast = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toast = ''), 4000);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') closeDrawer();
  }
</script>

<svelte:window onkeydown={handleKeydown} />
<svelte:head><title>Skills — HYEM.AI Admin</title></svelte:head>

<div class="flex h-full overflow-hidden">
  <!-- Main content -->
  <div class="flex-1 overflow-y-auto p-6 min-w-0">
    <!-- Header -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-xl font-bold t-primary">Skills</h1>
        <p class="text-sm t-muted mt-0.5">AI behavior modifiers loaded from SKILL.md files</p>
      </div>
      <button
        onclick={fetchSkills}
        class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition"
      >↻ Refresh</button>
    </div>

    <!-- Search + tabs -->
    <div class="flex items-center gap-3 mb-4 flex-wrap">
      <input
        type="search"
        bind:value={search}
        placeholder="Search skills…"
        class="surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 w-64
          focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <div class="flex gap-1">
        {#each [['all','All'], ['always','Always-on'], ['active','Active'], ['disabled','Disabled']] as [tab, label]}
          <button
            onclick={() => (activeTab = tab as typeof activeTab)}
            class="text-xs px-3 py-1.5 rounded-lg border transition
              {activeTab === tab
                ? 'bg-blue-600/20 border-blue-500 text-blue-300'
                : 'border-theme t-muted hover:border-theme hover:t-secondary'}"
          >
            {label}
            <span class="ml-1 t-muted">({tabCounts[tab as keyof typeof tabCounts] ?? 0})</span>
          </button>
        {/each}
      </div>
    </div>

    <!-- Bot restart notice -->
    <div class="mb-4 p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-xs text-yellow-400">
      ⚠️ Skill changes require a bot restart to take effect.
    </div>

    <!-- Content -->
    {#if loading}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {#each Array(6) as _}
          <Skeleton variant="card" />
        {/each}
      </div>
    {:else if error}
      <div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
    {:else if filtered.length === 0}
      <EmptyState
        icon="💡"
        title="No skills found"
        description={search ? 'Try a different search term.' : 'Add SKILL.md files to the skills/ directory.'}
      />
    {:else}
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {#each filtered as skill (skill.id)}
          <SkillCard
            {skill}
            ontoggle={handleToggle}
            onclick={openDrawer}
          />
        {/each}
      </div>
    {/if}
  </div>

  <!-- Drawer (right slide-in) -->
  {#if drawerSkill}
    <!-- Backdrop -->
    <div
      class="fixed inset-0 bg-black/40 z-40 lg:hidden"
      onclick={closeDrawer}
      role="presentation"
    ></div>

    <!-- Drawer panel -->
    <aside
      class="w-96 flex-shrink-0 border-l border-theme surface-base overflow-y-auto flex flex-col z-50
        lg:relative lg:translate-x-0 fixed right-0 top-0 h-full transition-transform"
    >
      <div class="flex items-center justify-between p-4 border-b border-theme">
        <h2 class="text-sm font-semibold t-primary">{drawerSkill.name}</h2>
        <button
          onclick={closeDrawer}
          class="t-muted hover:t-secondary text-xl leading-none"
          aria-label="Close drawer"
        >×</button>
      </div>

      <div class="p-4 space-y-4 flex-1">
        <!-- Meta -->
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            {#if drawerSkill.always_active}
              <span class="text-xs px-1.5 py-0.5 rounded bg-blue-900/40 text-blue-300">🔒 always-on</span>
            {/if}
            {#if !drawerSkill.enabled}
              <span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-muted">disabled</span>
            {/if}
            <span class="text-xs t-muted">effort: {drawerSkill.effort}</span>
          </div>
          {#if drawerSkill.allowed_tools.length > 0}
            <div class="flex flex-wrap gap-1 mt-2">
              {#each drawerSkill.allowed_tools as tool}
                <span class="text-xs px-1.5 py-0.5 rounded surface-secondary border border-theme t-secondary font-mono">{tool}</span>
              {/each}
            </div>
          {/if}
          <p class="text-xs t-muted font-mono mt-2">{drawerSkill.path}</p>
        </div>

        <hr class="border-theme" />

        <!-- Content -->
        {#if drawerLoading}
          <div class="space-y-2">
            {#each Array(4) as _}
              <div class="h-4 surface-secondary rounded animate-pulse"></div>
            {/each}
          </div>
        {:else}
          <div class="prose-chat text-sm">
            {@html drawerContent}
          </div>
        {/if}
      </div>
    </aside>
  {/if}
</div>

<!-- Toast -->
{#if toast}
  <div class="fixed bottom-4 right-4 z-50 surface-secondary border border-theme rounded-xl px-4 py-3 text-sm t-primary shadow-xl max-w-sm">
    {toast}
  </div>
{/if}
