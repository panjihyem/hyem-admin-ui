<script lang="ts">
	let {
		icon = '\uD83D\uDCED',
		title = 'No data yet',
		description = '',
		action = null,
		class: cls = '',
	}: {
		icon?: string;
		title?: string;
		description?: string;
		action?: { label: string; onclick: () => void } | null;
		class?: string;
	} = $props();
</script>

<div class="flex flex-col items-center justify-center py-16 text-center {cls}">
	<div class="text-5xl mb-4 opacity-40 select-none">{icon}</div>
	<h3 class="text-lg font-semibold t-secondary mb-1">{title}</h3>
	{#if description}
		<p class="text-sm t-muted max-w-sm mb-4 leading-relaxed">{description}</p>
	{/if}
	{#if action}
		<button
			onclick={action.onclick}
			class="px-4 py-2 bg-blue-600 hover:bg-blue-700 t-primary text-sm rounded-lg transition-colors font-medium"
		>
			{action.label}
		</button>
	{/if}
</div>
