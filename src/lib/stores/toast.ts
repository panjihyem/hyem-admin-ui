import { writable } from 'svelte/store';

interface Toast {
	message: string;
	type: 'ok' | 'error';
	id: number;
}

let nextId = 0;

function createToastStore() {
	const { subscribe, update } = writable<Toast[]>([]);

	return {
		subscribe,
		show(message: string, type: 'ok' | 'error' = 'ok', duration = 4000) {
			const id = nextId++;
			update(t => [...t, { message, type, id }]);
			setTimeout(() => {
				update(t => t.filter(x => x.id !== id));
			}, duration);
		},
		ok(message: string) { this.show(message, 'ok'); },
		error(message: string) { this.show(message, 'error', 6000); }
	};
}

export const toast = createToastStore();
