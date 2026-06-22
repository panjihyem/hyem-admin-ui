<script lang="ts">
	let {
		searchQ = $bindable(''),
		typeFilter = $bindable(''),
		nodeLimit = $bindable(100),
		uniqueTypes,
		onApply,
	}: {
		searchQ: string;
		typeFilter: string;
		nodeLimit: number;
		uniqueTypes: string[];
		onApply: () => void;
	} = $props();
</script>

<div class="p-3 border-b border-theme space-y-2">
	<p class="text-xs t-muted uppercase tracking-wide font-medium">Filters</p>
	<input
		type="text"
		bind:value={searchQ}
		placeholder="Search nodes…"
		class="w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"
		onkeydown={(e) => e.key === 'Enter' && onApply()}
	/>
	<select
		bind:value={typeFilter}
		onchange={onApply}
		class="w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"
	>
		<option value="">All types</option>
		{#each uniqueTypes as t}
			<option value={t}>{t}</option>
		{/each}
	</select>
	<select
		bind:value={nodeLimit}
		onchange={onApply}
		class="w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"
	>
		<option value={50}>50 nodes</option>
		<option value={100}>100 nodes</option>
		<option value={200}>200 nodes</option>
		<option value={500}>500 nodes</option>
	</select>
	<button onclick={onApply}
		class="w-full text-xs py-1.5 rounded bg-blue-700 hover:bg-blue-600 t-primary transition">
		Apply
	</button>
</div>

<!-- Type legend -->
<div class="p-3 border-b border-theme">
	<p class="text-xs t-muted uppercase tracking-wide font-medium mb-2">Legend</p>
	<div class="space-y-1">
		{#each [['person','#60a5fa'],['cryptocurrency','#f59e0b'],['organization','#34d399'],['location','#a78bfa'],['event','#fb7185'],['concept','#94a3b8'],['unknown','#6b7280']] as [type, color]}
			<div class="flex items-center gap-2 text-xs t-secondary">
				<span class="w-3 h-3 rounded-full flex-shrink-0" style="background:{color}"></span>
				{type}
			</div>
		{/each}
	</div>
</div>
