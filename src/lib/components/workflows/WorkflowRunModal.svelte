<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';
	import { runWorkflow, type WorkflowRunResult, type WorkflowRunStep } from '$lib/api';

	let {
		open = $bindable(false),
		workflowId,
	}: {
		open: boolean;
		workflowId: string | null;
	} = $props();

	let input = $state('');
	let running = $state(false);
	let result = $state<WorkflowRunResult | null>(null);
	let error = $state('');

	const typeBadgeClass: Record<string, string> = {
		trigger: 'bg-purple-600/30 text-purple-300',
		llm_call: 'bg-blue-600/30 text-blue-300',
		tool_call: 'bg-amber-600/30 text-amber-300',
		condition: 'bg-cyan-600/30 text-cyan-300',
		webhook: 'bg-orange-600/30 text-orange-300',
		output: 'bg-green-600/30 text-green-300',
	};

	async function doRun() {
		if (!workflowId || running) return;
		running = true;
		error = '';
		result = null;
		try {
			result = await runWorkflow(workflowId, input);
			if (result.error) error = result.error;
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		} finally {
			running = false;
		}
	}

	function reset() {
		input = '';
		result = null;
		error = '';
		running = false;
	}

	// Reset when modal closes
	$effect(() => {
		if (!open) reset();
	});
</script>

<Modal bind:open title="Run Workflow">
	<div class="space-y-4 min-w-[28rem]">
		<!-- Input -->
		{#if !result}
			<div>
				<label class="block text-sm t-secondary mb-1">Trigger Input</label>
				<textarea
					class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary min-h-[5rem] resize-y"
					bind:value={input}
					placeholder="Enter input text for the workflow trigger..."
					disabled={running}
				></textarea>
			</div>
			{#if error}
				<div class="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded px-3 py-2">{error}</div>
			{/if}
			<div class="flex gap-2 justify-end">
				<button onclick={() => { open = false; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button>
				<button
					onclick={doRun}
					disabled={running}
					class="px-4 py-2 text-sm bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded t-primary flex items-center gap-2"
				>
					{#if running}
						<span class="inline-block w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
						Running...
					{:else}
						Run
					{/if}
				</button>
			</div>
		{:else}
			<!-- Results -->
			<div class="space-y-3">
				<!-- Summary -->
				<div class="flex items-center gap-3 text-xs t-muted">
					<span>Run <code class="font-mono">{result.run_id}</code></span>
					<span>{result.duration_ms}ms total</span>
					<span>{result.steps.length} steps</span>
				</div>

				<!-- Output -->
				<div>
					<h4 class="text-xs font-semibold t-secondary mb-1">Output</h4>
					<pre class="surface-secondary border border-theme rounded p-3 text-sm t-primary whitespace-pre-wrap max-h-40 overflow-y-auto">{result.output || '(empty)'}</pre>
				</div>

				<!-- Step trace -->
				<div>
					<h4 class="text-xs font-semibold t-secondary mb-1">Step Trace</h4>
					<div class="surface-secondary border border-theme rounded overflow-hidden">
						<table class="w-full text-xs">
							<thead>
								<tr class="border-b border-theme t-muted">
									<th class="text-left px-2 py-1.5">Node</th>
									<th class="text-left px-2 py-1.5">Type</th>
									<th class="text-right px-2 py-1.5">Time</th>
									<th class="text-center px-2 py-1.5">Status</th>
									<th class="text-left px-2 py-1.5">Preview</th>
								</tr>
							</thead>
							<tbody>
								{#each result.steps as step}
									<tr class="border-b border-theme/50 hover:surface-hover">
										<td class="px-2 py-1.5 t-primary font-medium">{step.label}</td>
										<td class="px-2 py-1.5">
											<span class="px-1.5 py-0.5 rounded text-[10px] font-medium {typeBadgeClass[step.node_type] ?? 'bg-gray-600/30 text-gray-300'}">{step.node_type}</span>
										</td>
										<td class="px-2 py-1.5 text-right t-muted font-mono">{step.duration_ms}ms</td>
										<td class="px-2 py-1.5 text-center">
											{#if step.success}
												<span class="text-green-400">&#10003;</span>
											{:else}
												<span class="text-red-400">&#10007;</span>
											{/if}
										</td>
										<td class="px-2 py-1.5 t-muted truncate max-w-[12rem]" title={step.error || step.output_preview}>
											{#if step.error}
												<span class="text-red-400">{step.error}</span>
											{:else}
												{step.output_preview}
											{/if}
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>

				{#if error}
					<div class="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded px-3 py-2">{error}</div>
				{/if}

				<div class="flex gap-2 justify-end">
					<button onclick={() => { result = null; }} class="px-4 py-2 text-sm t-secondary hover:t-primary">Run Again</button>
					<button onclick={() => { open = false; }} class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded t-primary">Close</button>
				</div>
			</div>
		{/if}
	</div>
</Modal>
