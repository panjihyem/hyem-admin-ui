/**
 * Runes-based toast composable for local component toast state.
 *
 * Usage:
 *   const toast = useToast();
 *   toast.show('Saved!');
 *   toast.show('Failed', 'error');
 *   // in template: {#if toast.current} ... {/if}
 *
 * For global toasts, prefer `$lib/stores/toast` instead.
 */
export function useToast(duration = 3000) {
	let toast = $state<{ message: string; type: string } | null>(null);
	let timeoutId: ReturnType<typeof setTimeout> | null = null;

	function show(message: string, type: 'success' | 'error' | 'info' = 'success') {
		if (timeoutId) clearTimeout(timeoutId);
		toast = { message, type };
		timeoutId = setTimeout(() => {
			toast = null;
			timeoutId = null;
		}, duration);
	}

	function dismiss() {
		if (timeoutId) {
			clearTimeout(timeoutId);
			timeoutId = null;
		}
		toast = null;
	}

	return {
		get current() {
			return toast;
		},
		show,
		dismiss,
	};
}
