<script lang="ts">
	import { onMount } from 'svelte';
	import {
		getRetentionConfig, setRetentionConfig, runRetentionPurge,
		type RetentionConfig,
	} from '$lib/api';

	let config = $state<RetentionConfig | null>(null);
	let loading = $state(true);
	let saving = $state(false);
	let purging = $state(false);
	let purgeResult = $state<{ total_deleted: number } | null>(null);

	let maxAgeDays = $state(90);
	let maxRows = $state(100000);

	onMount(() => {
		loadConfig();
	});

	async function loadConfig() {
		loading = true;
		try {
			config = await getRetentionConfig();
			maxAgeDays = config.max_age_days;
			maxRows = config.max_rows;
		} catch {}
		loading = false;
	}

	async function save() {
		saving = true;
		try {
			config = await setRetentionConfig({ max_age_days: maxAgeDays, max_rows: maxRows });
		} catch {}
		saving = false;
	}

	async function purge() {
		purging = true;
		purgeResult = null;
		try {
			const result = await runRetentionPurge();
			purgeResult = result;
			await loadConfig();
		} catch {}
		purging = false;
	}

	function formatTime(ts: string | null): string {
		if (!ts) return 'Never';
		try {
			return new Date(ts).toLocaleString('en-GB', {
				year: 'numeric', month: 'short', day: 'numeric',
				hour: '2-digit', minute: '2-digit',
			});
		} catch { return ts || 'Never'; }
	}
</script>

{#if loading}
	<div class="text-sm t-muted animate-pulse text-center py-8">Loading retention config...</div>
{:else}
	<div class="space-y-6">
		<div class="surface-primary border border-theme rounded-xl p-6">
			<h3 class="text-lg font-semibold t-primary mb-4">Retention Policy</h3>

			<div class="grid grid-cols-1 md:grid-cols-2 gap-6">
				<div>
					<label class="text-xs t-muted block mb-1">Max Age (days)</label>
					<input
						type="number"
						bind:value={maxAgeDays}
						min="1" max="3650"
						class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
					/>
					<p class="text-xs t-muted mt-1">Audit entries older than this will be purged.</p>
				</div>
				<div>
					<label class="text-xs t-muted block mb-1">Max Rows</label>
					<input
						type="number"
						bind:value={maxRows}
						min="100" max="10000000"
						class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
					/>
					<p class="text-xs t-muted mt-1">If total rows exceed this, oldest are purged first.</p>
				</div>
			</div>

			<div class="flex items-center gap-3 mt-6">
				<button
					onclick={save}
					disabled={saving}
					class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition"
				>
					{saving ? 'Saving...' : 'Save Policy'}
				</button>

				{#if config}
					<span class="text-xs t-muted">
						Last purge: {formatTime(config.last_purge)}
					</span>
				{/if}
			</div>
		</div>

		<div class="surface-primary border border-theme rounded-xl p-6">
			<h3 class="text-lg font-semibold t-primary mb-2">Manual Purge</h3>
			<p class="text-sm t-muted mb-4">
				Run the retention policy now to delete old audit entries. Auto-purge also runs every 24 hours.
			</p>

			<button
				onclick={purge}
				disabled={purging}
				class="bg-red-600/80 hover:bg-red-600 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition"
			>
				{purging ? 'Purging...' : 'Purge Now'}
			</button>

			{#if purgeResult}
				<div class="mt-3 surface-secondary rounded-lg p-3 text-sm">
					<span class="t-secondary">Purged {purgeResult.total_deleted} rows</span>
				</div>
			{/if}
		</div>
	</div>
{/if}
