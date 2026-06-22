<script lang="ts">
	import type { ChatModelGroup } from '$lib/api';
	import ModelPicker from '$lib/components/ModelPicker.svelte';
	import type { Message } from '$lib/composables/useStreamingChat';

	const MAX_TOKENS_PRESETS = [512, 1024, 2048, 4096, 8192, 32768];

	interface Props {
		open: boolean;
		providerGroups: ChatModelGroup[];
		modelsLoading: boolean;
		selectedProvider: string;
		selectedModel: string;
		systemPrompt: string;
		temperature: number;
		maxTokens: number;
		messages: Message[];
		onclose: () => void;
		onselectmodel: (provider: string, modelId: string) => void;
		onsystemprompt: (value: string) => void;
		ontemperature: (value: number) => void;
		onmaxtokens: (value: number) => void;
		onexportjson: () => void;
		onexporttxt: () => void;
	}

	let {
		open,
		providerGroups,
		modelsLoading,
		selectedProvider,
		selectedModel,
		systemPrompt,
		temperature,
		maxTokens,
		messages,
		onclose,
		onselectmodel,
		onsystemprompt,
		ontemperature,
		onmaxtokens,
		onexportjson,
		onexporttxt,
	}: Props = $props();

	let systemPromptOpen = $state(false);
</script>

<aside
	class="flex-shrink-0 border-r border-theme surface-base flex flex-col overflow-y-auto transition-all duration-200
		{open ? 'w-72' : 'w-0 overflow-hidden'}"
>
	<div class="p-4 space-y-4 min-w-[18rem]">
		<!-- Header -->
		<div class="flex items-center justify-between">
			<h2 class="text-sm font-semibold t-secondary">Settings</h2>
			<button
				onclick={onclose}
				class="t-muted hover:t-secondary text-lg leading-none"
				aria-label="Close settings"
			>×</button>
		</div>

		<!-- Model picker -->
		<div>
			<label for="model-select" class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Model</label>
			<ModelPicker
				{providerGroups}
				loading={modelsLoading}
				{selectedProvider}
				{selectedModel}
				onselect={onselectmodel}
			/>
		</div>

		<!-- System prompt -->
		<div>
			<button
				onclick={() => (systemPromptOpen = !systemPromptOpen)}
				class="flex items-center justify-between w-full text-xs t-muted uppercase tracking-wide mb-1.5 hover:t-secondary"
			>
				<span>System Prompt</span>
				<span class="text-base leading-none">{systemPromptOpen ? '▾' : '▸'}</span>
			</button>
			{#if systemPromptOpen}
				<textarea
					value={systemPrompt}
					oninput={(e) => onsystemprompt((e.currentTarget as HTMLTextAreaElement).value)}
					rows="6"
					placeholder="You are HYEM.AI, a helpful AI assistant."
					class="w-full surface-secondary border border-theme t-primary text-xs rounded-lg px-3 py-2
						focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono resize-none leading-relaxed"
				></textarea>
			{/if}
		</div>

		<!-- Temperature -->
		<div>
			<label for="temperature-range" class="text-xs t-muted uppercase tracking-wide mb-1.5 block">
				Temperature — <span class="t-secondary font-mono">{temperature.toFixed(2)}</span>
			</label>
			<input
				id="temperature-range"
				type="range"
				value={temperature}
				oninput={(e) => ontemperature(parseFloat((e.currentTarget as HTMLInputElement).value))}
				min="0" max="2" step="0.05"
				class="w-full accent-blue-500"
			/>
			<div class="flex justify-between text-xs t-muted mt-0.5">
				<span>0 Precise</span>
				<span>2 Creative</span>
			</div>
		</div>

		<!-- Max tokens -->
		<div>
			<p class="text-xs t-muted uppercase tracking-wide mb-1.5">Max Tokens</p>
			<div class="flex flex-wrap gap-1.5">
				{#each MAX_TOKENS_PRESETS as preset}
					<button
						onclick={() => onmaxtokens(preset)}
						class="px-2 py-0.5 rounded text-xs border transition
							{maxTokens === preset
								? 'bg-blue-600/30 border-blue-500 text-blue-300'
								: 'surface-secondary border-theme t-secondary hover:border-gray-600'}"
					>
						{preset >= 1000 ? (preset / 1000) + 'k' : preset}
					</button>
				{/each}
			</div>
		</div>

		<!-- Divider -->
		<hr class="border-theme" />

		<!-- Export buttons -->
		<div>
			<p class="text-xs t-muted uppercase tracking-wide mb-1.5">Export</p>
			<div class="flex gap-2">
				<button
					onclick={onexportjson}
					disabled={messages.length === 0}
					class="flex-1 text-xs py-1.5 rounded-lg border border-theme t-secondary
						hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition"
				>JSON</button>
				<button
					onclick={onexporttxt}
					disabled={messages.length === 0}
					class="flex-1 text-xs py-1.5 rounded-lg border border-theme t-secondary
						hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition"
				>TXT</button>
			</div>
		</div>
	</div>
</aside>
