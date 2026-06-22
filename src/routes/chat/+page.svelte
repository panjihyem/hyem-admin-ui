<script lang="ts">
	import { onMount, tick } from 'svelte';
	import ChatMessage from '$lib/components/ChatMessage.svelte';
	import ChatInput from '$lib/components/ChatInput.svelte';
	import ChatSettings from '$lib/components/chat/ChatSettings.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import { getChatModels, createSession, listSessions, getSessionMessages, deleteSession as apiDeleteSession, type ChatModelGroup, type ChatSession } from '$lib/api';
	import { createStreamingChat, type Message } from '$lib/composables/useStreamingChat';
	import { toast } from '$lib/stores/toast';

	// ── State ──────────────────────────────────────────
	let value = $state(''); // bound to ChatInput
	let messages = $state<Message[]>([]);
	let streaming = $state(false);
	let streamingContent = $state('');
	let sessionTokens = $state(0);
	let sessionCost = $state(0);
	let msgIdCounter = $state(0);

	// Server-side session
	let currentSessionId = $state<string | null>(null);
	let serverSessions = $state<ChatSession[]>([]);

	// Settings (persisted to localStorage)
	let selectedProvider = $state('gemini');
	let selectedModel = $state('gemini-2.5-flash');
	let systemPrompt = $state('');
	let temperature = $state(0.7);
	let maxTokens = $state(4096);
	let settingsOpen = $state(true);

	// Model list
	let providerGroups = $state<ChatModelGroup[]>([]);
	let modelsLoading = $state(true);

	// UI state
	let showClearModal = $state(false);
	let messagesEl: HTMLDivElement;

	// ── Streaming chat composable ────────────────────────
	const { sendMessage, stopGeneration } = createStreamingChat({
		getModel: () => selectedModel,
		getProvider: () => selectedProvider,
		getSystemPrompt: () => systemPrompt,
		getTemperature: () => temperature,
		getMaxTokens: () => maxTokens,
		getMessages: () => messages,
		setMessages: (msgs) => { messages = msgs; },
		getStreamingContent: () => streamingContent,
		setStreamingContent: (c) => { streamingContent = c; },
		setStreaming: (s) => { streaming = s; },
		addSessionTokens: (t) => { sessionTokens += t; },
		addSessionCost: (c) => { sessionCost += c; },
		getMsgId: () => msgIdCounter,
		setMsgId: (id) => { msgIdCounter = id; },
		scrollToBottom,
		getSessionId: () => currentSessionId,
	});

	// ── Lifecycle ────────────────────────────────────────
	onMount(() => {
		loadSettings();
		fetchModels();
		loadServerSessions();
	});

	async function loadServerSessions() {
		try {
			const r = await listSessions({ limit: 50 });
			serverSessions = r.sessions;
		} catch (e) {
			toast.error(`Failed to load sessions: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	async function startNewServerSession(): Promise<string> {
		try {
			const session = await createSession({
				model: selectedModel,
				provider: selectedProvider,
				system_prompt: systemPrompt,
			});
			currentSessionId = session.id;
			serverSessions = [session, ...serverSessions];
			return session.id;
		} catch {
			return '';
		}
	}

	function loadSettings() {
		try {
			const s = localStorage.getItem('chat_settings');
			if (s) {
				const d = JSON.parse(s);
				if (d.provider) selectedProvider = d.provider;
				if (d.model) selectedModel = d.model;
				if (d.systemPrompt !== undefined) systemPrompt = d.systemPrompt;
				if (d.temperature !== undefined) temperature = d.temperature;
				if (d.maxTokens) maxTokens = d.maxTokens;
			}
		} catch {
			// ignore
		}
	}

	function saveSettings() {
		localStorage.setItem(
			'chat_settings',
			JSON.stringify({ provider: selectedProvider, model: selectedModel, systemPrompt, temperature, maxTokens })
		);
	}

	$effect(() => {
		selectedProvider; selectedModel; systemPrompt; temperature; maxTokens;
		saveSettings();
	});

	async function fetchModels() {
		modelsLoading = true;
		try {
			const data = await getChatModels();
			providerGroups = data.providers || [];
			const allModels = providerGroups.flatMap(g => g.models.map(m => ({ ...m, provider: g.provider })));
			const found = allModels.find(m => m.model_id === selectedModel && m.provider === selectedProvider);
			if (!found && allModels.length > 0) {
				selectedProvider = providerGroups[0].provider;
				selectedModel = providerGroups[0].models[0].model_id;
			}
		} catch (e) {
			toast.error(`Failed to load models: ${e instanceof Error ? e.message : 'Unknown error'}`);
		} finally {
			modelsLoading = false;
		}
	}

	// ── Helpers ──────────────────────────────────────────
	async function handleSend(text: string) {
		if (streaming) return;
		if (!currentSessionId) {
			await startNewServerSession();
		}
		sendMessage(text);
	}

	function scrollToBottom() {
		if (messagesEl) {
			messagesEl.scrollTop = messagesEl.scrollHeight;
		}
	}

	// ── Conversation management ───────────────────────────
	function requestClear() {
		if (messages.length === 0) return;
		showClearModal = true;
	}

	function confirmClear() {
		messages = [];
		streamingContent = '';
		sessionTokens = 0;
		sessionCost = 0;
		currentSessionId = null;
		showClearModal = false;
	}

	function exportJSON() {
		const data = {
			exported: new Date().toISOString(),
			model: selectedModel,
			provider: selectedProvider,
			system_prompt: systemPrompt,
			session_tokens: sessionTokens,
			session_cost_usd: sessionCost,
			messages: messages.map(m => ({
				role: m.role,
				content: m.content,
				timestamp: m.timestamp.toISOString(),
				tokens: m.tokens,
				cost_usd: m.costUsd,
				model: m.model,
			})),
		};
		download('chat-export.json', JSON.stringify(data, null, 2), 'application/json');
	}

	function exportTXT() {
		const lines = messages.map(m =>
			`[${m.timestamp.toLocaleTimeString()}] ${m.role.toUpperCase()}:\n${m.content}\n`
		);
		download('chat-export.txt', lines.join('\n'), 'text/plain');
	}

	function download(filename: string, content: string, mime: string) {
		const blob = new Blob([content], { type: mime });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = filename;
		a.click();
		URL.revokeObjectURL(url);
	}

	function selectModel(provider: string, modelId: string) {
		selectedProvider = provider;
		selectedModel = modelId;
	}

	async function loadSession(sessionId: string) {
		try {
			const data = await getSessionMessages(sessionId);
			currentSessionId = sessionId;
			messages = data.messages.map((m, i) => ({
				id: i + 1,
				role: m.role as 'user' | 'assistant',
				content: m.content,
				timestamp: new Date(m.created_at),
				tokens: m.tokens,
				costUsd: m.cost_usd,
				model: m.model || undefined,
			}));
			msgIdCounter = messages.length;
			sessionTokens = data.session.total_tokens;
			sessionCost = data.session.total_cost_usd;
			if (data.session.model) selectedModel = data.session.model;
			if (data.session.provider) selectedProvider = data.session.provider;
			await tick();
			scrollToBottom();
		} catch (e) {
			toast.error(`Failed to load session: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}

	async function handleDeleteSession(sessionId: string) {
		try {
			await apiDeleteSession(sessionId);
			serverSessions = serverSessions.filter(s => s.id !== sessionId);
			if (currentSessionId === sessionId) {
				confirmClear();
			}
		} catch (e) {
			toast.error(`Failed to delete session: ${e instanceof Error ? e.message : 'Unknown error'}`);
		}
	}
</script>

<svelte:head>
	<title>Chat / Playground — HYEM.AI Admin</title>
	<link
		rel="stylesheet"
		href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/styles/github-dark.min.css"
	/>
</svelte:head>

<div class="flex h-full overflow-hidden">
	<!-- ── Left: Settings Panel ───────────────────────────── -->
	<ChatSettings
		open={settingsOpen}
		{providerGroups}
		{modelsLoading}
		{selectedProvider}
		{selectedModel}
		{systemPrompt}
		{temperature}
		{maxTokens}
		{messages}
		onclose={() => (settingsOpen = false)}
		onselectmodel={selectModel}
		onsystemprompt={(v) => (systemPrompt = v)}
		ontemperature={(v) => (temperature = v)}
		onmaxtokens={(v) => (maxTokens = v)}
		onexportjson={exportJSON}
		onexporttxt={exportTXT}
	/>

	<!-- ── Right: Chat Area ───────────────────────────────── -->
	<div class="flex-1 flex flex-col min-w-0 overflow-hidden">
		<!-- Toolbar -->
		<div class="flex items-center justify-between px-4 py-3 border-b border-theme surface-primary flex-shrink-0">
			<div class="flex items-center gap-2">
				{#if !settingsOpen}
					<button
						onclick={() => (settingsOpen = true)}
						class="t-muted hover:t-secondary transition p-1 rounded"
						title="Open settings"
						aria-label="Open settings"
					>
						<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
								d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
						</svg>
					</button>
				{/if}

				<h1 class="text-sm font-semibold t-primary">Chat / Playground</h1>
			</div>

			<div class="flex items-center gap-3">
				{#if serverSessions.length > 0}
					<select
						onchange={(e) => {
							const val = (e.target as HTMLSelectElement).value;
							if (val) loadSession(val);
						}}
						class="text-xs surface-secondary border border-theme rounded-lg px-2 py-1.5 t-secondary max-w-[160px]"
					>
						<option value="">Sessions...</option>
						{#each serverSessions as s}
							<option value={s.id} selected={s.id === currentSessionId}>
								{s.title.slice(0, 30)} ({s.message_count} msgs)
							</option>
						{/each}
					</select>
				{/if}

				{#if sessionTokens > 0}
					<span class="text-xs t-muted">
						{sessionTokens.toLocaleString()} tok
						{#if sessionCost > 0}
							· <span class="text-emerald-700">${sessionCost.toFixed(4)}</span>
						{/if}
					</span>
				{/if}

				<button
					onclick={requestClear}
					disabled={messages.length === 0}
					class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary
						hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition"
				>
					New Chat
				</button>
			</div>
		</div>

		<!-- Messages -->
		<div
			bind:this={messagesEl}
			class="flex-1 overflow-y-auto py-4"
		>
			{#if messages.length === 0 && !streaming}
				<div class="h-full flex items-center justify-center">
					<EmptyState
						icon="💬"
						title="Start a conversation"
						description="Select a model in the settings panel and type your first message."
					/>
				</div>
			{:else}
				{#each messages as msg (msg.id)}
					<ChatMessage
						role={msg.role}
						content={msg.content}
						timestamp={msg.timestamp}
						tokens={msg.tokens}
						costUsd={msg.costUsd}
						model={msg.model}
					/>
				{/each}

				{#if streaming}
					{#if streamingContent}
						<ChatMessage
							role="assistant"
							content={streamingContent}
							timestamp={new Date()}
							model={selectedModel}
							streaming={true}
						/>
					{:else}
						<div class="flex items-center gap-3 px-4 py-3">
							<div class="w-7 h-7 rounded-full bg-emerald-900/60 text-emerald-400 flex items-center justify-center text-xs font-bold">
								AI
							</div>
							<div class="flex gap-1 items-center">
								<span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:0ms"></span>
								<span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:150ms"></span>
								<span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:300ms"></span>
							</div>
						</div>
					{/if}
				{/if}
			{/if}
		</div>

		<!-- Input -->
		<ChatInput
			bind:value
			streaming={streaming}
			onsubmit={handleSend}
			onstop={stopGeneration}
		/>
	</div>
</div>

<!-- Confirm clear modal -->
<Modal bind:open={showClearModal} title="Clear conversation?">
	<p class="text-sm t-secondary mb-5">
		This will remove all {messages.length} messages. This cannot be undone.
	</p>
	<div class="flex gap-3">
		<button
			onclick={() => (showClearModal = false)}
			class="flex-1 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary text-sm transition"
		>
			Cancel
		</button>
		<button
			onclick={confirmClear}
			class="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 t-primary text-sm font-medium transition"
		>
			Clear
		</button>
	</div>
</Modal>
