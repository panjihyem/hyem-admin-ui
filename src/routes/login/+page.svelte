<script lang="ts">
	import { goto } from '$app/navigation';
	import { base } from '$app/paths';

	let token = $state('');
	let error = $state('');
	let loading = $state(false);

	async function login() {
		if (!token.trim()) return;
		loading = true;
		error = '';
		try {
			// Set cookie and verify by calling an API endpoint
			document.cookie = `admin_token=${token.trim()}; path=/; SameSite=Lax`;
			const res = await fetch('/admin/api/system-info', { credentials: 'include' });
			if (res.ok) {
				goto(`${base}/`);
			} else {
				error = 'Invalid token';
				document.cookie = 'admin_token=; path=/; max-age=0';
			}
		} catch {
			error = 'Connection failed';
		} finally {
			loading = false;
		}
	}
</script>

<div class="h-full flex items-center justify-center surface-base">
	<div class="w-full max-w-sm">
		<div class="text-center mb-8">
			<h1 class="text-3xl font-bold t-primary">HYEM<span class="text-blue-400">.AI</span></h1>
			<p class="text-sm t-muted mt-2">Admin Panel</p>
		</div>

		<form onsubmit={(e) => { e.preventDefault(); login(); }} class="surface-primary border border-theme rounded-2xl p-6 space-y-4">
			<div>
				<label for="token" class="text-sm t-secondary block mb-1">Admin Token</label>
				<input
					id="token"
					type="password"
					bind:value={token}
					placeholder="Enter admin token..."
					class="w-full surface-secondary border border-theme rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
					autofocus
				/>
			</div>

			{#if error}
				<p class="text-sm text-red-400">{error}</p>
			{/if}

			<button
				type="submit"
				disabled={loading || !token.trim()}
				class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 rounded-lg text-sm font-medium transition"
			>
				{loading ? 'Verifying...' : 'Login'}
			</button>

			<p class="text-xs t-muted text-center">
				Token is printed to stderr on server startup, or set via HYEMAI_ADMIN_TOKEN env var.
			</p>
		</form>
	</div>
</div>
