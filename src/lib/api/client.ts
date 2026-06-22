/**
 * Core API client — shared request helpers and error class.
 * All domain modules import from here.
 */

export const API_BASE = '/admin/api';

export class ApiError extends Error {
	status: number;
	constructor(status: number, message: string) {
		super(message);
		this.status = status;
	}
}

export async function request<T>(path: string, opts: RequestInit = {}): Promise<T> {
	const url = `${API_BASE}${path}`;
	const res = await fetch(url, {
		credentials: 'include',
		headers: { 'Content-Type': 'application/json', ...opts.headers as Record<string, string> },
		...opts
	});
	if (res.status === 403) {
		window.location.href = '/admin/login';
		throw new ApiError(403, 'Unauthorized');
	}
	if (!res.ok) {
		const text = await res.text().catch(() => 'Unknown error');
		throw new ApiError(res.status, text);
	}
	return res.json();
}

export async function postForm<T>(path: string, data: Record<string, string>): Promise<T> {
	const url = `${API_BASE}${path}`;
	const res = await fetch(url, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams(data)
	});
	if (res.status === 403) {
		window.location.href = '/admin/login';
		throw new ApiError(403, 'Unauthorized');
	}
	if (!res.ok) {
		const text = await res.text().catch(() => 'Unknown error');
		throw new ApiError(res.status, text);
	}
	return res.json();
}

// ── Page Data ──

export interface PageData {
	version: string;
	[key: string]: unknown;
}

export function getPageData(page: string): Promise<PageData> {
	return request(`/page-data/${page}`);
}
