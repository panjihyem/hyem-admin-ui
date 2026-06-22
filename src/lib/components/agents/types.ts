import type { Node } from '@xyflow/svelte';

export interface AgentNodeData extends Record<string, unknown> {
	id: string;
	label: string;
	role: string;
	level: number;
	model: string;
	provider: string;
	childCount: number;
	toolCount: number;
	hasHitl: boolean;
}

export type AgentFlowNode = Node<AgentNodeData>;

export const LEVEL_CONFIG: Record<number, { color: string; label: string }> = {
	1: { color: 'bg-blue-600', label: 'Lead' },
	2: { color: 'bg-emerald-600', label: 'Specialist' }
};
