/** Cost tracking, budget, optimizer, and live monitor endpoints. */

import { request, postForm } from './client';

export function getDailyCosts(days: number): Promise<{ date: string; cost: number; calls: number }[]> {
	return request(`/costs/daily?days=${days}`);
}

export function getProviderCosts(days: number): Promise<{ provider: string; cost: number }[]> {
	return request(`/costs/providers?days=${days}`);
}

export function getModelCosts(days: number): Promise<{ model: string; count: number; total_cost: number; avg_latency_ms: number }[]> {
	return request(`/costs/models?days=${days}`);
}

export function getIntentCosts(days: number): Promise<Record<string, number>> {
	return request(`/costs/intents?days=${days}`);
}

export function getBudget(): Promise<{ status: string; monthly_total: number; budget: number; percent: number }> {
	return request('/costs/budget');
}

export function updateBudget(monthly_budget: number, warn_at: number, critical_at: number, emergency_at: number): Promise<{ ok: boolean; message: string }> {
	return postForm('/budget', {
		monthly_budget: String(monthly_budget),
		warn_at: String(warn_at),
		critical_at: String(critical_at),
		emergency_at: String(emergency_at)
	});
}

// ── Cost Optimizer ──

export interface CostForecast {
	actual: { date: string; cost: number; calls?: number }[];
	forecast: { date: string; cost: number }[];
	trend: 'up' | 'down' | 'stable';
	slope: number;
	projected_monthly_usd: number;
}

export interface WhatIfResult {
	from_model: string;
	to_model: string;
	traffic_pct: number;
	period_days: number;
	from_calls: number;
	from_cost_per_call: number;
	to_cost_per_call: number;
	current_monthly_usd: number;
	projected_monthly_usd: number;
	monthly_savings_usd: number;
	savings_pct: number;
	cheaper: boolean;
	error?: string;
}

export interface OptimizeSuggestion {
	intent: string;
	current_model: string;
	current_avg_cost: number;
	current_calls: number;
	alt_model: string;
	alt_avg_cost: number;
	alt_success_rate: number;
	monthly_savings_usd: number;
	savings_pct: number;
}

export interface OptimizeResult {
	suggestions: OptimizeSuggestion[];
	total_potential_monthly_savings: number;
	period_days: number;
}

export interface LiveCostData {
	today: { interactions: number; total_cost: number; avg_cost: number };
	last_hour: { calls: number; cost: number };
	ts: number;
}

export async function getCostsForecast(actualDays = 60, forecastDays = 30): Promise<CostForecast> {
	return request(`/costs/forecast?actual_days=${actualDays}&forecast_days=${forecastDays}`);
}

export async function getCostsWhatIf(
	fromModel: string, toModel: string, trafficPct: number, days = 30
): Promise<WhatIfResult> {
	return request('/costs/whatif', {
		method: 'POST',
		body: JSON.stringify({ from_model: fromModel, to_model: toModel, traffic_pct: trafficPct, days }),
	});
}

export async function getCostsOptimize(days = 30): Promise<OptimizeResult> {
	return request(`/costs/optimize?days=${days}`);
}

export async function getCostsLive(): Promise<LiveCostData> {
	return request('/costs/live');
}
