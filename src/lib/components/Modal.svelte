<script lang="ts">
	import { fade, scale } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	let { open = $bindable(false), title = '', children }: {
		open: boolean;
		title?: string;
		children?: Snippet;
	} = $props();

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#if open}
	<div
		transition:fade={{ duration: 150 }}
		class="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
		onclick={(e) => { if (e.target === e.currentTarget) open = false; }}
		role="dialog"
		aria-modal="true"
	>
		<div transition:scale={{ start: 0.95, duration: 200 }} class="surface-primary border border-theme rounded-2xl p-6 w-full max-w-lg">
			{#if title}
				<h3 class="text-lg font-bold mb-4">{title}</h3>
			{/if}
			{@render children?.()}
		</div>
	</div>
{/if}
