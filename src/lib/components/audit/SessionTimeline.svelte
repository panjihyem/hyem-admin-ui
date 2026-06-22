<script lang="ts">
	import { getSessionMessages, type ChatSession, type SessionMessage } from '$lib/api';

	interface Props {
		session: ChatSession;
	}

	let { session }: Props = $props();
	let messages = $state<SessionMessage[]>([]);
	let loading = $state(true);
	let expanded = $state(false);

	async function loadMessages() {
		if (messages.length > 0) {
			expanded = !expanded;
			return;
		}
		loading = true;
		try {
			const data = await getSessionMessages(session.id);
			messages = data.messages;
			expanded = true;
		} catch {}
		loading = false;
	}

	function formatTime(ts: string): string {
		try {
			return new Date(ts).toLocaleString('en-GB', {
				month: 'short', day: 'numeric',
				hour: '2-digit', minute: '2-digit',
			});
		} catch { return ts; }
	}
</script>

<div class="surface-primary border border-theme rounded-xl overflow-hidden">
	<!-- Session Header (clickable) -->
	<button
		onclick={loadMessages}
		class="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800/20 transition text-left"
	>
		<div class="flex-1 min-w-0">
			<div class="flex items-center gap-2">
				<span class="font-medium t-primary truncate">{session.title}</span>
				{#if session.model}
					<span class="text-xs surface-secondary px-2 py-0.5 rounded t-muted font-mono">{session.model}</span>
				{/if}
			</div>
			<div class="flex items-center gap-3 mt-1 text-xs t-muted">
				<span>{session.message_count} messages</span>
				<span>{session.total_tokens.toLocaleString()} tok</span>
				<span>${session.total_cost_usd.toFixed(4)}</span>
				<span>{formatTime(session.updated_at)}</span>
			</div>
		</div>
		<span class="t-muted text-xs ml-2">{expanded ? '▼' : '▶'}</span>
	</button>

	<!-- Messages Timeline -->
	{#if expanded}
		<div class="border-t border-theme px-4 py-3 space-y-3 max-h-[500px] overflow-y-auto">
			{#if loading}
				<div class="text-sm t-muted animate-pulse text-center py-4">Loading messages...</div>
			{:else if messages.length === 0}
				<div class="text-sm t-muted text-center py-4">No messages yet</div>
			{:else}
				{#each messages as msg}
					<div class="flex gap-3">
						<div class="flex-shrink-0 mt-1">
							{#if msg.role === 'user'}
								<div class="w-6 h-6 rounded-full bg-blue-900/60 text-blue-400 flex items-center justify-center text-[10px] font-bold">U</div>
							{:else}
								<div class="w-6 h-6 rounded-full bg-emerald-900/60 text-emerald-400 flex items-center justify-center text-[10px] font-bold">AI</div>
							{/if}
						</div>
						<div class="flex-1 min-w-0">
							<div class="flex items-center gap-2 text-[10px] t-muted mb-0.5">
								<span class="font-medium uppercase">{msg.role}</span>
								<span>{formatTime(msg.created_at)}</span>
								{#if msg.tokens > 0}
									<span>{msg.tokens} tok</span>
								{/if}
								{#if msg.cost_usd > 0}
									<span>${msg.cost_usd.toFixed(6)}</span>
								{/if}
							</div>
							<div class="text-sm t-secondary whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
								{msg.content.length > 500 ? msg.content.slice(0, 500) + '...' : msg.content}
							</div>
						</div>
					</div>
				{/each}
			{/if}
		</div>
	{/if}
</div>
