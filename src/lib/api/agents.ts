/** Agent management API — Agent Studio endpoints. */

import { request } from './client';

// ── Types ──

export interface AgentConfig {
	id: string;
	level: number;
	role: string;
	model: string;
	provider: string;
	fallback_model?: string;
	fallback_provider?: string;
	can_spawn: string[];
	skills: string[];
	tools_enabled: boolean;
	tool_filter: string[];
	system_prompt?: string;
	user_prompt_template?: string;
	mcp_servers: string[];
	hitl_config?: { require_approval: boolean };
	output_channels: string[];
	constraints?: { max_tokens?: number; timeout_s?: number };
	description?: string;
}

export interface AgentHierarchy {
	[leadId: string]: string[];
}

export interface AgentsResponse {
	agents: AgentConfig[];
	worker_to_lead: Record<string, string>;
	hierarchy: AgentHierarchy;
}

export interface NamedOption {
	name: string;
	description: string;
}

export interface AgentOptionsResponse {
	models: { id: string; provider: string }[];
	tools: NamedOption[];
	skills: NamedOption[];
	mcp_servers: string[];
	channels: string[];
}

export interface WizardSuggestion {
	agents: Partial<AgentConfig>[];
	hierarchy: AgentHierarchy;
	worker_to_lead: Record<string, string>;
	reasoning: string;
}

// ── Runtime types ──

export interface AgentTestResult {
	response: string;
	model: string;
	provider: string;
	tokens_in: number;
	tokens_out: number;
	duration_ms: number;
	cost_usd: number;
	error?: string;
}

export interface SwarmRun {
	id: string;
	query: string;
	task_count: number;
	tasks_succeeded: number;
	tasks_failed: number;
	total_tokens_in: number;
	total_tokens_out: number;
	total_cost_usd: number;
	duration_ms: number;
	status: string;
	created_at: string;
	finished_at?: string;
}

export interface SwarmTask {
	task_id: string;
	agent_id: string;
	query: string;
	model: string;
	provider: string;
	tokens_in: number;
	tokens_out: number;
	cost_usd: number;
	duration_ms: number;
	status: string;
	error?: string;
	layer_index: number;
}

export interface SwarmRunDetail extends SwarmRun {
	tasks: SwarmTask[];
}

export interface AgentStats {
	agent_id: string;
	total_calls: number;
	succeeded: number;
	failed: number;
	avg_duration_ms: number;
	total_tokens_in: number;
	total_tokens_out: number;
	total_cost_usd: number;
}

// ── API Functions ──

export async function getAgents(): Promise<AgentsResponse> {
	return request('/agents');
}

export async function getAgent(id: string): Promise<AgentConfig> {
	return request(`/agents/${id}`);
}

export async function createAgent(
	body: Omit<AgentConfig, 'id'> & { id: string }
): Promise<{ id: string; message: string }> {
	return request('/agents', { method: 'POST', body: JSON.stringify(body) });
}

export async function updateAgent(
	id: string,
	body: Partial<AgentConfig>
): Promise<{ id: string; message: string }> {
	return request(`/agents/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export async function deleteAgent(id: string): Promise<{ message: string }> {
	return request(`/agents/${id}`, { method: 'DELETE' });
}

export async function updateHierarchy(body: {
	agents: Record<string, { level: number; can_spawn: string[] }>;
	worker_to_lead: Record<string, string>;
}): Promise<{ message: string }> {
	return request('/agents/hierarchy', { method: 'PUT', body: JSON.stringify(body) });
}

export async function getAgentOptions(): Promise<AgentOptionsResponse> {
	return request('/agents/options');
}

export async function suggestAgents(
	prompt: string
): Promise<{ suggestion: WizardSuggestion }> {
	return request('/agents/wizard', { method: 'POST', body: JSON.stringify({ prompt }) });
}

export async function cloneAgent(id: string): Promise<{ id: string; message: string }> {
	return request(`/agents/clone/${id}`, { method: 'POST' });
}

// ── Runtime API ──

export async function testAgent(
	id: string,
	prompt: string,
	systemPrompt = ''
): Promise<AgentTestResult> {
	return request(`/agents/test/${id}`, {
		method: 'POST',
		body: JSON.stringify({ prompt, system_prompt: systemPrompt })
	});
}

export async function runSwarm(
	query: string,
	systemPrompt = ''
): Promise<{ response: string; swarm_used: boolean; swarm_stats?: Record<string, unknown> }> {
	return request('/agents/run', {
		method: 'POST',
		body: JSON.stringify({ query, system_prompt: systemPrompt })
	});
}

export async function getSwarmRuns(limit = 50): Promise<{ runs: SwarmRun[] }> {
	return request(`/agents/runs?limit=${limit}`);
}

export async function getSwarmRunDetail(runId: string): Promise<SwarmRunDetail> {
	return request(`/agents/runs/${runId}`);
}

export async function getAgentStats(
	agentId?: string,
	days = 30
): Promise<{ stats: AgentStats[] }> {
	const path = agentId ? `/agents/stats/${agentId}?days=${days}` : `/agents/stats?days=${days}`;
	return request(path);
}
