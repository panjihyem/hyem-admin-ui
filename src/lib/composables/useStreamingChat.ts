import { tick } from 'svelte';

export interface Message {
	id: number;
	role: 'user' | 'assistant' | 'error';
	content: string;
	timestamp: Date;
	tokens?: number;
	costUsd?: number;
	model?: string;
}

export interface StreamingChatOptions {
	getModel: () => string;
	getProvider: () => string;
	getSystemPrompt: () => string;
	getTemperature: () => number;
	getMaxTokens: () => number;
	getMessages: () => Message[];
	setMessages: (msgs: Message[]) => void;
	getStreamingContent: () => string;
	setStreamingContent: (content: string) => void;
	setStreaming: (streaming: boolean) => void;
	addSessionTokens: (tokens: number) => void;
	addSessionCost: (cost: number) => void;
	getMsgId: () => number;
	setMsgId: (id: number) => void;
	scrollToBottom: () => void;
	getSessionId?: () => string | null;
	onToolCall?: (name: string) => void;
	onToolResult?: () => void;
	onDone?: (meta: Record<string, unknown>) => void;
}

export function createStreamingChat(opts: StreamingChatOptions) {
	let abortController: AbortController | null = null;

	async function sendMessage(text: string) {
		const userMsg: Message = {
			id: opts.getMsgId() + 1,
			role: 'user',
			content: text,
			timestamp: new Date(),
		};
		opts.setMsgId(userMsg.id);
		opts.setMessages([...opts.getMessages(), userMsg]);
		opts.setStreaming(true);
		opts.setStreamingContent('');
		abortController = new AbortController();

		await tick();
		opts.scrollToBottom();

		try {
			const messages = opts.getMessages();
			const sessionId = opts.getSessionId?.() ?? null;
			const bodyObj: Record<string, unknown> = {
				message: text,
				model: opts.getModel(),
				provider: opts.getProvider(),
				system_prompt: opts.getSystemPrompt(),
				temperature: opts.getTemperature(),
				max_tokens: opts.getMaxTokens(),
				history: messages
					.filter(m => m.role === 'user' || m.role === 'assistant')
					.slice(-20)
					.map(m => ({ role: m.role, content: m.content })),
			};
			if (sessionId) bodyObj.session_id = sessionId;
			const body = JSON.stringify(bodyObj);

			const res = await fetch('/admin/api/chat/stream', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body,
				signal: abortController.signal,
			});

			if (!res.ok) {
				throw new Error(`HTTP ${res.status}: ${await res.text()}`);
			}

			const reader = res.body!.getReader();
			const decoder = new TextDecoder();
			let buffer = '';
			let finalMeta: { tokens_in?: number; tokens_out?: number; cost_usd?: number; model?: string } = {};

			while (true) {
				const { done, value } = await reader.read();
				if (done) break;

				buffer += decoder.decode(value, { stream: true });
				const lines = buffer.split('\n');
				buffer = lines.pop() ?? '';

				for (const line of lines) {
					if (!line.startsWith('data: ')) continue;
					const raw = line.slice(6).trim();
					if (raw === '[DONE]') break;

					try {
						const evt = JSON.parse(raw);
						if (evt.error) {
							throw new Error(evt.error);
						}
						if (evt.token !== undefined) {
							opts.setStreamingContent(opts.getStreamingContent() + evt.token);
							opts.onToolCall?.('');
							await tick();
							opts.scrollToBottom();
						}
						if (evt.tool_call) {
							opts.onToolCall?.(String(evt.tool_call));
							await tick();
							opts.scrollToBottom();
						}
						if (evt.tool_result) {
							opts.onToolResult?.();
							await tick();
						}
						if (evt.done) {
							finalMeta = evt;
							opts.onDone?.(evt);
						}
					} catch (parseErr) {
						if ((parseErr as Error).message !== '[object Object]') {
							throw parseErr;
						}
					}
				}
			}

			// Finalize assistant message
			const tokensOut = finalMeta.tokens_out ?? Math.ceil(opts.getStreamingContent().length / 4);
			const cost = finalMeta.cost_usd ?? 0;
			opts.addSessionTokens(tokensOut);
			opts.addSessionCost(cost);

			const nextId = opts.getMsgId() + 1;
			opts.setMsgId(nextId);
			const assistantMsg: Message = {
				id: nextId,
				role: 'assistant',
				content: opts.getStreamingContent(),
				timestamp: new Date(),
				tokens: tokensOut,
				costUsd: cost,
				model: finalMeta.model ?? opts.getModel(),
			};
			opts.setMessages([...opts.getMessages(), assistantMsg]);
		} catch (err: unknown) {
			const errMsg = err instanceof Error && err.name === 'AbortError'
				? 'Generation stopped.'
				: `Error: ${err instanceof Error ? err.message : String(err)}`;

			const nextId = opts.getMsgId() + 1;
			opts.setMsgId(nextId);
			opts.setMessages([...opts.getMessages(), {
				id: nextId,
				role: 'error',
				content: errMsg,
				timestamp: new Date(),
			}]);
		} finally {
			opts.setStreaming(false);
			opts.setStreamingContent('');
			abortController = null;
			await tick();
			opts.scrollToBottom();
		}
	}

	function stopGeneration() {
		abortController?.abort();
	}

	return { sendMessage, stopGeneration };
}
