<script lang="ts">
	let {
		queryInput = $bindable(''),
		queryResult,
		queryRunning,
		onRun,
	}: {
		queryInput: string;
		queryResult: { rows: unknown[][]; count: number; error?: string } | null;
		queryRunning: boolean;
		onRun: () => void;
	} = $props();
</script>

<div class="flex-1 flex flex-col overflow-hidden p-4 gap-3 min-h-0">
	<div class="space-y-2">
		<div class="flex items-center justify-between">
			<label for="cypher-input" class="text-xs t-secondary uppercase tracking-wide font-medium">Cypher Query</label>
			<span class="text-xs t-muted">Read-only (MATCH/RETURN only)</span>
		</div>
		<textarea
			id="cypher-input"
			bind:value={queryInput}
			rows={4}
			class="w-full surface-secondary border border-theme t-primary text-xs font-mono rounded-lg px-3 py-2
				focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
			placeholder="MATCH (e:Entity) RETURN e.name, e.entity_type LIMIT 20"
		></textarea>
		<div class="flex items-center gap-2">
			<button
				onclick={onRun}
				disabled={queryRunning || !queryInput.trim()}
				class="text-xs px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 disabled:opacity-50 t-primary font-medium transition"
			>{queryRunning ? '⏳ Running…' : '▶ Run Query'}</button>
			<button
				onclick={() => (queryInput = 'MATCH (e:Entity) RETURN e.name, e.entity_type, e.aliases LIMIT 50')}
				class="text-xs px-3 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary transition"
			>List Entities</button>
			<button
				onclick={() => (queryInput = 'MATCH (a:Entity)-[r]->(b:Entity) RETURN a.name, type(r), b.name, r.confidence LIMIT 50')}
				class="text-xs px-3 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary transition"
			>List Edges</button>
		</div>
	</div>

	<!-- Results -->
	{#if queryResult}
		<div class="flex-1 overflow-auto min-h-0">
			{#if queryResult.error}
				<div class="text-sm text-red-400 p-3 bg-red-900/10 rounded-lg border border-red-800/20">
					❌ {queryResult.error}
				</div>
			{:else if queryResult.count === 0}
				<div class="text-sm t-muted p-3 text-center">No results</div>
			{:else}
				<div class="text-xs t-muted mb-2">{queryResult.count} rows returned</div>
				<table class="w-full text-xs">
					<tbody>
						{#each queryResult.rows as row, i}
							<tr class="{i % 2 === 0 ? 'bg-gray-800/40' : ''} hover:surface-secondary">
								{#each row as cell}
									<td class="px-3 py-1.5 t-secondary border-b border-theme font-mono max-w-xs truncate">
										{JSON.stringify(cell)}
									</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
		</div>
	{:else}
		<div class="flex-1 flex items-center justify-center">
			<p class="text-xs t-muted">Run a query to see results</p>
		</div>
	{/if}
</div>
