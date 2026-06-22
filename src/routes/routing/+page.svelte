<script lang="ts">
	import { onMount } from 'svelte';
	import { getPageData, getSmartRouterInfo, type RouterIntent } from '$lib/api';
	import { toast } from '$lib/stores/toast';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import YamlEditor from '$lib/components/YamlEditor.svelte';
	import Modal from '$lib/components/Modal.svelte';

	let routes = $state<Record<string, any>>({});
	let fallbackChain = $state<string[]>([]);
	let routerIntents = $state<RouterIntent[]>([]);

	const intentColors: Record<string, string> = {
		default: 'text-blue-400', reasoning: 'text-purple-400', coding: 'text-green-400',
		hard: 'text-red-400', fast: 'text-yellow-400', private: 't-secondary', fallback: 'text-orange-400',
	};

	onMount(async () => {
		try {
			const data = await getPageData('routing');
			routes = (data.routes as Record<string, any>) || {};
			fallbackChain = (data.fallback_chain as string[]) || [];
		} catch (e) {
			toast.error(`Failed to load routing config: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
		try {
			const info = await getSmartRouterInfo();
			routerIntents = info.intents || [];
		} catch (e) {
			toast.error(`Failed to load router state: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	});

	async function refreshRouter() {
		try {
			const info = await getSmartRouterInfo();
			routerIntents = info.intents || [];
		} catch (e) {
			toast.error(`Failed to refresh router: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	let showYamlEditor = $state(false);
	let editingFile = $state('llm_router.yaml');
</script>

<svelte:head><title>Routing — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-start justify-between">
		<div>
			<h2 class="text-2xl font-bold">Intent Routing</h2>
			<p class="text-sm t-muted mt-1">Maps query intent to model + provider.</p>
		</div>
		<div class="flex gap-2">
			<button onclick={() => { editingFile = 'llm_router.yaml'; showYamlEditor = true; }} class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">
				✏️ Edit Router YAML
			</button>
			<button onclick={() => { editingFile = 'smart_router.yaml'; showYamlEditor = true; }} class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">
				✏️ Edit Smart Router
			</button>
		</div>
	</div>

	{#if showYamlEditor}
		<Modal bind:open={showYamlEditor} title="Edit {editingFile}">
			<div class="h-[60vh]">
				<YamlEditor filename={editingFile} onclose={() => showYamlEditor = false} />
			</div>
		</Modal>
	{/if}

	<!-- Live Router State -->
	<div class="surface-primary border border-theme rounded-xl p-5">
		<div class="flex items-center justify-between mb-4">
			<h3 class="text-lg font-semibold">Live Router State</h3>
			<button onclick={refreshRouter} class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button>
		</div>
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
			{#if !routerIntents.length}
				<EmptyState icon="🗺️" title="No routing rules" description="Router rules load from smart_router.yaml." />
			{/if}
		</div>
	</div>

	<!-- Route Configuration -->
	<div class="space-y-3">
		<h3 class="text-lg font-semibold">Route Configuration</h3>
		{#each Object.entries(routes) as [name, route]}
			<div class="surface-primary border border-theme rounded-xl p-5">
				<div class="flex items-center justify-between mb-2">
					<div class="flex items-center gap-3">
						<span class="text-sm font-mono font-bold {intentColors[name] || 't-secondary'}">{name}</span>
						{#if route.triggers?.explicit_only}
							<span class="text-xs surface-secondary px-1.5 py-0.5 rounded t-muted">explicit only</span>
						{/if}
						{#if route.triggers?.auto}
							<span class="text-xs surface-secondary px-1.5 py-0.5 rounded t-muted">auto-triggered</span>
						{/if}
					</div>
					<span class="text-xs t-muted">{route.description || ''}</span>
				</div>
				<div class="flex items-center gap-4 text-sm">
					<div class="flex items-center gap-2">
						<span class="t-muted">Model:</span>
						<span class="font-mono t-secondary">{route.model}</span>
					</div>
					<div class="flex items-center gap-2">
						<span class="t-muted">Provider:</span>
						<span class="font-mono t-secondary">{route.provider}</span>
					</div>
				</div>
				{#if route.triggers?.keywords?.length}
					<div class="flex flex-wrap gap-1.5 mt-3">
						{#each route.triggers.keywords.slice(0, 15) as kw}
							<span class="text-xs surface-secondary px-2 py-0.5 rounded t-muted">{kw}</span>
						{/each}
						{#if route.triggers.keywords.length > 15}
							<span class="text-xs t-muted">+{route.triggers.keywords.length - 15} more</span>
						{/if}
					</div>
				{/if}
			</div>
		{/each}
	</div>

	<!-- Fallback chain -->
	<div class="surface-primary border border-theme rounded-xl p-5">
		<h3 class="text-lg font-semibold mb-3">Fallback Chain</h3>
		<div class="flex items-center gap-2 flex-wrap">
			{#each fallbackChain as fb, i}
				<div class="flex items-center gap-2">
					<div class="flex items-center gap-1.5">
						<span class="text-xs t-muted w-4 text-right">{i + 1}</span>
						<span class="text-sm surface-secondary px-3 py-1.5 rounded-lg font-mono">{fb}</span>
					</div>
					{#if i < fallbackChain.length - 1}
						<svg class="w-4 h-4 t-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
					{/if}
				</div>
			{/each}
		</div>
	</div>
</div>
