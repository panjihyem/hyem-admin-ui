/**
 * Runes-based table filter/sort/search composable.
 *
 * Usage:
 *   const tf = useTableFilters<MyRow>({ sortKey: 'name', sortDir: 'asc' });
 *   const filtered = $derived(tf.applySort(tf.applySearch(rows, ['name', 'email'])));
 *   // bind: <input bind:value={tf.search} />
 *   // sort:  <SortableHeader ontoggle={tf.toggleSort} ... />
 */
export function useTableFilters<T extends Record<string, any>>(
	defaults: {
		search?: string;
		sortKey?: keyof T;
		sortDir?: 'asc' | 'desc';
		filters?: Record<string, string>;
	} = {},
) {
	let search = $state(defaults.search ?? '');
	let sortKey = $state<keyof T | string>(defaults.sortKey ?? '');
	let sortDir = $state<'asc' | 'desc'>(defaults.sortDir ?? 'asc');
	let filters = $state<Record<string, string>>(defaults.filters ?? {});

	function toggleSort(key: string) {
		if (sortKey === key) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortKey = key;
			sortDir = 'asc';
		}
	}

	function setFilter(key: string, value: string) {
		filters = { ...filters, [key]: value };
	}

	function clearFilters() {
		search = '';
		filters = {};
	}

	function applySort(rows: T[]): T[] {
		if (!sortKey) return rows;
		return [...rows].sort((a, b) => {
			const va = a[sortKey as keyof T];
			const vb = b[sortKey as keyof T];
			const cmp =
				typeof va === 'number' ? va - (vb as number) : String(va).localeCompare(String(vb));
			return sortDir === 'asc' ? cmp : -cmp;
		});
	}

	function applySearch(rows: T[], keys: (keyof T)[]): T[] {
		if (!search.trim()) return rows;
		const q = search.toLowerCase();
		return rows.filter((r) => keys.some((k) => String(r[k]).toLowerCase().includes(q)));
	}

	return {
		get search() {
			return search;
		},
		set search(v: string) {
			search = v;
		},
		get sortKey() {
			return sortKey;
		},
		get sortDir() {
			return sortDir;
		},
		get filters() {
			return filters;
		},
		toggleSort,
		setFilter,
		clearFilters,
		applySort,
		applySearch,
	};
}
