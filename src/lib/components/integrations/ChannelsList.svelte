<script lang="ts">
	import type { ChannelConfig } from '$lib/api';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import Skeleton from '$lib/components/Skeleton.svelte';

	const TYPE_ICONS: Record<string, string> = { telegram: '📱', whatsapp: '💬', discord: '🎮', slack: '💼' };

	const CHANNEL_TYPES = [
		{ id: 'telegram', label: '📱 Telegram Bot' },
		{ id: 'whatsapp', label: '💬 WhatsApp Business' },
		{ id: 'discord', label: '🎮 Discord Bot' },
		{ id: 'slack', label: '💼 Slack App' },
	];

	let {
		channels,
		loading,
		error,
		testingId,
		testResult,
		onAdd,
		onDelete,
		onToggle,
		onTest,
	}: {
		channels: ChannelConfig[];
		loading: boolean;
		error: string;
		testingId: string | null;
		testResult: { id: string; status: string; info?: Record<string, unknown>; error?: string } | null;
		onAdd: () => void;
		onDelete: (ch: ChannelConfig) => void;
		onToggle: (ch: ChannelConfig) => void;
		onTest: (ch: ChannelConfig) => void;
	} = $props();
</script>

<div class="flex items-center justify-between">
	<div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
		{#each CHANNEL_TYPES as ct}
			<div class="bg-gray-800/40 border border-theme rounded-lg p-3 text-center">
				<div class="text-2xl mb-1">{ct.label.split(' ')[0]}</div>
				<div class="text-xs t-secondary">{ct.label.split(' ').slice(1).join(' ')}</div>
			</div>
		{/each}
	</div>
	<button onclick={onAdd}
		class="text-sm px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 t-primary font-medium transition ml-4">
		+ Add Channel
	</button>
</div>

{#if loading}
	<div class="space-y-3">{#each Array(3) as _}<Skeleton variant="card" />{/each}</div>
{:else if error}
	<div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">{error}</div>
{:else if channels.length === 0}
	<EmptyState icon="📡" title="No channels configured"
		description="Add your first channel to connect HYEM.AI with messaging platforms."
		action={{ label: '+ Add Channel', onclick: onAdd }} />
{:else}
	<div class="space-y-3">
		{#each channels as ch (ch.id)}
			<div class="surface-primary border border-theme rounded-xl p-4 {!ch.enabled ? 'opacity-60' : ''}">
				<div class="flex items-center gap-3">
					<span class="text-2xl flex-shrink-0">{TYPE_ICONS[ch.type] ?? '📡'}</span>
					<div class="flex-1 min-w-0">
						<div class="flex items-center gap-2">
							<span class="text-sm font-semibold">{ch.name}</span>
							<span class="text-xs px-1.5 py-0.5 rounded surface-secondary t-secondary">{ch.type}</span>
							{#if ch.has_token}
								<span class="text-xs text-emerald-600">🔑 token set</span>
							{:else}
								<span class="text-xs text-yellow-600">⚠️ no token</span>
							{/if}
						</div>
						{#if ch.description}<p class="text-xs t-muted mt-0.5">{ch.description}</p>{/if}
						{#if testResult?.id === ch.id}
							<div class="mt-1.5 text-xs {testResult.status === 'ok' ? 'text-emerald-400' : 'text-red-400'}">
								{#if testResult.status === 'ok'}
									✅ Connected
									{#if ch.type === 'telegram' && testResult.info?.username}· @{testResult.info.username}{/if}
									{#if ch.type === 'discord' && testResult.info?.username}· {testResult.info.username}{/if}
									{#if ch.type === 'slack' && testResult.info?.team}· {testResult.info.team}{/if}
								{:else}
									❌ {testResult.error ?? 'Connection failed'}
								{/if}
							</div>
						{/if}
					</div>
					<div class="flex items-center gap-2 flex-shrink-0">
						<button onclick={() => onTest(ch)} disabled={testingId === ch.id}
							class="text-xs px-2 py-1 rounded border border-theme t-secondary hover:surface-secondary disabled:opacity-50 transition">
							{testingId === ch.id ? '…' : 'Test'}
						</button>
						<button onclick={() => onToggle(ch)}
							class="relative inline-flex h-5 w-9 items-center rounded-full transition-colors {ch.enabled ? 'bg-emerald-600' : 'bg-gray-600'}">
							<span class="inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform {ch.enabled ? 'translate-x-4' : 'translate-x-0.5'}"></span>
						</button>
						<button onclick={() => onDelete(ch)} class="text-xs text-red-500 hover:text-red-400 px-1">✕</button>
					</div>
				</div>
			</div>
		{/each}
	</div>
{/if}
