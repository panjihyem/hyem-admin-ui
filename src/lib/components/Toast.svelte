<script lang="ts">
	import { toast } from '$lib/stores/toast';
	import { fly } from 'svelte/transition';

	const colors: Record<string, string> = {
		ok: 'bg-green-900/90 text-green-300 border border-green-700',
		error: 'bg-red-900/90 text-red-300 border border-red-700',
		info: 'bg-blue-900/90 text-blue-300 border border-blue-700',
		success: 'bg-green-900/90 text-green-300 border border-green-700',
	};

	const icons: Record<string, string> = {
		ok: '\u2713',
		error: '\u2715',
		info: '\u2139',
		success: '\u2713',
	};
</script>

{#each $toast as t (t.id)}
	<div
		transition:fly={{ y: -20, duration: 300 }}
		class="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg flex items-center gap-2 {colors[t.type] || colors.ok}"
	>
		<span class="font-bold">{icons[t.type] || ''}</span>
		<span>{t.message}</span>
	</div>
{/each}
