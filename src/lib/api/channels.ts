/** Channel management endpoints. */

import { request } from './client';

export interface ChannelConfig {
	id: string;
	type: string;
	name: string;
	description: string;
	enabled: boolean;
	has_token: boolean;
}

export interface ChannelAddBody {
	type: string;
	name: string;
	token?: string;
	api_key?: string;
	description?: string;
	enabled?: boolean;
	phone_number_id?: string;
	access_token?: string;
	verify_token?: string;
	bot_token?: string;
	app_token?: string;
	signing_secret?: string;
}

export async function getChannels(): Promise<{ channels: ChannelConfig[] }> {
	return request('/channels');
}

export async function addChannel(body: ChannelAddBody): Promise<{ id: string; message: string }> {
	return request('/channels', { method: 'POST', body: JSON.stringify(body) });
}

export async function deleteChannel(id: string): Promise<{ message: string }> {
	return request(`/channels/${id}`, { method: 'DELETE' });
}

export async function toggleChannel(id: string): Promise<{ id: string; enabled: boolean }> {
	return request(`/channels/${id}/toggle`, { method: 'PUT' });
}

export async function testChannel(id: string): Promise<{ status: string; info?: Record<string, unknown>; error?: string }> {
	return request(`/channels/${id}/test`, { method: 'POST' });
}
