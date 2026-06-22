<script lang="ts">
	import { getConfig, saveConfig } from '$lib/api';
	import { toast } from '$lib/stores/toast';

	let {
		filename,
		onclose = () => {},
	}: {
		filename: string;
		onclose?: () => void;
	} = $props();

	let content = $state('');
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');

	$effect(() => {
		if (filename) loadFile();
	});

	async function loadFile() {
		loading = true;
		error = '';
		try {
			const data = await getConfig(filename);
			content = data.content;
		} catch (e: any) {
			error = e.message || 'Failed to load config';
		}
		loading = false;
	}

	async function save() {
		saving = true;
		error = '';
		try {
			const r = await saveConfig(filename, content);
			if (r.ok) {
				toast.ok(r.message || 'Saved');
			} else {
				error = r.error || r.message || 'Save failed';
				toast.error(error);
			}
		} catch (e: any) {
			error = e.message;
			toast.error(error);
		}
		saving = false;
	}
</script>

<div class="flex flex-col h-full gap-3">
	<div class="flex items-center justify-between">
		<span class="text-sm font-mono t-secondary">{filename}</span>
		<div class="flex gap-2">
			<button onclick={save} disabled={saving || loading} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-1.5 rounded-lg text-sm font-medium transition">
				{saving ? 'Saving...' : 'Save'}
			</button>
			<button onclick={onclose} class="surface-secondary hover:surface-tertiary px-3 py-1.5 rounded-lg text-sm transition">Close</button>
		</div>
	</div>

	{#if error}
		<div class="bg-red-900/40 border border-red-800 rounded-lg px-3 py-2 text-sm text-red-300">{error}</div>
	{/if}

	{#if loading}
		<div class="flex-1 surface-base rounded-lg animate-pulse"></div>
	{:else}
		<textarea
			bind:value={content}
			class="flex-1 surface-base border border-theme rounded-lg p-3 font-mono text-xs t-primary resize-none focus:outline-none focus:border-blue-600 min-h-[400px]"
			spellcheck={false}
			autocomplete="off"
		></textarea>
	{/if}
</div>
