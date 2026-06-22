/** Workflow CRUD endpoints. */

import { request } from './client';

export interface WorkflowSummary {
	id: string; name: string; description: string;
	node_count: number; edge_count: number;
	created_at: string; updated_at: string;
}

export async function getWorkflows(): Promise<{ workflows: WorkflowSummary[] }> {
	return request('/workflows');
}

export async function getWorkflow(id: string): Promise<Record<string, unknown>> {
	return request(`/workflows/${id}`);
}

export async function createWorkflow(body: { name: string; description?: string; nodes?: unknown[]; edges?: unknown[] }): Promise<{ id: string; message: string }> {
	return request('/workflows', { method: 'POST', body: JSON.stringify(body) });
}

export async function updateWorkflow(id: string, body: { name: string; description?: string; nodes?: unknown[]; edges?: unknown[] }): Promise<{ id: string; message: string }> {
	return request(`/workflows/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteWorkflow(id: string): Promise<{ message: string }> {
	return request(`/workflows/${id}`, { method: 'DELETE' });
}

export interface WorkflowRunStep {
	node_id: string;
	node_type: string;
	label: string;
	duration_ms: number;
	success: boolean;
	output_preview: string;
	error?: string;
}

export interface WorkflowRunResult {
	run_id: string;
	steps: WorkflowRunStep[];
	output: string;
	duration_ms: number;
	error?: string;
}

export async function runWorkflow(id: string, input: string): Promise<WorkflowRunResult> {
	return request(`/workflows/${id}/run`, { method: 'POST', body: JSON.stringify({ input }) });
}
