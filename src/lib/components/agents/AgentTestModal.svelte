<script lang="ts">
	import { testAgent, type AgentTestResult } from '$lib/api/agents';

	let {
		agentId,
		onclose
	}: {
		agentId: string;
		onclose: () => void;
	} = $props();

	let prompt = $state('');
	let loading = $state(false);
	let result = $state<AgentTestResult | null>(null);
	let error = $state('');

	async function runTest() {
		if (!prompt.trim()) return;
		loading = true;
		error = '';
		result = null;
		try {
			result = await testAgent(agentId, prompt);
			if (result.error) error = result.error;
		} catch (e: unknown) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			loading = false;
		}
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onclick={onclose}>
	<div
		class="surface-base border border-theme rounded-xl w-full max-w-xl max-h-[80vh] flex flex-col"
		onclick={(e) => e.stopPropagation()}
	>
		<!-- Header -->
		<div class="flex items-center justify-between p-4 border-b border-theme">
			<h3 class="text-sm font-semibold t-primary">Test Agent: {agentId}</h3>
			<button onclick={onclose} class="t-muted hover:t-primary text-lg">&times;</button>
		</div>

		<!-- Body -->
		<div class="p-4 space-y-3 flex-1 overflow-y-auto">
			<div>
				<label class="text-xs t-muted block mb-1">Prompt</label>
				<textarea
					bind:value={prompt}
					rows={3}
					placeholder="Enter a test prompt..."
					class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-xs t-primary resize-y"
					onkeydown={(e) => {
						if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) runTest();
					}}
				></textarea>
			</div>

			<button
				onclick={runTest}
				disabled={loading || !prompt.trim()}
				class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs py-2 rounded-lg transition"
			>
				{loading ? 'Running...' : 'Run Test (Ctrl+Enter)'}
			</button>

			{#if error}
				<div class="bg-red-900/30 border border-red-800 rounded-lg p-3">
					<p class="text-xs text-red-400">{error}</p>
				</div>
			{/if}

			{#if result}
				<div class="space-y-2">
					<!-- Stats -->
					<div class="flex flex-wrap gap-3 text-[10px] t-muted">
						<span>Model: <strong class="t-secondary">{result.model}</strong></span>
						<span>Provider: <strong class="t-secondary">{result.provider}</strong></span>
						<span>{result.tokens_in} in / {result.tokens_out} out</span>
						<span>{(result.duration_ms / 1000).toFixed(1)}s</span>
						<span>Cost: <strong class="t-secondary">${result.cost_usd.toFixed(4)}</strong></span>
					</div>
					<!-- Response -->
					<div class="surface-secondary border border-theme rounded-lg p-3 max-h-60 overflow-y-auto">
						<pre class="text-xs t-primary whitespace-pre-wrap break-words">{result.response}</pre>
					</div>
				</div>
			{/if}
		</div>
	</div>
</div>
