<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from '$lib/stores/toast';
	import StatusDot from '$lib/components/StatusDot.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import { getPageData, testProvider, addProvider, removeProvider, type ProviderInfo } from '$lib/api';

	let tab = $state<'providers' | 'models'>('providers');

	// ── Providers state ──
	let providers = $state<any[]>([]);
	let loading = $state(true);
	let showAdd = $state(false);
	let expanded = $state<Record<string, boolean>>({});
	let testResults = $state<Record<string, { ok: boolean; message: string; loading: boolean }>>({});

	let addName = $state('');
	let addUrl = $state('');
	let addKeyEnv = $state('');
	let addModel = $state('');
	let addLoading = $state(false);
	const namePattern = '[a-z][a-z0-9_]{0,30}';

	// ── Models state ──
	let yamlModels = $state<Record<string, any[]>>({});
	let legacyModels = $state<any[]>([]);
	let modelsLoading = $state(false);

	const capColors: Record<string, string> = {
		coding: 'bg-green-900/30 text-green-400', reasoning: 'bg-purple-900/30 text-purple-400',
		fast: 'bg-yellow-900/30 text-yellow-400', hard: 'bg-red-900/30 text-red-400',
		vision: 'bg-cyan-900/30 text-cyan-400',
	};
	const catColors: Record<string, string> = {
		chat: 'bg-blue-900/30 text-blue-400', video: 'bg-purple-900/30 text-purple-400', image: 'bg-pink-900/30 text-pink-400',
	};

	onMount(async () => {
		await Promise.all([loadProviders(), loadModels()]);
	});

	async function loadProviders() {
		loading = true;
		try {
			const data = await getPageData('providers');
			providers = data.providers as any[];
		} catch {}
		loading = false;
	}

	async function loadModels() {
		modelsLoading = true;
		try {
			const data = await getPageData('models');
			yamlModels = (data.yaml_models as Record<string, any[]>) || {};
			legacyModels = (data.legacy_models as any[]) || [];
		} catch {}
		modelsLoading = false;
	}

	async function doTest(name: string) {
		testResults[name] = { ok: false, message: '', loading: true };
		try {
			const r = await testProvider(name);
			testResults[name] = { ok: r.ok, message: r.ok ? `${r.message} (${r.latency_ms}ms, ${r.model})` : r.message, loading: false };
		} catch (e: any) {
			testResults[name] = { ok: false, message: e.message, loading: false };
		}
	}

	async function doRemove(name: string) {
		if (!confirm(`Remove ${name}?`)) return;
		try {
			await removeProvider(name);
			toast.ok(`${name} removed`);
			await loadProviders();
		} catch (e: any) { toast.error(e.message); }
	}

	async function doAdd() {
		addLoading = true;
		try {
			const r = await addProvider(addName, addUrl, addKeyEnv, addModel);
			if (r.ok) {
				toast.ok(r.message);
				showAdd = false;
				addName = addUrl = addKeyEnv = addModel = '';
				await loadProviders();
			} else { toast.error(r.message); }
		} catch (e: any) { toast.error(e.message); }
		addLoading = false;
	}
</script>

<svelte:head><title>Providers — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">Providers & Models</h2>
			<p class="text-sm t-muted mt-1">{providers.length} providers · {providers.filter(p => p.available).length} online</p>
		</div>
		{#if tab === 'providers'}
			<button onclick={() => showAdd = true} class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">+ Add Provider</button>
		{/if}
	</div>

	<!-- Tab Navigation -->
	<div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit">
		{#each [['providers', '🔌 Providers'], ['models', '🤖 Models']] as [key, label]}
			<button
				onclick={() => (tab = key as typeof tab)}
				class="py-2 px-5 rounded-lg text-sm font-medium transition {tab === key
					? 'bg-blue-600 t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			>
				{label}
			</button>
		{/each}
	</div>

	{#if tab === 'providers'}
		<!-- ── Providers List ── -->
		<div class="space-y-3">
			{#each providers as p}
				<div class="surface-primary border border-theme rounded-xl p-5 fade-in">
					<div class="flex items-center justify-between">
						<div class="flex items-center gap-3 cursor-pointer" onclick={() => expanded[p.name] = !expanded[p.name]}>
							<StatusDot status={p.available ? 'online' : 'offline'} size="md" />
							<div>
								<h3 class="font-semibold text-base">{p.name}</h3>
								<div class="flex items-center gap-2 mt-0.5">
									<span class="text-xs px-1.5 py-0.5 rounded surface-secondary t-muted">{p.type}</span>
									<span class="text-xs t-muted">{p.api_key_env || 'no key needed'}</span>
									<span class="text-xs {p.available ? 'text-green-500' : 'text-red-400'}">{p.available ? 'online' : 'offline'}</span>
								</div>
							</div>
						</div>
						<div class="flex items-center gap-2">
							<button onclick={() => doTest(p.name)} class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">
								{testResults[p.name]?.loading ? '...' : 'Test'}
							</button>
							{#if p.type === 'openai_compatible' && p.name !== 'openrouter'}
								<button onclick={() => doRemove(p.name)} class="text-xs bg-red-900/30 hover:bg-red-900/50 text-red-400 px-3 py-1.5 rounded-lg transition">Remove</button>
							{/if}
							<svg class="w-4 h-4 t-muted transition-transform {expanded[p.name] ? 'rotate-180' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
							</svg>
						</div>
					</div>
					{#if testResults[p.name] && !testResults[p.name].loading}
						<div class="mt-2 text-xs fade-in {testResults[p.name].ok ? 'text-green-400' : 'text-red-400'}">{testResults[p.name].message}</div>
					{/if}
					{#if expanded[p.name] && p.models?.length}
						<div class="mt-3 fade-in">
							<p class="text-xs t-muted mb-1.5">Models ({p.models.length}):</p>
							<div class="flex flex-wrap gap-2">
								{#each p.models as m}
									<span class="text-xs surface-secondary px-2.5 py-1 rounded-md t-secondary font-mono">{m}</span>
								{/each}
							</div>
						</div>
					{/if}
				</div>
			{/each}
		</div>

	{:else}
		<!-- ── Models List ── -->
		{#each Object.entries(yamlModels) as [provName, models]}
			<div class="surface-primary border border-theme rounded-xl overflow-hidden">
				<div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class="w-2 h-2 rounded-full {models[0]?.available ? 'bg-green-400 pulse-dot' : 'bg-gray-600'}"></span>
						<h3 class="font-semibold">{provName}</h3>
						<span class="text-xs {models[0]?.available ? 'text-green-500' : 't-muted'}">{models[0]?.available ? 'online' : 'offline'}</span>
					</div>
					<span class="text-xs t-muted">{models.length} model{models.length > 1 ? 's' : ''}</span>
				</div>
				<div class="divide-y divide-gray-800/50">
					{#each models as m}
						<div class="px-5 py-3 flex items-center justify-between hover:bg-gray-800/20 transition">
							<div>
								<span class="text-sm font-medium">{m.name || m.key}</span>
								<span class="text-xs t-muted font-mono ml-2">{m.model_id}</span>
							</div>
							<div class="flex items-center gap-4 flex-shrink-0">
								{#if m.capabilities}
									<div class="flex gap-1.5">
										{#each m.capabilities as cap}
											<span class="text-xs px-2 py-0.5 rounded {capColors[cap] || 'surface-secondary t-secondary'}">{cap}</span>
										{/each}
									</div>
								{/if}
								{#if m.cost_input != null && m.cost_input > 0}
									<div class="text-right">
										<span class="text-xs font-mono t-secondary">${m.cost_input.toFixed(2)} / ${m.cost_output.toFixed(2)}</span>
										<span class="text-xs t-muted block">per 1M tokens</span>
									</div>
								{:else if m.cost_input != null && m.cost_input === 0}
									<span class="text-xs text-green-400">FREE</span>
								{/if}
							</div>
						</div>
					{/each}
				</div>
			</div>
		{/each}

		{#if Object.keys(yamlModels).length === 0 && !modelsLoading}
			<div class="surface-primary border border-theme rounded-xl p-8 text-center">
				<p class="t-muted">No YAML-configured models found.</p>
				<p class="text-sm t-muted mt-1">Add providers in config/providers.yaml or via the Providers tab.</p>
			</div>
		{/if}

		{#if legacyModels.length}
			<div class="surface-primary border border-theme rounded-xl overflow-hidden">
				<div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between">
					<div class="flex items-center gap-2">
						<h3 class="font-semibold">Legacy Models</h3>
						<span class="text-xs t-muted">(from bot_config.py)</span>
					</div>
					<span class="text-xs t-muted">{legacyModels.length} model{legacyModels.length > 1 ? 's' : ''}</span>
				</div>
				<div class="divide-y divide-gray-800/50">
					{#each legacyModels as m}
						<div class="px-5 py-3 flex items-center justify-between hover:bg-gray-800/20 transition">
							<div>
								<span class="text-sm font-medium">{m.name}</span>
								<span class="text-xs t-muted font-mono ml-2">{m.model_id}</span>
							</div>
							<span class="text-xs px-2 py-0.5 rounded {catColors[m.category] || 'surface-secondary t-secondary'}">{m.category}</span>
						</div>
					{/each}
				</div>
			</div>
		{/if}
	{/if}
</div>

<Modal bind:open={showAdd} title="Add OpenAI-Compatible Provider">
	<p class="text-sm t-muted mb-4">Any provider with an OpenAI-compatible API (Groq, Mistral, Perplexity, Together, etc.)</p>
	<form onsubmit={(e) => { e.preventDefault(); doAdd(); }} class="space-y-4">
		<div>
			<label class="text-sm t-secondary block mb-1">Provider Name</label>
			<input type="text" bind:value={addName} required placeholder="e.g. perplexity" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" pattern={namePattern} />
		</div>
		<div>
			<label class="text-sm t-secondary block mb-1">Base URL</label>
			<input type="url" bind:value={addUrl} required placeholder="https://api.example.com/v1" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
		</div>
		<div>
			<label class="text-sm t-secondary block mb-1">API Key Env Var</label>
			<input type="text" bind:value={addKeyEnv} required placeholder="PERPLEXITY_API_KEY" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
		</div>
		<div>
			<label class="text-sm t-secondary block mb-1">Default Model ID (optional)</label>
			<input type="text" bind:value={addModel} placeholder="llama-3.1-sonar-large-128k-online" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm" />
		</div>
		<div class="flex gap-3 pt-2">
			<button type="submit" disabled={addLoading} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">{addLoading ? 'Adding...' : 'Add Provider'}</button>
			<button type="button" onclick={() => showAdd = false} class="surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">Cancel</button>
		</div>
	</form>
</Modal>
