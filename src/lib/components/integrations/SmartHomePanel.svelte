<script lang="ts">
	import type { SmartHomeStatus, GoogleDevice } from '$lib/api';
	import Skeleton from '$lib/components/Skeleton.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';

	let {
		status,
		googleDevices,
		loading,
		error,
		onRefresh,
		onTestHA,
		onSync,
		onToggleRealtime,
	}: {
		status: SmartHomeStatus | null;
		googleDevices: GoogleDevice[];
		loading: boolean;
		error: string;
		onRefresh: () => void;
		onTestHA: () => void;
		onSync: () => void;
		onToggleRealtime: () => void;
	} = $props();

	let expandedDevice = $state<string | null>(null);
</script>

<div class="flex items-center justify-between">
	<p class="text-sm t-muted">
		{#if status}
			HA {status.ha.configured ? 'configured' : 'not configured'} · {status.google.virtual_devices} virtual devices · {status.agentic.tool_count} tools
		{:else}
			Loading…
		{/if}
	</p>
	<button onclick={onRefresh} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">↻ Refresh</button>
</div>

{#if loading}
	<div class="space-y-3">
		{#each Array(3) as _}<Skeleton variant="card" />{/each}
	</div>
{:else if error}
	<div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
{:else if status}
	<div class="space-y-4">
		<!-- Card 1: Home Assistant -->
		<div class="surface-primary border border-theme rounded-xl p-4">
			<div class="flex items-center gap-3 mb-3">
				<div class="w-2 h-2 rounded-full flex-shrink-0 {status.ha.configured ? (status.ha.connected ? 'bg-emerald-500' : 'bg-yellow-500') : 'bg-gray-600'}"></div>
				<span class="text-sm font-semibold">Home Assistant</span>
				{#if status.ha.configured && status.ha.url}
					<span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary font-mono">{status.ha.url}</span>
				{/if}
			</div>

			{#if status.ha.configured}
				<div class="flex items-center gap-4 text-xs t-muted mb-3">
					<span>Entities: {status.ha.entity_count}</span>
					<span>Sync: {status.ha.sync_running ? '🔄 running' : 'idle'}</span>
				</div>
				<div class="flex gap-2">
					<button onclick={onTestHA} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">
						Test Connection
					</button>
					<button onclick={onSync} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">
						Sync Now
					</button>
					<button onclick={onToggleRealtime} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">
						{status.ha.sync_running ? 'Stop Realtime' : 'Start Realtime'}
					</button>
				</div>
			{:else}
				<p class="text-xs t-muted">Set <code>HA_URL</code> and <code>HA_TOKEN</code> environment variables to connect.</p>
			{/if}
		</div>

		<!-- Card 2: Google Smart Home -->
		<div class="surface-primary border border-theme rounded-xl p-4">
			<div class="flex items-center gap-3 mb-3">
				<div class="w-2 h-2 rounded-full flex-shrink-0 {status.google.configured ? 'bg-emerald-500' : 'bg-gray-600'}"></div>
				<span class="text-sm font-semibold">Google Smart Home</span>
				{#if status.google.client_id_set}
					<span class="text-xs px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-300">Client ID</span>
				{/if}
				{#if status.google.client_secret_set}
					<span class="text-xs px-1.5 py-0.5 rounded bg-emerald-900/40 text-emerald-300">Secret</span>
				{/if}
			</div>

			{#if status.google.configured}
				<p class="text-xs t-muted mb-3">Fulfillment: <code>{status.google.fulfillment_path}</code> · {status.google.virtual_devices} devices</p>

				{#if googleDevices.length > 0}
					<div class="space-y-2">
						{#each googleDevices as device (device.id)}
							<div class="bg-gray-900/40 border border-theme rounded-lg overflow-hidden">
								<button onclick={() => (expandedDevice = expandedDevice === device.id ? null : device.id)}
									class="w-full flex items-center gap-3 px-3 py-2 text-left hover:surface-secondary transition">
									<span class="text-xs font-semibold">{device.name.name}</span>
									<span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary">{device.type.replace('action.devices.types.', '')}</span>
									{#if device.roomHint}
										<span class="text-xs t-muted">{device.roomHint}</span>
									{/if}
									<span class="ml-auto text-xs t-muted">{expandedDevice === device.id ? '▴' : '▾'}</span>
								</button>
								{#if expandedDevice === device.id}
									<div class="border-t border-theme px-3 py-2 bg-gray-900/60">
										<p class="text-xs t-muted mb-1">Traits:</p>
										<div class="flex flex-wrap gap-1">
											{#each device.traits as trait}
												<span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary font-mono">
													{trait.replace('action.devices.traits.', '')}
												</span>
											{/each}
										</div>
										{#if device.name.nicknames?.length}
											<p class="text-xs t-muted mt-2">Nicknames: {device.name.nicknames.join(', ')}</p>
										{/if}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			{:else}
				<p class="text-xs t-muted">Set <code>HYEMAI_SMARTHOME_CLIENT_ID</code> and <code>HYEMAI_SMARTHOME_CLIENT_SECRET</code> to enable.</p>
			{/if}
		</div>

		<!-- Card 3: Agentic API -->
		<div class="surface-primary border border-theme rounded-xl p-4">
			<div class="flex items-center gap-3">
				<div class="w-2 h-2 rounded-full flex-shrink-0 {status.agentic.available ? 'bg-emerald-500' : 'bg-gray-600'}"></div>
				<span class="text-sm font-semibold">Agentic API</span>
				<span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary">{status.agentic.tool_count} tools</span>
			</div>
			<p class="text-xs t-muted mt-2">Tool-calling API for external automation and assistant integrations.</p>
		</div>
	</div>
{:else}
	<EmptyState icon="🏠" title="No smart home data" description="Could not load smart home status." />
{/if}
