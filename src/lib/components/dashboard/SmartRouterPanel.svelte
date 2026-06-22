<script lang="ts">
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';
	import type { RouterIntent } from '$lib/api';

	let { routerIntents, loading }: {
		routerIntents: RouterIntent[];
		loading: boolean;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<div class="flex items-center justify-between mb-4">
		<h3 class="text-lg font-semibold">Smart Router</h3>
		<a href="/admin/routing" class="text-xs text-blue-400 hover:text-blue-300 transition">Configure →</a>
	</div>
	{#if loading}
		<Skeleton variant="text" lines={3} />
	{:else if routerIntents.length}
		<div class="space-y-2">
			{#each routerIntents as intent}
				<div class="bg-gray-800/50 rounded-lg px-4 py-2.5">
					<div class="flex items-center justify-between">
						<span class="text-sm font-medium text-blue-400">{intent.name}</span>
						<span class="text-xs t-muted font-mono">{intent.provider}/{intent.model}</span>
					</div>
					<div class="text-xs t-muted mt-1">Fallback: {intent.chain.join(' → ')}</div>
				</div>
			{/each}
		</div>
	{:else}
		<EmptyState icon="🗺️" title="Router not configured" description="Set up smart routing rules." action={{ label: 'Configure', onclick: () => window.location.href = '/admin/routing' }} />
	{/if}
</div>
