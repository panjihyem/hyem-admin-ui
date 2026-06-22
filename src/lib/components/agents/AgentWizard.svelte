<script lang="ts">
	import type { AgentConfig, WizardSuggestion } from '$lib/api';
	import { suggestAgents } from '$lib/api';
	import Modal from '$lib/components/Modal.svelte';

	let {
		open = $bindable(false),
		onapply
	}: {
		open: boolean;
		onapply: (agents: Partial<AgentConfig>[], suggestion: WizardSuggestion) => void;
	} = $props();

	type Step = 'describe' | 'preview' | 'confirm';

	let step = $state<Step>('describe');
	let prompt = $state('');
	let loading = $state(false);
	let error = $state('');
	let suggestion = $state<WizardSuggestion | null>(null);
	let removedIndexes = $state<Set<number>>(new Set());

	function reset() {
		step = 'describe';
		prompt = '';
		loading = false;
		error = '';
		suggestion = null;
		removedIndexes = new Set();
	}

	// Reset when modal closes
	$effect(() => {
		if (!open) reset();
	});

	async function generate() {
		if (!prompt.trim() || prompt.trim().length < 10) {
			error = 'Please describe your needs in at least 10 characters.';
			return;
		}
		error = '';
		loading = true;
		try {
			const res = await suggestAgents(prompt.trim());
			suggestion = res.suggestion;
			step = 'preview';
		} catch (e) {
			error = e instanceof Error ? e.message : 'Failed to generate suggestion';
		} finally {
			loading = false;
		}
	}

	function removeAgent(index: number) {
		removedIndexes = new Set([...removedIndexes, index]);
	}

	function restoreAgent(index: number) {
		const next = new Set(removedIndexes);
		next.delete(index);
		removedIndexes = next;
	}

	let activeAgents = $derived(
		suggestion?.agents.filter((_, i) => !removedIndexes.has(i)) ?? []
	);

	function apply() {
		if (activeAgents.length === 0 || !suggestion) return;
		onapply(activeAgents, suggestion);
		open = false;
	}
</script>

<Modal bind:open title={step === 'describe' ? 'AI Agent Wizard' : step === 'preview' ? 'Review Suggestion' : 'Confirm & Apply'}>
	{#if step === 'describe'}
		<div class="space-y-4">
			<p class="text-sm t-secondary">
				Describe what you need your agent team to do. The AI will suggest an optimized
				team structure with roles, models, and tools.
			</p>
			<textarea
				bind:value={prompt}
				rows={4}
				placeholder="e.g. I need a team that can research topics on the web, write detailed reports, and review them for accuracy..."
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary resize-y"
			></textarea>
			{#if error}
				<p class="text-xs text-red-400">{error}</p>
			{/if}
			<div class="flex gap-2 justify-end">
				<button onclick={() => { open = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
					Cancel
				</button>
				<button
					onclick={generate}
					disabled={loading}
					class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg t-primary transition"
				>
					{loading ? 'Generating...' : 'Generate'}
				</button>
			</div>
		</div>

	{:else if step === 'preview' && suggestion}
		<div class="space-y-4 max-h-[60vh] overflow-y-auto">
			<div class="surface-secondary rounded-lg p-3 text-xs t-secondary">
				<span class="font-medium t-primary">AI Reasoning:</span> {suggestion.reasoning}
			</div>

			{#each suggestion.agents as agent, i}
				<div
					class="border border-theme rounded-lg p-3 transition
						{removedIndexes.has(i) ? 'opacity-40' : ''}"
				>
					<div class="flex items-center justify-between mb-2">
						<div class="flex items-center gap-2">
							<span class="text-[10px] px-1.5 py-0.5 rounded text-white font-medium
								{agent.level === 1 ? 'bg-blue-600' : 'bg-emerald-600'}">
								{agent.level === 1 ? 'Lead' : 'Specialist'}
							</span>
							<span class="text-sm font-semibold t-primary">{agent.id}</span>
						</div>
						{#if removedIndexes.has(i)}
							<button
								onclick={() => restoreAgent(i)}
								class="text-xs text-blue-400 hover:text-blue-300"
							>
								Restore
							</button>
						{:else}
							<button
								onclick={() => removeAgent(i)}
								class="text-xs text-red-400 hover:text-red-300"
							>
								Remove
							</button>
						{/if}
					</div>
					<div class="text-xs t-secondary space-y-0.5">
						<div><span class="t-muted">Role:</span> {agent.role}</div>
						<div><span class="t-muted">Model:</span> {agent.model} ({agent.provider})</div>
						{#if agent.skills && agent.skills.length > 0}
							<div><span class="t-muted">Skills:</span> {agent.skills.join(', ')}</div>
						{/if}
						{#if agent.can_spawn && agent.can_spawn.length > 0}
							<div><span class="t-muted">Spawns:</span> {agent.can_spawn.join(', ')}</div>
						{/if}
					</div>
				</div>
			{/each}

			<div class="text-xs t-muted text-center">
				{activeAgents.length} of {suggestion.agents.length} agents selected
			</div>
		</div>

		<div class="flex gap-2 justify-between mt-4">
			<button onclick={() => { step = 'describe'; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
				Back
			</button>
			<div class="flex gap-2">
				<button onclick={() => { open = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
					Cancel
				</button>
				<button
					onclick={() => { step = 'confirm'; }}
					disabled={activeAgents.length === 0}
					class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg t-primary transition"
				>
					Continue
				</button>
			</div>
		</div>

	{:else if step === 'confirm'}
		<div class="space-y-4">
			<p class="text-sm t-secondary">
				This will create <span class="font-semibold t-primary">{activeAgents.length}</span> agent{activeAgents.length !== 1 ? 's' : ''}
				and configure their hierarchy. Existing agents will not be affected.
			</p>
			<div class="surface-secondary rounded-lg p-3 space-y-1">
				{#each activeAgents as agent}
					<div class="flex items-center gap-2 text-xs">
						<span class="px-1.5 py-0.5 rounded text-white font-medium
							{agent.level === 1 ? 'bg-blue-600' : 'bg-emerald-600'}">
							{agent.level === 1 ? 'L' : 'S'}
						</span>
						<span class="t-primary font-medium">{agent.id}</span>
						<span class="t-muted">— {agent.role}</span>
					</div>
				{/each}
			</div>
			<div class="flex gap-2 justify-between">
				<button onclick={() => { step = 'preview'; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
					Back
				</button>
				<div class="flex gap-2">
					<button onclick={() => { open = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">
						Cancel
					</button>
					<button
						onclick={apply}
						class="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-500 rounded-lg t-primary transition"
					>
						Apply {activeAgents.length} Agent{activeAgents.length !== 1 ? 's' : ''}
					</button>
				</div>
			</div>
		</div>
	{/if}
</Modal>
