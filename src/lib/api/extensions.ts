/** Skills, plugins, tools, and MCP server endpoints. */

import { request } from './client';

// ── Skills ──

export interface SkillInfo {
	id: string;
	name: string;
	description: string;
	always_active: boolean;
	enabled: boolean;
	allowed_tools: string[];
	effort: string;
	path: string;
}

export async function getSkills(): Promise<{ skills: SkillInfo[] }> {
	return request('/skills');
}

export async function toggleSkill(id: string): Promise<{ id: string; enabled: boolean }> {
	return request(`/skills/${id}/toggle`, { method: 'PUT' });
}

export async function getSkillContent(id: string): Promise<{ id: string; content: string }> {
	return request(`/skills/${id}/content`);
}

// ── Plugins ──

export interface PluginCommand {
	name: string;
	description: string;
}

export interface PluginTool {
	name: string;
	description: string;
}

export interface PluginInfo {
	id: string;
	name: string;
	version: string;
	description: string;
	enabled: boolean;
	author: string;
	commands: PluginCommand[];
	tools: PluginTool[];
	path: string;
}

export async function getPlugins(): Promise<{ plugins: PluginInfo[] }> {
	return request('/plugins');
}

export async function togglePlugin(id: string): Promise<{ id: string; enabled: boolean }> {
	return request(`/plugins/${id}/toggle`, { method: 'PUT' });
}

// ── Tools ──

export interface ToolInfo {
	name: string;
	description: string;
	source: 'framework' | 'sidecar' | 'mcp';
	category: string;
	parameters: Record<string, unknown>;
	plugin: string;
	enabled: boolean;
}

export interface ToolsSummary {
	total: number;
	framework: number;
	sidecar: number;
	mcp: number;
}

export async function getToolsUnified(): Promise<{ tools: ToolInfo[]; summary: ToolsSummary }> {
	return request('/tools-unified');
}

// ── MCP ──

export interface MCPServer {
	id: string;
	name: string;
	enabled: boolean;
	transport: string;
	command: string;
	args: string[];
	url: string;
	env: string[];
	description: string;
}

export interface MCPTool {
	name: string;
	description: string;
	server: string;
	parameters: Record<string, unknown>;
}

export async function getMCPServers(): Promise<{ servers: MCPServer[] }> {
	return request('/mcp/servers');
}

export async function toggleMCPServer(id: string, enabled: boolean): Promise<{ id: string; enabled: boolean }> {
	return request(`/mcp/servers/${id}/toggle`, {
		method: 'PUT',
		body: JSON.stringify({ enabled }),
	});
}

export async function getMCPTools(): Promise<{ tools: MCPTool[]; count: number }> {
	return request('/mcp/tools');
}

// ── MCP Inspector ──

export interface MCPCallLog {
	timestamp: string;
	server: string;
	tool: string;
	args: string;
	result_preview: string;
	duration_ms: number;
	success: boolean;
	error?: string;
}

export async function callMCPTool(
	server: string,
	tool: string,
	args: Record<string, unknown> = {}
): Promise<{ result: string; server: string; duration_ms: number }> {
	return request('/mcp/call', {
		method: 'POST',
		body: JSON.stringify({ server, tool, args }),
	});
}

export async function getMCPLogs(): Promise<{ logs: MCPCallLog[] }> {
	return request('/mcp/logs');
}
