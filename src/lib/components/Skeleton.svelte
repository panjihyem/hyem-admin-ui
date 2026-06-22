<script lang="ts">
	let {
		lines = 3,
		variant = 'text',
		class: cls = '',
	}: {
		lines?: number;
		variant?: 'text' | 'card' | 'table' | 'stat';
		class?: string;
	} = $props();
</script>

{#if variant === 'text'}
	<div class="space-y-2 {cls}">
		{#each Array(lines) as _, i}
			<div
				class="h-4 bg-gray-700/60 rounded animate-pulse"
				style="width: {Math.max(40, 90 - i * 12)}%"
			></div>
		{/each}
	</div>
{:else if variant === 'stat'}
	<div class="surface-primary border border-theme rounded-xl p-4 {cls}">
		<div class="h-3 bg-gray-700/60 rounded animate-pulse w-20 mb-3"></div>
		<div class="h-7 bg-gray-700/60 rounded animate-pulse w-16 mb-2"></div>
		<div class="h-3 bg-gray-700/60 rounded animate-pulse w-24"></div>
	</div>
{:else if variant === 'card'}
	<div class="surface-primary border border-theme rounded-xl p-5 {cls}">
		<div class="h-5 bg-gray-700/60 rounded animate-pulse w-1/3 mb-4"></div>
		{#each Array(lines) as _, i}
			<div
				class="h-4 bg-gray-700/60 rounded animate-pulse mb-2"
				style="width: {Math.max(40, 85 - i * 10)}%"
			></div>
		{/each}
	</div>
{:else if variant === 'table'}
	{#each Array(lines) as _}
		<tr class="animate-pulse border-t border-theme">
			<td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-3/4"></div></td>
			<td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/2"></div></td>
			<td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/3"></div></td>
			<td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/4"></div></td>
		</tr>
	{/each}
{/if}
