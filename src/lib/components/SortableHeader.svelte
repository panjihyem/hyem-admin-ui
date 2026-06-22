<script lang="ts">
	let {
		label,
		key,
		currentKey,
		direction,
		ontoggle,
	}: {
		label: string;
		key: string;
		currentKey: string;
		direction: 'asc' | 'desc';
		ontoggle: (key: string) => void;
	} = $props();

	const isActive = $derived(currentKey === key);
</script>

<th
	class="px-3 py-2 font-medium cursor-pointer hover:t-primary transition-colors select-none"
	onclick={() => ontoggle(key)}
>
	{label}
	{#if isActive}
		<span class="ml-1 text-blue-400">{direction === 'asc' ? '\u2191' : '\u2193'}</span>
	{:else}
		<span class="ml-1 t-muted">{'\u2195'}</span>
	{/if}
</th>
