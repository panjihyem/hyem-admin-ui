import type { Node, Edge } from '@xyflow/svelte';

// Must be compatible with Record<string, unknown> for SvelteFlow's Node<T>
export interface NodeData extends Record<string, unknown> {
	label: string;
	description?: string;
	// llm_call
	model?: string;
	system_prompt?: string;
	temperature?: number;
	// tool_call
	tool_name?: string;
	parameters?: string;
	// condition
	condition_expression?: string;
	// webhook
	url?: string;
	method?: string;
	headers?: string;
	body_template?: string;
	// output
	format?: string;
}

export type WfNode = Node<NodeData>;
export type NodeType = 'trigger' | 'llm_call' | 'tool_call' | 'condition' | 'webhook' | 'output';

export const nodeTypeConfig: Record<NodeType, { label: string; color: string; icon: string }> = {
	trigger: {
		label: 'Trigger',
		color: 'bg-teal-600',
		icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
	},
	llm_call: {
		label: 'LLM Call',
		color: 'bg-blue-600',
		icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
	},
	tool_call: {
		label: 'Tool Call',
		color: 'bg-amber-600',
		icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
	},
	condition: {
		label: 'Condition',
		color: 'bg-purple-600',
		icon: 'M8 9l4-4 4 4m0 6l-4 4-4-4',
	},
	webhook: {
		label: 'Webhook',
		color: 'bg-rose-600',
		icon: 'M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9',
	},
	output: {
		label: 'Output',
		color: 'bg-gray-600',
		icon: 'M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9',
	},
};

export const nodeTypePalette: NodeType[] = ['trigger', 'llm_call', 'tool_call', 'condition', 'webhook', 'output'];
