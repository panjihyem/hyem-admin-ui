/**
 * Auto-refresh composable for periodic data fetching.
 *
 * Usage:
 *   const refresh = useAutoRefresh(() => loadData(), 30_000);
 *   refresh.toggle();    // start/stop
 *   refresh.stop();      // cleanup (call in onDestroy)
 *   refresh.active       // boolean — is it running?
 */
export function useAutoRefresh(callback: () => void | Promise<void>, intervalMs = 30_000) {
	let timer: ReturnType<typeof setInterval> | null = null;
	let active = $state(false);

	function start() {
		if (timer) clearInterval(timer);
		timer = setInterval(callback, intervalMs);
		active = true;
	}

	function stop() {
		if (timer) {
			clearInterval(timer);
			timer = null;
		}
		active = false;
	}

	function toggle() {
		if (active) stop();
		else start();
	}

	return {
		get active() { return active; },
		start,
		stop,
		toggle,
	};
}
