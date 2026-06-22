<script lang="ts">
	interface Tab {
		key: string;
		label: string;
		icon?: string;
	}

	let { tabs, active = $bindable(), class: className = '' }: {
		tabs: Tab[];
		active: string;
		class?: string;
	} = $props();
</script>

<div class="flex gap-1 bg-gray-900/50 rounded-lg p-1 {className}" role="tablist">
	{#each tabs as tab}
		<button
			role="tab"
			aria-selected={active === tab.key}
			class="px-3 py-1.5 rounded-md text-sm font-medium transition-colors
				{active === tab.key
					? 'surface-tertiary t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			onclick={() => active = tab.key}
		>
			{#if tab.icon}{tab.icon} {/if}{tab.label}
		</button>
	{/each}
</div>
