/** Provider, key, and health management endpoints. */

import { request, postForm } from './client';

// ── Providers ──

export interface ProviderInfo {
	name: string;
	type: string;
	available: boolean;
	api_key_env: string;
	models: string[];
}

export function testProvider(name: string): Promise<{ ok: boolean; message: string; latency_ms?: number; model?: string }> {
	return request(`/test-provider/${name}`, { method: 'POST' });
}

export function testPrompt(provider: string, model: string, prompt: string): Promise<{ response: string; provider: string; model: string; tokens_in: number; tokens_out: number; latency_ms: number }> {
	return postForm('/test-prompt', { provider, model, prompt });
}

export function addProvider(name: string, base_url: string, api_key_env: string, model_id: string): Promise<{ ok: boolean; message: string }> {
	return postForm('/provider', { name, base_url, api_key_env, model_id });
}

export function removeProvider(name: string): Promise<{ ok: boolean; message: string }> {
	return request(`/provider/${name}`, { method: 'DELETE' });
}

export function healthCheck(): Promise<ProviderInfo[]> {
	return request('/health-check');
}

// ── Keys ──

export interface KeyInfo {
	name: string;
	provider: string;
	is_set: boolean;
	masked: string;
}

export function addKey(key_name: string, key_value: string): Promise<{ ok: boolean; message: string }> {
	return postForm('/key', { key_name, key_value });
}

export function deleteKey(key_name: string): Promise<{ ok: boolean; message: string }> {
	return request(`/key/${key_name}`, { method: 'DELETE' });
}

// ── Health ──

export interface HealthStat {
	name: string;
	success_rate: number;
	total_calls: number;
	successes: number;
	failures: number;
	avg_latency_ms: number;
	consecutive_failures: number;
	circuit_open: boolean;
	last_error: string | null;
}

export function getHealthStats(): Promise<HealthStat[]> {
	return request('/health-stats');
}

export function getHealthHistory(hours: number = 24): Promise<{ hours: string[]; providers: Record<string, (number | null)[]> }> {
	return request(`/health-history?hours=${hours}`);
}

// ── Router ──

export interface RouterIntent {
	name: string;
	model: string;
	provider: string;
	chain: string[];
}

export function getSmartRouterInfo(): Promise<{ intents: RouterIntent[] }> {
	return request('/smart-router-info');
}
