/** Audit log, trace viewer, sessions, and retention endpoints. */

import { request } from './client';

// ── Audit ──

export interface AuditRow {
	id: number;
	timestamp: string;
	query: string;
	intent: string;
	provider: string;
	model: string;
	cost_usd: number;
	duration_ms: number;
	success: boolean;
	user_id?: string;
	session_id?: string;
	channel?: string;
}

export function searchAudit(params: {
	q?: string; intent?: string; model?: string; provider?: string;
	user_id?: string; session_id?: string;
	days?: number; before_id?: number;
}): Promise<{ rows: AuditRow[]; has_more: boolean }> {
	const qs = new URLSearchParams();
	if (params.q) qs.set('q', params.q);
	if (params.intent) qs.set('intent', params.intent);
	if (params.model) qs.set('model', params.model);
	if (params.provider) qs.set('provider', params.provider);
	if (params.user_id) qs.set('user_id', params.user_id);
	if (params.session_id) qs.set('session_id', params.session_id);
	if (params.days) qs.set('days', String(params.days));
	if (params.before_id) qs.set('before_id', String(params.before_id));
	return request(`/audit/search?${qs}`);
}

export function getAuditExportUrl(params: { days?: number; intent?: string; provider?: string; model?: string }): string {
	const qs = new URLSearchParams({ format: 'csv' });
	if (params.days) qs.set('days', String(params.days));
	if (params.intent) qs.set('intent', params.intent || '');
	if (params.provider) qs.set('provider', params.provider || '');
	if (params.model) qs.set('model', params.model || '');
	return `/admin/api/audit/export?${qs}`;
}

// ── Chat Sessions ──

export interface ChatSession {
	id: string;
	user_id: string;
	title: string;
	model: string | null;
	provider: string | null;
	system_prompt: string;
	created_at: string;
	updated_at: string;
	message_count: number;
	total_tokens: number;
	total_cost_usd: number;
}

export interface SessionMessage {
	id: number;
	session_id: string;
	role: string;
	content: string;
	model: string | null;
	tokens: number;
	cost_usd: number;
	audit_id: number | null;
	created_at: string;
}

export function createSession(params: {
	title?: string; model?: string; provider?: string;
	system_prompt?: string; user_id?: string;
}): Promise<ChatSession> {
	return request('/sessions', {
		method: 'POST',
		body: JSON.stringify(params),
	});
}

export function listSessions(params?: {
	user_id?: string; limit?: number; before?: string;
}): Promise<{ sessions: ChatSession[]; has_more: boolean }> {
	const qs = new URLSearchParams();
	if (params?.user_id) qs.set('user_id', params.user_id);
	if (params?.limit) qs.set('limit', String(params.limit));
	if (params?.before) qs.set('before', params.before);
	return request(`/sessions?${qs}`);
}

export function getSession(id: string): Promise<ChatSession> {
	return request(`/sessions/${id}`);
}

export function getSessionMessages(id: string, limit = 200): Promise<{
	session: ChatSession; messages: SessionMessage[];
}> {
	return request(`/sessions/${id}/messages?limit=${limit}`);
}

export function updateSession(id: string, params: {
	title?: string; model?: string; provider?: string; system_prompt?: string;
}): Promise<{ ok: boolean }> {
	return request(`/sessions/${id}`, {
		method: 'PATCH',
		body: JSON.stringify(params),
	});
}

export function deleteSession(id: string): Promise<{ ok: boolean }> {
	return request(`/sessions/${id}`, { method: 'DELETE' });
}

// ── Retention ──

export interface RetentionConfig {
	max_age_days: number;
	max_rows: number;
	last_purge: string | null;
}

export function getRetentionConfig(): Promise<RetentionConfig> {
	return request('/audit/retention');
}

export function setRetentionConfig(params: {
	max_age_days?: number; max_rows?: number;
}): Promise<RetentionConfig> {
	return request('/audit/retention', {
		method: 'PUT',
		body: JSON.stringify(params),
	});
}

export function runRetentionPurge(): Promise<{
	deleted_by_age: number; deleted_by_overflow: number; total_deleted: number;
}> {
	return request('/audit/retention/purge', { method: 'POST' });
}

// ── Trace Viewer ──

export interface TraceRecord {
	id: number;
	timestamp: string;
	query: string;
	intent: string;
	model: string;
	provider: string;
	duration_ms: number;
	success: boolean;
	tool_name: string;
	tokens_in: number;
	tokens_out: number;
	cost_usd: number;
}

export interface TraceStep {
	step_index: number;
	step_type: string;
	label: string;
	start_offset_ms: number;
	duration_ms: number;
	tokens_in: number;
	tokens_out: number;
	model: string;
	provider: string;
	tool_name: string;
	tool_args: string;
	success: boolean;
	error: string;
	metadata: string;
}

export interface TraceDetail {
	audit_id: number;
	timestamp: string;
	query: string;
	intent: string;
	model: string;
	provider: string;
	tokens_in: number;
	tokens_out: number;
	cost_usd: number;
	duration_ms: number;
	success: boolean;
	error: string | null;
	steps: TraceStep[];
	reconstructed: boolean;
}

export async function getTraceList(limit = 50): Promise<{ traces: TraceRecord[] }> {
	return request(`/trace?limit=${limit}`);
}

export async function getTrace(id: number): Promise<TraceDetail> {
	return request(`/trace/${id}`);
}
