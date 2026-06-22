<script lang="ts">
	import { onMount } from 'svelte';
	import { marked } from 'marked';
	import hljs from 'highlight.js';
	import DOMPurify from 'dompurify';

	interface Props {
		role: 'user' | 'assistant' | 'error';
		content: string;
		timestamp?: Date;
		tokens?: number;
		costUsd?: number;
		model?: string;
		streaming?: boolean;
	}

	let {
		role,
		content,
		timestamp = new Date(),
		tokens,
		costUsd,
		model,
		streaming = false,
	}: Props = $props();

	let copied = $state(false);
	let htmlContent = $state('');

	// Configure marked with highlight.js
	marked.setOptions({
		highlight: (code: string, lang: string) => {
			if (lang && hljs.getLanguage(lang)) {
				return hljs.highlight(code, { language: lang }).value;
			}
			return hljs.highlightAuto(code).value;
		},
		breaks: true,
		gfm: true,
	} as Parameters<typeof marked.setOptions>[0]);

	$effect(() => {
		if (role === 'user') {
			// User messages: plain text, preserve newlines
			htmlContent = content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
		} else if (role === 'assistant') {
			const raw = marked(content) as string;
			htmlContent = DOMPurify.sanitize(raw, {
				ADD_ATTR: ['class', 'data-lang'],
				FORBID_TAGS: ['script', 'style', 'iframe'],
			});
		} else {
			htmlContent = `<span class="text-red-400">${DOMPurify.sanitize(content)}</span>`;
		}
	});

	function formatTime(d: Date): string {
		return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
	}

	function formatCost(c: number): string {
		if (c < 0.0001) return '<$0.0001';
		return `$${c.toFixed(4)}`;
	}

	async function copyMessage() {
		await navigator.clipboard.writeText(content);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}

	function copyCode(el: HTMLButtonElement) {
		const pre = el.closest('.code-block-wrapper')?.querySelector('code');
		if (pre) {
			navigator.clipboard.writeText(pre.textContent || '');
			el.textContent = '✓ Copied';
			setTimeout(() => (el.textContent = 'Copy'), 1500);
		}
	}

	// After render, add copy buttons to code blocks
	let messageEl: HTMLDivElement;
	$effect(() => {
		if (messageEl && !streaming && role === 'assistant') {
			// Wrap pre > code in a container with a copy button
			messageEl.querySelectorAll('pre').forEach((pre) => {
				if (pre.parentElement?.classList.contains('code-block-wrapper')) return;
				const wrapper = document.createElement('div');
				wrapper.className = 'code-block-wrapper relative my-3';
				const btn = document.createElement('button');
				btn.textContent = 'Copy';
				btn.className =
					'absolute top-2 right-2 text-xs px-2 py-0.5 surface-tertiary hover:surface-hover t-secondary rounded transition';
				btn.onclick = () => copyCode(btn);
				pre.parentNode?.insertBefore(wrapper, pre);
				wrapper.appendChild(pre);
				wrapper.appendChild(btn);
			});
		}
	});
</script>

<div class="group flex gap-3 px-4 py-3 {role === 'user' ? 'justify-end' : 'justify-start'}">
	<!-- Avatar (assistant only) -->
	{#if role === 'assistant' || role === 'error'}
		<div
			class="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mt-0.5
				{role === 'error' ? 'bg-red-900/60 text-red-400' : 'bg-emerald-900/60 text-emerald-400'}"
		>
			{role === 'error' ? '!' : 'AI'}
		</div>
	{/if}

	<!-- Bubble -->
	<div class="flex flex-col {role === 'user' ? 'items-end' : 'items-start'} max-w-[78%]">
		<div
			class="relative rounded-2xl px-4 py-3 text-sm leading-relaxed
				{role === 'user'
					? 'bg-blue-600/25 border border-blue-500/20 t-primary'
					: role === 'error'
						? 'bg-red-900/20 border border-red-500/20 t-primary'
						: 'surface-secondary border border-theme t-primary'}
			"
		>
			<!-- Copy bubble button (hover) -->
			{#if !streaming}
				<button
					onclick={copyMessage}
					class="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 transition text-xs
						px-1.5 py-0.5 surface-tertiary hover:surface-hover t-secondary rounded"
					title="Copy message"
				>
					{copied ? '✓' : '⧉'}
				</button>
			{/if}

			<!-- Markdown content -->
			<div
				bind:this={messageEl}
				class="prose-chat {streaming ? 'streaming-cursor' : ''}"
			>
				{@html htmlContent}
			</div>

			<!-- Streaming cursor -->
			{#if streaming}
				<span class="inline-block w-0.5 h-4 bg-emerald-400 animate-pulse ml-0.5 align-middle"></span>
			{/if}
		</div>

		<!-- Meta row -->
		<div class="flex items-center gap-2 mt-1 px-1 text-xs t-muted">
			<span>{formatTime(timestamp)}</span>
			{#if model && !streaming}
				<span class="t-muted">·</span>
				<span class="font-mono t-muted">{model}</span>
			{/if}
			{#if tokens && !streaming}
				<span class="t-muted">·</span>
				<span>{tokens.toLocaleString()} tok</span>
			{/if}
			{#if costUsd !== undefined && costUsd > 0 && !streaming}
				<span class="t-muted">·</span>
				<span class="text-emerald-700">{formatCost(costUsd)}</span>
			{/if}
		</div>
	</div>

	<!-- Avatar (user) -->
	{#if role === 'user'}
		<div
			class="flex-shrink-0 w-7 h-7 rounded-full bg-blue-900/60 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5"
		>
			U
		</div>
	{/if}
</div>

<style>
	/* Markdown prose styles — theme-aware */
	:global(.prose-chat h1, .prose-chat h2, .prose-chat h3) {
		color: var(--color-text-primary);
		font-weight: 600;
		margin: 0.75em 0 0.25em;
	}
	:global(.prose-chat h1) { font-size: 1.2em; }
	:global(.prose-chat h2) { font-size: 1.1em; }
	:global(.prose-chat h3) { font-size: 1em; }
	:global(.prose-chat p) { margin: 0.4em 0; }
	:global(.prose-chat ul, .prose-chat ol) {
		margin: 0.4em 0;
		padding-left: 1.4em;
	}
	:global(.prose-chat li) { margin: 0.15em 0; }
	:global(.prose-chat code:not(pre code)) {
		background: rgba(16, 185, 129, 0.12);
		color: #6ee7b7;
		padding: 0.1em 0.35em;
		border-radius: 0.25em;
		font-size: 0.875em;
		font-family: 'JetBrains Mono', 'Fira Code', monospace;
	}
	:global(.prose-chat pre) {
		background: var(--color-bg-base);
		border: 1px solid var(--color-border);
		border-radius: 0.5em;
		padding: 1em;
		overflow-x: auto;
		font-size: 0.82em;
		line-height: 1.6;
		margin: 0.5em 0;
	}
	:global(.prose-chat pre code) {
		background: none;
		color: inherit;
		padding: 0;
		font-family: 'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace;
	}
	:global(.prose-chat table) {
		border-collapse: collapse;
		width: 100%;
		margin: 0.5em 0;
		font-size: 0.875em;
	}
	:global(.prose-chat th, .prose-chat td) {
		border: 1px solid var(--color-border);
		padding: 0.4em 0.75em;
		text-align: left;
	}
	:global(.prose-chat th) { background: var(--color-bg-secondary); color: var(--color-text-secondary); }
	:global(.prose-chat td) { color: var(--color-text-muted); }
	:global(.prose-chat blockquote) {
		border-left: 3px solid var(--color-border);
		margin: 0.5em 0;
		padding: 0.25em 0.75em;
		color: var(--color-text-muted);
		font-style: italic;
	}
	:global(.prose-chat a) { color: #60a5fa; text-decoration: underline; }
	:global(.prose-chat hr) { border-color: var(--color-border); margin: 0.75em 0; }
	:global(.code-block-wrapper) { position: relative; }
	:global(.streaming-cursor::after) { display: none; }
</style>
