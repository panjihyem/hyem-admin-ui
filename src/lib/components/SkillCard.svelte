<script lang="ts">
  import type { SkillInfo } from '$lib/api';

  interface Props {
    skill: SkillInfo;
    ontoggle: (id: string, newEnabled: boolean) => void;
    onclick: (skill: SkillInfo) => void;
  }

  let { skill, ontoggle, onclick }: Props = $props();

  function handleToggle(e: Event) {
    e.stopPropagation();
    if (skill.always_active) return;
    ontoggle(skill.id, !skill.enabled);
  }

  const EFFORT_COLOR: Record<string, string> = {
    low: 'text-green-400',
    medium: 'text-yellow-400',
    high: 'text-red-400',
  };
</script>

<div
  role="button"
  tabindex="0"
  onclick={() => onclick(skill)}
  onkeydown={(e) => e.key === 'Enter' && onclick(skill)}
  class="surface-secondary border border-theme rounded-xl p-4 cursor-pointer
    hover:border-gray-600 transition-all group
    {!skill.enabled ? 'opacity-50' : ''}"
>
  <!-- Header row -->
  <div class="flex items-start justify-between gap-2 mb-2">
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-sm font-semibold t-primary truncate">{skill.name}</span>
      {#if skill.always_active}
        <span class="flex-shrink-0 text-xs px-1.5 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-700/30">
          🔒 always-on
        </span>
      {:else if !skill.enabled}
        <span class="flex-shrink-0 text-xs px-1.5 py-0.5 rounded surface-tertiary t-muted">
          disabled
        </span>
      {/if}
    </div>

    <!-- Toggle switch -->
    <button
      onclick={handleToggle}
      class="flex-shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none
        {skill.always_active ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
        {skill.enabled ? 'bg-emerald-600' : 'bg-gray-600'}"
      aria-label={skill.enabled ? 'Disable skill' : 'Enable skill'}
      title={skill.always_active ? 'Always-active skill cannot be disabled' : ''}
    >
      <span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
        {skill.enabled ? 'translate-x-4' : 'translate-x-0.5'}">
      </span>
    </button>
  </div>

  <!-- Description -->
  <p class="text-xs t-secondary line-clamp-2 mb-3">{skill.description}</p>

  <!-- Footer: effort + tools count -->
  <div class="flex items-center gap-3 text-xs">
    {#if skill.effort}
      <span class="{EFFORT_COLOR[skill.effort] ?? 't-muted'}">⚡ {skill.effort}</span>
    {/if}
    {#if skill.allowed_tools.length > 0}
      <span class="t-muted">{skill.allowed_tools.length} tools</span>
    {/if}
    <span class="t-muted ml-auto group-hover:t-muted transition">View →</span>
  </div>
</div>
