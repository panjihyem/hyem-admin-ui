import { writable } from 'svelte/store';

export interface ConvMessage {
	id: number;
	role: 'user' | 'assistant' | 'error';
	content: string;
	timestamp: string;
	tokens?: number;
	costUsd?: number;
	model?: string;
}

export interface Conversation {
	id: string;
	title: string;
	messages: ConvMessage[];
	model: string;
	provider: string;
	createdAt: string;
	updatedAt: string;
}

const KEY = 'hyemai_conversations';
const MAX = 100;

function load(): Conversation[] {
	if (typeof localStorage === 'undefined') return [];
	try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; }
}

function save(c: Conversation[]) {
	if (typeof localStorage === 'undefined') return;
	try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
}

function uid(): string {
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function createStore() {
	const { subscribe, update } = writable<Conversation[]>(load());

	return {
		subscribe,

		new(model = 'gemini-2.5-flash', provider = 'gemini'): string {
			const id = uid();
			update(cs => {
				const next = [{
					id, title: 'New Chat', messages: [], model, provider,
					createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
				}, ...cs].slice(0, MAX);
				save(next);
				return next;
			});
			return id;
		},

		addMsg(id: string, msg: ConvMessage) {
			update(cs => {
				const next = cs.map(c => {
					if (c.id !== id) return c;
					const messages = [...c.messages, msg];
					const title = c.title === 'New Chat' && msg.role === 'user'
						? msg.content.slice(0, 50).trim()
						: c.title;
					return { ...c, messages, title, updatedAt: new Date().toISOString() };
				});
				save(next);
				return next;
			});
		},

		delete(id: string) {
			update(cs => {
				const next = cs.filter(c => c.id !== id);
				save(next);
				return next;
			});
		},
	};
}

export const conversations = createStore();
export const activeConvId = writable<string | null>(null);
