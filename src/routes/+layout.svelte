<script lang="ts">
	import '../app.css';
	import { page } from '$app/stores';
	import { base } from '$app/paths';
	import { onMount } from 'svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Toast from '$lib/components/Toast.svelte';
	import { theme, applyTheme } from '$lib/stores/theme';

	let { children } = $props();

	let isLogin = $derived($page.url.pathname.endsWith('/login'));
	let isRoot = $derived(
		$page.url.pathname === base ||
		$page.url.pathname === base + '/'
	);
	let version = $state('0.1.0');

	onMount(() => {
		// Sync store → DOM on hydration
		const unsub = theme.subscribe(t => applyTheme(t));
		return unsub;
	});

	$effect(() => {
		fetch('/admin/api/system-info', { credentials: 'include' })
			.then(r => r.ok ? r.json() : null)
			.then(d => { if (d?.python) version = d.python; })
			.catch(() => {});
	});
</script>

<Toast />

{#if isLogin}
	<!-- Bare layout: no chrome -->
	{@render children()}

{:else if isRoot}
	<!-- Chat layout: full-height flex, ConversationSidebar inside +page.svelte -->
	<div class="flex h-full overflow-hidden">
		{@render children()}
	</div>

{:else}
	<!-- Admin layout: sidebar nav + padded content -->
	<div class="flex h-full">
		<Sidebar {version} />
		<main class="flex-1 overflow-auto">
			<div class="p-6 max-w-7xl mx-auto">
				{@render children()}
			</div>
		</main>
	</div>
{/if}
