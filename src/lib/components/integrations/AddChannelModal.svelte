<script lang="ts">
	import Modal from '$lib/components/Modal.svelte';
	import type { ChannelAddBody } from '$lib/api';

	const CHANNEL_TYPES = [
		{ id: 'telegram', label: '📱 Telegram Bot' },
		{ id: 'whatsapp', label: '💬 WhatsApp Business' },
		{ id: 'discord', label: '🎮 Discord Bot' },
		{ id: 'slack', label: '💼 Slack App' },
	];

	let {
		open = $bindable(false),
		submitting = false,
		error = '',
		onsubmit,
	}: {
		open: boolean;
		submitting: boolean;
		error: string;
		onsubmit: (body: ChannelAddBody) => void;
	} = $props();

	let addType = $state('telegram');
	let addName = $state('');
	let addToken = $state('');
	let addDescription = $state('');
	let waPhoneNumberId = $state('');
	let waAccessToken = $state('');
	let waVerifyToken = $state('');
	let slackBotToken = $state('');
	let slackAppToken = $state('');
	let slackSigningSecret = $state('');

	let webhookHint = $derived(
		addType === 'whatsapp' ? 'Webhook URL: https://your-domain/admin/webhook/whatsapp' : ''
	);

	export function resetForm() {
		addName = ''; addToken = ''; addDescription = '';
		waPhoneNumberId = ''; waAccessToken = ''; waVerifyToken = '';
		slackBotToken = ''; slackAppToken = ''; slackSigningSecret = '';
	}

	function buildBody(): ChannelAddBody {
		const base = { type: addType, name: addName, description: addDescription, enabled: true };
		if (addType === 'telegram' || addType === 'discord') return { ...base, token: addToken };
		if (addType === 'whatsapp') return { ...base, phone_number_id: waPhoneNumberId, access_token: waAccessToken, verify_token: waVerifyToken };
		if (addType === 'slack') return { ...base, bot_token: slackBotToken, app_token: slackAppToken, signing_secret: slackSigningSecret };
		return { ...base, token: addToken };
	}

	function handleSubmit() {
		onsubmit(buildBody());
	}
</script>

<Modal bind:open title="Add Channel Integration">
	<div class="space-y-4">
		<div>
			<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Platform</label>
			<select bind:value={addType} class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2">
				{#each CHANNEL_TYPES as ct}
					<option value={ct.id}>{ct.label}</option>
				{/each}
			</select>
		</div>
		<div>
			<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Name</label>
			<input type="text" bind:value={addName} placeholder="e.g. Main Bot"
				class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2" />
		</div>
		{#if addType === 'telegram' || addType === 'discord'}
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Bot Token</label>
				<input type="password" bind:value={addToken} placeholder="Paste token here…"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
				<p class="text-xs t-muted mt-1">{addType === 'telegram' ? 'Get from @BotFather' : 'Get from Discord Developer Portal'}</p>
			</div>
		{:else if addType === 'whatsapp'}
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Phone Number ID</label>
				<input type="text" bind:value={waPhoneNumberId} placeholder="123456789012345"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
			</div>
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Access Token</label>
				<input type="password" bind:value={waAccessToken} placeholder="EAABwz…"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
			</div>
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Verify Token</label>
				<input type="text" bind:value={waVerifyToken} placeholder="Any secret string"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2" />
				{#if webhookHint}<p class="text-xs t-muted mt-1">{webhookHint}</p>{/if}
			</div>
		{:else if addType === 'slack'}
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Bot Token (xoxb-…)</label>
				<input type="password" bind:value={slackBotToken} placeholder="xoxb-..."
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
				<p class="text-xs t-muted mt-1">Required. Get from OAuth & Permissions in your Slack App.</p>
			</div>
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">App Token (xapp-…) <span class="t-muted">(optional)</span></label>
				<input type="password" bind:value={slackAppToken} placeholder="xapp-1-…"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
			</div>
			<div>
				<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Signing Secret</label>
				<input type="password" bind:value={slackSigningSecret} placeholder="Signing secret"
					class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono" />
			</div>
		{/if}
		<div>
			<label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Description <span class="t-muted">(optional)</span></label>
			<input type="text" bind:value={addDescription} placeholder="Brief description…"
				class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2" />
		</div>
		{#if error}<p class="text-sm text-red-400">{error}</p>{/if}
		<div class="flex gap-3 pt-1">
			<button onclick={() => (open = false)}
				class="flex-1 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary text-sm transition">Cancel</button>
			<button onclick={handleSubmit} disabled={submitting || !addName.trim()}
				class="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 t-primary text-sm font-medium transition">
				{submitting ? 'Adding…' : 'Add Channel'}
			</button>
		</div>
	</div>
</Modal>
