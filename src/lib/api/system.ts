/** System info, chat models, logs, config editor, RBAC endpoints. */

import { request, API_BASE } from './client';

// ── Chat ──

export interface ChatModelGroup {
	provider: string;
	tier: 'cheap' | 'mid' | 'expensive';
	models: { key: string; model_id: string; name: string }[];
}

export function getChatModels(): Promise<{ providers: ChatModelGroup[] }> {
	return request('/chat/models');
}

// ── Logs ──

export interface LogEntry {
	time: string;
	level: string;
	logger: string;
	message: string;
}

export function getLogs(level: string = 'all'): Promise<LogEntry[]> {
	return request(`/logs?level=${level}`);
}

// ── Config Editor ──

export function getConfig(filename: string): Promise<{ filename: string; content: string }> {
	return request(`/config/${filename}`);
}

export async function saveConfig(filename: string, content: string): Promise<{ ok: boolean; message?: string; error?: string }> {
	const resp = await fetch(`${API_BASE}/config/${filename}`, {
		method: 'PUT',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ content }),
	});
	if (!resp.ok) {
		const text = await resp.text().catch(() => 'Save failed');
		return { ok: false, error: text };
	}
	return resp.json();
}

// ── Quick Stats ──

export interface QuickStats {
	calls_24h: number;
	avg_latency_ms: number;
	error_rate_24h: number;
	cost_24h: number;
	top_model_24h: string;
	total_audit_rows: number;
	db_size_mb: number;
}

export async function getQuickStats(): Promise<QuickStats> {
	return request('/quick-stats');
}

// ── User Management / RBAC ──

export interface RbacUser { username: string; role: string }
export interface RoleInfo { name: string; capabilities: string[] }

export async function listUsers(): Promise<{ users: RbacUser[]; total: number }> {
	return request('/users');
}

export async function setUserRole(username: string, role: string): Promise<{ ok: boolean; message?: string; error?: string }> {
	return request(`/users/${encodeURIComponent(username)}/role`, {
		method: 'POST',
		body: JSON.stringify({ role }),
	});
}

export async function removeUser(username: string): Promise<{ ok: boolean; message?: string; error?: string }> {
	return request(`/users/${encodeURIComponent(username)}`, { method: 'DELETE' });
}

export async function listRoles(): Promise<{ roles: RoleInfo[]; available_roles: string[] }> {
	return request('/users/roles');
}
