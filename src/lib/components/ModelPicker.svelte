<script lang="ts">
	import type { ChatModelGroup } from '$lib/api';

	const TIER_BADGE: Record<string, string> = {
		cheap: '💚',
		mid: '💛',
		expensive: '🔴',
	};

	interface Props {
		providerGroups: ChatModelGroup[];
		loading?: boolean;
		selectedProvider: string;
		selectedModel: string;
		onselect: (provider: string, modelId: string) => void;
	}

	let {
		providerGroups,
		loading = false,
		selectedProvider,
		selectedModel,
		onselect,
	}: Props = $props();

	function currentTier(): string {
		const g = providerGroups.find(g => g.provider === selectedProvider);
		return TIER_BADGE[g?.tier ?? 'mid'] ?? '💛';
	}
</script>

{#if loading}
	<div class="h-9 surface-secondary rounded-lg animate-pulse"></div>
{:else if providerGroups.length === 0}
	<p class="text-xs text-red-400">
		No providers available. Add one in <a href="/admin/providers" class="underline">Providers</a>.
	</p>
{:else}
	<select
		id="model-select"
		class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2
			focus:outline-none focus:ring-1 focus:ring-blue-500"
		value="{selectedProvider}::{selectedModel}"
		onchange={(e) => {
			const [p, m] = (e.currentTarget as HTMLSelectElement).value.split('::');
			onselect(p, m);
		}}
	>
		{#each providerGroups as group}
			<optgroup label="{TIER_BADGE[group.tier]} {group.provider}">
				{#each group.models as model}
					<option value="{group.provider}::{model.model_id}">
						{model.name || model.model_id}
					</option>
				{/each}
			</optgroup>
		{/each}
	</select>
	<p class="text-xs t-muted mt-1">
		{currentTier()} {selectedProvider} · {selectedModel}
	</p>
{/if}
