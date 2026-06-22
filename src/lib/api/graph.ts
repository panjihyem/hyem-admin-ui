/** Knowledge graph query endpoints. */

import { request } from './client';

export interface GraphNode {
	id: string;
	label: string;
	entity_type: string;
	aliases?: string[];
	created_at?: string;
}

export interface GraphEdge {
	id: string;
	source: string;
	predicate: string;
	target: string;
	confidence: number;
	source_label: string;
}

export interface GraphStats {
	nodes: number;
	edges: number;
	status: string;
	error?: string;
}

export async function getGraphStats(): Promise<GraphStats> {
	return request('/graph/stats');
}

export async function getGraphNodes(
	params: { q?: string; entity_type?: string; limit?: number; offset?: number } = {}
): Promise<{ nodes: GraphNode[]; count: number }> {
	const qs = new URLSearchParams();
	if (params.q) qs.set('q', params.q);
	if (params.entity_type) qs.set('entity_type', params.entity_type);
	if (params.limit) qs.set('limit', String(params.limit));
	if (params.offset) qs.set('offset', String(params.offset));
	return request(`/graph/nodes?${qs}`);
}

export async function getGraphEdges(
	params: { entity?: string; predicate?: string; limit?: number } = {}
): Promise<{ edges: GraphEdge[]; count: number }> {
	const qs = new URLSearchParams();
	if (params.entity) qs.set('entity', params.entity);
	if (params.predicate) qs.set('predicate', params.predicate);
	if (params.limit) qs.set('limit', String(params.limit));
	return request(`/graph/edges?${qs}`);
}

export async function runGraphQuery(
	cypher: string,
	params: Record<string, unknown> = {}
): Promise<{ rows: unknown[][]; count: number; error?: string }> {
	return request('/graph/query', { method: 'POST', body: JSON.stringify({ cypher, params }) });
}

export async function findGraphPath(
	source: string,
	target: string,
	maxHops = 4
): Promise<{ found: boolean; path: Array<{ source: string; predicate: string; target: string }>; hop_count?: number; error?: string }> {
	return request(`/graph/path?source=${encodeURIComponent(source)}&target=${encodeURIComponent(target)}&max_hops=${maxHops}`);
}
