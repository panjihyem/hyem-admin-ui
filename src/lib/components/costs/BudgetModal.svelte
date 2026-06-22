<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';

	let {
		open = $bindable(false),
		budgetForm = $bindable({ monthly: 50, warn: 60, critical: 80, emergency: 95 }),
		loading,
		onSave,
	}: {
		open: boolean;
		budgetForm: { monthly: number; warn: number; critical: number; emergency: number };
		loading: boolean;
		onSave: () => void;
	} = $props();
</script>

<Modal bind:open title="Set Monthly Budget">
	<form onsubmit={(e) => { e.preventDefault(); onSave(); }} class="space-y-4">
		<div>
			<label class="text-sm t-secondary block mb-1">Monthly Budget ($)</label>
			<input type="number" bind:value={budgetForm.monthly} required min="0" max="10000" step="0.01" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
		</div>
		<div class="grid grid-cols-3 gap-3">
			<div>
				<label class="text-xs t-muted block mb-1">Warn %</label>
				<input type="number" bind:value={budgetForm.warn} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Critical %</label>
				<input type="number" bind:value={budgetForm.critical} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
			</div>
			<div>
				<label class="text-xs t-muted block mb-1">Emergency %</label>
				<input type="number" bind:value={budgetForm.emergency} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
			</div>
		</div>
		<div class="flex gap-3 pt-2">
			<button type="submit" disabled={loading} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">{loading ? 'Saving...' : 'Save Budget'}</button>
			<button type="button" onclick={() => open = false} class="surface-secondary hover:surface-tertiary px-4 py-2 rounded-lg text-sm transition">Cancel</button>
		</div>
	</form>
</Modal>
