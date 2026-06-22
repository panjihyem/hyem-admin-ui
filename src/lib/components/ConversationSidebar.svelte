<script lang="ts">
	import { base } from '$app/paths';
	import type { ChatSession } from '$lib/api';

	let {
		sessions = [],
		activeSessionId = null,
		onNewChat,
		onSelect,
		onDelete,
		onRename,
	}: {
		sessions: ChatSession[];
		activeSessionId: string | null;
		onNewChat: () => void;
		onSelect: (id: string) => void;
		onDelete: (id: string) => void;
		onRename: (id: string, title: string) => void;
	} = $props();

	let open = $state(true);
	let editingId = $state<string | null>(null);
	let editValue = $state('');

	type Group = { label: string; items: ChatSession[] };

	function groupByDate(items: ChatSession[]): Group[] {
		const now = Date.now();
		const DAY = 86400000;
		const todayStr = new Date().toDateString();
		const yestStr = new Date(now - DAY).toDateString();
		const weekAgo = now - 7 * DAY;
		const buckets: Record<string, ChatSession[]> = {
			'Today': [], 'Yesterday': [], 'Last 7 days': [], 'Older': [],
		};
		for (const s of items) {
			const d = new Date(s.updated_at);
			const ds = d.toDateString();
			if (ds === todayStr) buckets['Today'].push(s);
			else if (ds === yestStr) buckets['Yesterday'].push(s);
			else if (d.getTime() >= weekAgo) buckets['Last 7 days'].push(s);
			else buckets['Older'].push(s);
		}
		return (Object.entries(buckets) as [string, ChatSession[]][])
			.filter(([, items]) => items.length > 0)
			.map(([label, items]) => ({ label, items }));
	}

	let groups = $derived(groupByDate(sessions));

	function handleDelete(e: MouseEvent, id: string) {
		e.stopPropagation();
		onDelete(id);
	}

	function startRename(e: MouseEvent, s: ChatSession) {
		e.preventDefault();
		editingId = s.id;
		editValue = s.title;
	}

	function commitRename() {
		if (editingId && editValue.trim()) {
			onRename(editingId, editValue.trim());
		}
		editingId = null;
	}

	function cancelRename() {
		editingId = null;
	}
</script>

<!-- Sidebar panel -->
<aside
	class="relative flex h-full flex-shrink-0 transition-all duration-200
		{open ? 'w-64' : 'w-0 overflow-hidden'}"
	style="background: var(--color-bg-base);"
>
	<div class="w-64 flex flex-col h-full min-w-0 border-r border-theme">
		<!-- Header -->
		<div class="px-4 py-4 flex items-center justify-between">
			<span class="text-base font-semibold t-primary tracking-tight select-none">
				HYEM<span class="text-blue-400">.AI</span>
			</span>
			<button
				onclick={() => open = false}
				class="p-1.5 rounded-md t-muted hover:t-secondary hover:surface-secondary transition"
				aria-label="Collapse sidebar"
			>
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7"/>
				</svg>
			</button>
		</div>

		<!-- New Chat -->
		<div class="px-3 pb-3">
			<button
				onclick={onNewChat}
				class="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl
					surface-secondary hover:surface-tertiary text-sm t-primary font-medium transition"
			>
				<svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
				</svg>
				New Chat
			</button>
		</div>

		<!-- Session list -->
		<div class="flex-1 overflow-y-auto px-2 py-1">
			{#if sessions.length === 0}
				<p class="text-xs t-muted text-center px-3 py-8 leading-relaxed">
					No conversations yet.<br/>Start chatting below!
				</p>
			{:else}
				{#each groups as group}
					<div class="mb-4">
						<p class="text-xs t-muted font-medium px-3 py-1 uppercase tracking-wide">{group.label}</p>
						{#each group.items as s}
							<button
								onclick={() => onSelect(s.id)}
								class="group w-full flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg text-left transition
									{activeSessionId === s.id
										? 'surface-secondary t-primary'
										: 't-muted hover:surface-primary hover:t-secondary'}"
							>
								<svg class="w-3.5 h-3.5 flex-shrink-0 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/>
								</svg>

								{#if editingId === s.id}
									<!-- svelte-ignore a11y_autofocus -->
									<input
										type="text"
										bind:value={editValue}
										autofocus
										onblur={commitRename}
										onkeydown={(e) => {
											if (e.key === 'Enter') commitRename();
											if (e.key === 'Escape') cancelRename();
										}}
										onclick={(e) => e.stopPropagation()}
										class="flex-1 text-sm bg-transparent border-b border-blue-500 outline-none min-w-0 t-primary"
									/>
								{:else}
									<span
										role="textbox"
										tabindex="-1"
										class="flex-1 text-sm truncate min-w-0"
										ondblclick={(e) => startRename(e, s)}
									>{s.title}</span>
								{/if}

								{#if s.message_count > 0}
									<span class="text-[10px] t-muted opacity-60 flex-shrink-0">{s.message_count}</span>
								{/if}

								<span
									role="button"
									tabindex="0"
									onclick={(e) => handleDelete(e, s.id)}
									onkeydown={(e) => e.key === 'Enter' && handleDelete(e as unknown as MouseEvent, s.id)}
									class="opacity-0 group-hover:opacity-100 flex-shrink-0 p-0.5 t-muted hover:text-red-500 transition rounded cursor-pointer"
									aria-label="Delete conversation"
								>
									<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
										<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
									</svg>
								</span>
							</button>
						{/each}
					</div>
				{/each}
			{/if}
		</div>

		<!-- Bottom: Admin link -->
		<div class="px-3 py-3 border-t border-theme">
			<a
				href="{base}/dashboard"
				class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm t-muted
					hover:surface-primary hover:t-secondary transition"
			>
				<svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
						d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
				</svg>
				Admin Panel
			</a>
		</div>
	</div>
</aside>

<!-- Expand button (when sidebar is collapsed) -->
{#if !open}
	<button
		onclick={() => open = true}
		class="fixed top-3 left-3 z-50 p-2 surface-primary hover:surface-secondary border border-theme rounded-lg
			t-muted hover:t-primary transition shadow-lg"
		aria-label="Expand sidebar"
	>
		<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
		</svg>
	</button>
{/if}
