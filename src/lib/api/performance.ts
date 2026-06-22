/** Performance analytics, SLA, and model quality endpoints. */

import { request } from './client';

export interface HeatmapCell { avg_ms: number | null; calls: number }
export interface LatencyHeatmap {
	grid: Record<string, Record<number, HeatmapCell>>;
	days: string[];
	period_days: number;
}

export interface ErrorRateTrend {
	by_provider: Record<string, { date: string; error_rate: number; total: number; errors: number }[]>;
	period_days: number;
}

export interface ProviderSLA {
	provider: string;
	total_calls: number;
	success_calls: number;
	uptime_pct: number;
	avg_ms: number;
	min_ms: number;
	max_ms: number;
	p50_ms: number;
	p95_ms: number;
}

export interface ModelQuality {
	model: string;
	provider: string;
	total_calls: number;
	success_rate: number;
	avg_cost_usd: number;
	avg_latency_ms: number;
	avg_tokens: number;
	tokens_per_dollar: number;
	quality_score: number;
}

export async function getLatencyHeatmap(days = 30): Promise<LatencyHeatmap> {
	return request(`/perf/latency-heatmap?days=${days}`);
}

export async function getErrorRateTrend(days = 14): Promise<ErrorRateTrend> {
	return request(`/perf/error-rate?days=${days}`);
}

export async function getProviderSLA(days = 30): Promise<{ providers: ProviderSLA[]; period_days: number }> {
	return request(`/perf/sla?days=${days}`);
}

export async function getModelQuality(days = 30): Promise<{ models: ModelQuality[]; period_days: number }> {
	return request(`/perf/model-quality?days=${days}`);
}
