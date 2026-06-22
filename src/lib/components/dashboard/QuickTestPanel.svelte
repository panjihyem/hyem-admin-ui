<script lang="ts">
	import { testPrompt } from '$lib/api';

	let { providers }: {
		providers: { name: string; available: boolean; type: string }[];
	} = $props();

	let testProvider = $state('');
	let testModel = $state('');
	let testPromptVal = $state('Say hello in 5 words');
	let testResult = $state<{ text: string; meta: string } | null>(null);
	let testLoading = $state(false);

	// Set default provider when providers change
	$effect(() => {
		if (providers.length && !testProvider) {
			const first = providers.find(p => p.available);
			if (first) testProvider = first.name;
		}
	});

	async function runQuickTest() {
		if (!testProvider) return;
		testLoading = true;
		testResult = null;
		try {
			const r = await testPrompt(testProvider, testModel, testPromptVal);
			testResult = {
				text: r.response,
				meta: `${r.provider}/${r.model} · ${r.latency_ms}ms · ${r.tokens_in}+${r.tokens_out} tokens`
			};
		} catch (e: any) {
			testResult = { text: '', meta: `Error: ${e.message}` };
		} finally {
			testLoading = false;
		}
	}
</script>

<div class="surface-primary border border-theme rounded-xl p-5">
	<h3 class="text-lg font-semibold mb-4">Quick Test</h3>
	<form onsubmit={(e) => { e.preventDefault(); runQuickTest(); }} class="space-y-3">
		<div class="flex gap-3">
			<select bind:value={testProvider} class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-shrink-0">
				{#each providers.filter(p => p.available) as p}
					<option value={p.name}>{p.name}</option>
				{/each}
			</select>
			<input type="text" bind:value={testModel} placeholder="Model (optional)" class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-1" />
		</div>
		<div class="flex gap-3">
			<input type="text" bind:value={testPromptVal} class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-1" />
			<button type="submit" disabled={testLoading} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition flex-shrink-0">
				{testLoading ? '...' : 'Test'}
			</button>
		</div>
	</form>
	{#if testResult}
		<div class="mt-3 surface-secondary rounded-lg p-3 fade-in">
			{#if testResult.text}
				<div class="text-sm t-secondary">{testResult.text}</div>
			{/if}
			<div class="text-xs t-muted mt-1">{testResult.meta}</div>
		</div>
	{/if}
</div>
