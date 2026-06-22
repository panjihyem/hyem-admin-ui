<script lang="ts">
	interface Column {
		key: string;
		label: string;
		class?: string;
	}

	let { columns, rows, loading = false, emptyIcon = '🔍', emptyTitle = 'No data', emptyDescription = '' }: {
		columns: Column[];
		rows: Record<string, any>[];
		loading?: boolean;
		emptyIcon?: string;
		emptyTitle?: string;
		emptyDescription?: string;
	} = $props();
</script>

<div class="overflow-x-auto">
	<table class="w-full text-sm">
		<thead>
			<tr class="border-b border-theme t-secondary text-left">
				{#each columns as col}
					<th class="px-3 py-2 font-medium {col.class || ''}">{col.label}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#if loading}
				{#each Array(5) as _}
					<tr class="border-b border-theme animate-pulse">
						{#each columns as _}
							<td class="px-3 py-3">
								<div class="h-4 surface-tertiary rounded w-3/4"></div>
							</td>
						{/each}
					</tr>
				{/each}
			{:else if rows.length === 0}
				<tr>
					<td colspan={columns.length} class="text-center py-12">
						<div class="text-4xl mb-2 opacity-50">{emptyIcon}</div>
						<div class="t-secondary font-medium">{emptyTitle}</div>
						{#if emptyDescription}
							<div class="t-muted text-xs mt-1">{emptyDescription}</div>
						{/if}
					</td>
				</tr>
			{:else}
				{#each rows as row}
					<tr class="border-b border-theme hover:bg-gray-800/30 transition-colors">
						{#each columns as col}
							<td class="px-3 py-2.5 {col.class || ''}">
								{row[col.key] ?? ''}
							</td>
						{/each}
					</tr>
				{/each}
			{/if}
		</tbody>
	</table>
</div>

{#snippet cellContent(key: string, row: Record<string, any>)}
	{row[key] ?? ''}
{/snippet}
