<script lang="ts">
	import { onMount } from 'svelte';
	import { nodeTypeConfig, type WfNode, type NodeType, type NodeData } from './types';
	import { getToolsUnified, type ToolInfo } from '$lib/api/extensions';

	let {
		selectedNode,
		onupdate,
		ondelete,
		onclose,
	}: {
		selectedNode: WfNode;
		onupdate: (key: keyof NodeData, value: string | number) => void;
		ondelete: () => void;
		onclose: () => void;
	} = $props();

	let nodeType = $derived((selectedNode.type ?? 'trigger') as NodeType);
	let cfg = $derived(nodeTypeConfig[nodeType] ?? nodeTypeConfig.trigger);

	let availableTools = $state<ToolInfo[]>([]);

	onMount(async () => {
		try {
			const res = await getToolsUnified();
			availableTools = res.tools;
		} catch {}
	});
</script>

<aside class="w-64 flex-shrink-0 border-l border-theme flex flex-col overflow-y-auto">
	<div class="p-3 border-b border-theme flex items-center justify-between">
		<div class="flex items-center gap-2">
			<span class="w-3 h-3 rounded-full {cfg.color} inline-block"></span>
			<span class="text-sm font-semibold">{cfg.label}</span>
		</div>
		<button
			onclick={onclose}
			class="t-muted hover:t-secondary text-lg leading-none"
		>&times;</button>
	</div>

	<div class="p-3 space-y-3 flex-1">

		<!-- Common: label -->
		<div>
			<label class="block text-xs t-secondary mb-1">Label</label>
			<input
				class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
				value={selectedNode.data.label}
				oninput={(e) => onupdate('label', (e.target as HTMLInputElement).value)}
			/>
		</div>

		{#if nodeType === 'trigger'}
			<div>
				<label class="block text-xs t-secondary mb-1">Description</label>
				<input
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					value={selectedNode.data.description ?? ''}
					oninput={(e) => onupdate('description', (e.target as HTMLInputElement).value)}
				/>
			</div>

		{:else if nodeType === 'llm_call'}
			<div>
				<label class="block text-xs t-secondary mb-1">Model</label>
				<select
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					value={selectedNode.data.model ?? 'gemini-2.5-flash'}
					onchange={(e) => onupdate('model', (e.target as HTMLSelectElement).value)}
				>
					<option>gemini-2.5-flash</option>
					<option>gemini-2.0-flash</option>
					<option>gpt-4o</option>
					<option>gpt-4o-mini</option>
					<option>claude-opus-4-6</option>
					<option>claude-sonnet-4-6</option>
					<option>llama3-8b-8192</option>
					<option>mixtral-8x7b-32768</option>
				</select>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">System Prompt</label>
				<textarea
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary resize-none"
					rows="4"
					value={selectedNode.data.system_prompt ?? ''}
					oninput={(e) => onupdate('system_prompt', (e.target as HTMLTextAreaElement).value)}
				></textarea>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">Temperature: {selectedNode.data.temperature ?? 0.7}</label>
				<input
					type="range"
					min="0"
					max="1"
					step="0.05"
					class="w-full accent-blue-500"
					value={selectedNode.data.temperature ?? 0.7}
					oninput={(e) => onupdate('temperature', parseFloat((e.target as HTMLInputElement).value))}
				/>
			</div>

		{:else if nodeType === 'tool_call'}
			<div>
				<label class="block text-xs t-secondary mb-1">Tool Name</label>
				<input
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					list="tool-name-options"
					value={selectedNode.data.tool_name ?? ''}
					oninput={(e) => onupdate('tool_name', (e.target as HTMLInputElement).value)}
				/>
				<datalist id="tool-name-options">
					{#each availableTools as tool}
						<option value={tool.name}>{tool.name} - {tool.description}</option>
					{/each}
				</datalist>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">Parameters (JSON)</label>
				<textarea
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none"
					rows="4"
					value={selectedNode.data.parameters ?? '{}'}
					oninput={(e) => onupdate('parameters', (e.target as HTMLTextAreaElement).value)}
				></textarea>
			</div>

		{:else if nodeType === 'condition'}
			<div>
				<label class="block text-xs t-secondary mb-1">Condition Expression</label>
				<input
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono"
					value={selectedNode.data.condition_expression ?? ''}
					placeholder="e.g. output.score > 0.5"
					oninput={(e) => onupdate('condition_expression', (e.target as HTMLInputElement).value)}
				/>
			</div>

		{:else if nodeType === 'webhook'}
			<div>
				<label class="block text-xs t-secondary mb-1">URL</label>
				<input
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					value={selectedNode.data.url ?? ''}
					placeholder="https://..."
					oninput={(e) => onupdate('url', (e.target as HTMLInputElement).value)}
				/>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">Method</label>
				<select
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					value={selectedNode.data.method ?? 'POST'}
					onchange={(e) => onupdate('method', (e.target as HTMLSelectElement).value)}
				>
					<option>GET</option>
					<option>POST</option>
					<option>PUT</option>
					<option>PATCH</option>
					<option>DELETE</option>
				</select>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">Headers (JSON)</label>
				<textarea
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none"
					rows="3"
					value={selectedNode.data.headers ?? '{}'}
					oninput={(e) => onupdate('headers', (e.target as HTMLTextAreaElement).value)}
				></textarea>
			</div>
			<div>
				<label class="block text-xs t-secondary mb-1">Body Template</label>
				<textarea
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none"
					rows="3"
					value={selectedNode.data.body_template ?? ''}
					oninput={(e) => onupdate('body_template', (e.target as HTMLTextAreaElement).value)}
				></textarea>
			</div>

		{:else if nodeType === 'output'}
			<div>
				<label class="block text-xs t-secondary mb-1">Format</label>
				<select
					class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"
					value={selectedNode.data.format ?? 'text'}
					onchange={(e) => onupdate('format', (e.target as HTMLSelectElement).value)}
				>
					<option value="text">Text</option>
					<option value="json">JSON</option>
					<option value="markdown">Markdown</option>
				</select>
			</div>
		{/if}

		<!-- Delete node button -->
		<div class="pt-2 border-t border-theme">
			<button
				onclick={ondelete}
				class="w-full px-3 py-1.5 text-sm bg-red-900/40 hover:bg-red-900/70 text-red-400 rounded"
			>Delete Node</button>
		</div>
	</div>
</aside>
