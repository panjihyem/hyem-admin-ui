<script lang="ts">
	let {
		currentName = $bindable(),
		currentId,
		saving,
		onsave,
		onrun,
		onexport,
		onimport,
	}: {
		currentName: string;
		currentId: string | null;
		saving: boolean;
		onsave: () => void;
		onrun: () => void;
		onexport: () => void;
		onimport: () => void;
	} = $props();
</script>

<div class="border-b border-theme px-4 py-2 flex items-center gap-3">
	<div class="flex-1 flex items-center gap-2">
		<input
			class="surface-secondary border border-theme rounded px-3 py-1 text-sm t-primary min-w-0 w-48"
			bind:value={currentName}
			placeholder="Workflow name"
		/>
		{#if currentId}
			<span class="text-xs t-muted font-mono">{currentId}</span>
		{:else}
			<span class="text-xs t-muted italic">unsaved</span>
		{/if}
	</div>
	<div class="flex items-center gap-2">
		<button
			onclick={onsave}
			disabled={saving || !currentId}
			class="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded t-primary"
		>
			{saving ? 'Saving\u2026' : 'Save'}
		</button>
		<button
			onclick={onrun}
			class="px-3 py-1 text-sm bg-green-700 hover:bg-green-600 rounded t-primary"
		>Run</button>
		<button
			onclick={onexport}
			class="px-3 py-1 text-sm surface-tertiary hover:surface-hover rounded t-primary"
		>Export</button>
		<button
			onclick={onimport}
			class="px-3 py-1 text-sm surface-tertiary hover:surface-hover rounded t-primary"
		>Import</button>
	</div>
</div>
