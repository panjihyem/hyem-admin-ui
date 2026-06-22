import { writable } from 'svelte/store';

export type Theme = 'dark' | 'light';

const STORAGE_KEY = 'hyemai_theme';

function getInitialTheme(): Theme {
	if (typeof localStorage === 'undefined') return 'dark';
	const stored = localStorage.getItem(STORAGE_KEY);
	if (stored === 'light' || stored === 'dark') return stored;
	if (typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: light)').matches) {
		return 'light';
	}
	return 'dark';
}

export const theme = writable<Theme>(getInitialTheme());

export function applyTheme(t: Theme) {
	if (typeof document !== 'undefined') {
		document.documentElement.dataset.theme = t;
	}
	if (typeof localStorage !== 'undefined') {
		localStorage.setItem(STORAGE_KEY, t);
	}
}

export function toggleTheme() {
	theme.update(current => {
		const next: Theme = current === 'dark' ? 'light' : 'dark';
		applyTheme(next);
		return next;
	});
}
