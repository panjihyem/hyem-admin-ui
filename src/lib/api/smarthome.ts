/** Smart Home status and management endpoints. */

import { request } from './client';

export interface HAStatus {
	configured: boolean;
	url: string;
	connected: boolean;
	entity_count: number;
	sync_running: boolean;
}

export interface GoogleStatus {
	configured: boolean;
	fulfillment_path: string;
	virtual_devices: number;
	client_id_set: boolean;
	client_secret_set: boolean;
}

export interface AgenticStatus {
	available: boolean;
	tool_count: number;
}

export interface SmartHomeStatus {
	ha: HAStatus;
	google: GoogleStatus;
	agentic: AgenticStatus;
}

export interface GoogleDevice {
	id: string;
	type: string;
	name: { name: string; defaultNames?: string[]; nicknames?: string[] };
	traits: string[];
	roomHint?: string;
}

export async function getSmartHomeStatus(): Promise<SmartHomeStatus> {
	return request('/smarthome/status');
}

export async function testHAConnection(): Promise<{ status: string; entity_count?: number; message?: string; error?: string }> {
	return request('/smarthome/ha/test', { method: 'POST' });
}

export async function triggerHASync(): Promise<{ status: string; entities?: number; edges?: number; skipped?: number; error?: string }> {
	return request('/smarthome/ha/sync', { method: 'POST' });
}

export async function toggleRealtimeSync(enable: boolean): Promise<{ status: string; running?: boolean; error?: string }> {
	return request(`/smarthome/ha/realtime?enable=${enable}`, { method: 'PUT' });
}

export async function getGoogleDevices(): Promise<{ devices: GoogleDevice[]; error?: string }> {
	return request('/smarthome/google/devices');
}
