<script lang="ts">
	interface Props {
		value?: string;
		disabled?: boolean;
		streaming?: boolean;
		onsubmit: (message: string) => void;
		onstop?: () => void;
	}

	let { value = $bindable(''), disabled = false, streaming = false, onsubmit, onstop }: Props = $props();

	let textarea: HTMLTextAreaElement;
	// Rough token estimate: ~4 chars per token
	let tokenEstimate = $derived(Math.ceil(value.length / 4));

	function autoResize() {
		if (!textarea) return;
		textarea.style.height = 'auto';
		textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
			e.preventDefault();
			submit();
		}
	}

	function submit() {
		const msg = value.trim();
		if (!msg || disabled || streaming) return;
		onsubmit(msg);
		value = '';
		if (textarea) {
			textarea.style.height = 'auto';
		}
	}

	function handleStop() {
		onstop?.();
	}

	$effect(() => {
		autoResize();
	});
</script>

<div class="border-t border-theme surface-primary px-4 py-3">
	<div class="flex items-end gap-2">
		<!-- Textarea -->
		<div class="flex-1 relative">
			<textarea
				bind:this={textarea}
				bind:value
				onkeydown={handleKeydown}
				oninput={autoResize}
				rows="1"
				placeholder="Type a message… (Ctrl+Enter to send)"
				disabled={disabled && !streaming}
				class="w-full resize-none rounded-xl surface-secondary border border-theme t-primary
					placeholder-gray-500 text-sm px-4 py-3 pr-16 focus:outline-none focus:ring-1
					focus:ring-blue-500/50 focus:border-blue-500/50 transition
					disabled:opacity-50 min-h-[44px] max-h-[200px] leading-relaxed"
			></textarea>

			<!-- Token counter (bottom-right of textarea) -->
			{#if value.length > 0}
				<span
					class="absolute bottom-2.5 right-3 text-xs t-muted pointer-events-none select-none"
					title="Estimated token count"
				>
					~{tokenEstimate}t
				</span>
			{/if}
		</div>

		<!-- Send / Stop button -->
		{#if streaming}
			<button
				onclick={handleStop}
				class="flex-shrink-0 w-10 h-10 rounded-xl bg-red-600 hover:bg-red-500 t-primary
					flex items-center justify-center transition focus:outline-none focus:ring-2 focus:ring-red-500"
				title="Stop generation"
				aria-label="Stop generation"
			>
				<!-- Stop icon (square) -->
				<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
					<rect x="6" y="6" width="12" height="12" rx="1" />
				</svg>
			</button>
		{:else}
			<button
				onclick={submit}
				disabled={!value.trim() || disabled}
				class="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40
					disabled:cursor-not-allowed t-primary flex items-center justify-center transition
					focus:outline-none focus:ring-2 focus:ring-blue-500"
				title="Send message (Ctrl+Enter)"
				aria-label="Send message"
			>
				<!-- Send icon -->
				<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
						d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
				</svg>
			</button>
		{/if}
	</div>

	<!-- Hint row -->
	<div class="flex items-center justify-between mt-1.5 px-1">
		<span class="text-xs t-muted">Ctrl+Enter to send · Shift+Enter for newline</span>
		{#if streaming}
			<span class="text-xs text-emerald-600 animate-pulse">Generating…</span>
		{/if}
	</div>
</div>
