<script lang="ts">
	import { onMount } from 'svelte';
	import { toast } from '$lib/stores/toast';
	import Modal from '$lib/components/Modal.svelte';
	import EmptyState from '$lib/components/EmptyState.svelte';
	import { getPageData, addKey, deleteKey, listUsers, setUserRole, removeUser, listRoles } from '$lib/api';
	import type { KeyInfo, RbacUser, RoleInfo } from '$lib/api';

	let tab = $state<'users' | 'keys'>('users');

	// ── Users state ──
	let users = $state<RbacUser[]>([]);
	let roles = $state<RoleInfo[]>([]);
	let availableRoles = $state<string[]>([]);
	let usersLoading = $state(true);
	let addForm = $state({ username: '', role: 'member' });
	let addUserLoading = $state(false);
	let editingUser = $state<string | null>(null);
	let editRole = $state('');

	const ROLE_COLORS: Record<string, string> = {
		admin: 'bg-red-900/30 text-red-300 border-red-800',
		member: 'bg-blue-900/30 text-blue-300 border-blue-800',
		guest: 'surface-secondary t-secondary border-theme',
	};

	// ── Keys state ──
	let keys = $state<KeyInfo[]>([]);
	let filter = $state('');
	let showAdd = $state(false);
	let addKeyName = $state('');
	let addKeyValue = $state('');
	let addKeyLoading = $state(false);

	let filtered = $derived(keys.filter(k =>
		!filter || k.name.toLowerCase().includes(filter.toLowerCase()) || (k.provider || '').toLowerCase().includes(filter.toLowerCase())
	));

	onMount(async () => {
		await Promise.all([loadUsers(), loadKeys()]);
	});

	// ── Users functions ──
	async function loadUsers() {
		usersLoading = true;
		try {
			const [u, r] = await Promise.all([listUsers(), listRoles()]);
			users = u.users;
			roles = r.roles;
			availableRoles = r.available_roles;
		} catch (e: any) {
			toast.error(`Failed to load users: ${e.message ?? 'Unknown error'}`);
		}
		usersLoading = false;
	}

	async function addUser() {
		const name = addForm.username.trim().replace(/^@/, '');
		if (!name) return;
		addUserLoading = true;
		try {
			const res = await setUserRole(name, addForm.role);
			if (res.ok) {
				toast.ok(res.message ?? `@${name} added`);
				addForm.username = '';
				await loadUsers();
			} else {
				toast.error(res.error ?? 'Failed to add user');
			}
		} catch (e: any) { toast.error(e.message); }
		addUserLoading = false;
	}

	async function saveEdit(username: string) {
		try {
			const res = await setUserRole(username, editRole);
			if (res.ok) {
				toast.ok('Role updated');
				editingUser = null;
				await loadUsers();
			} else { toast.error(res.error ?? 'Failed'); }
		} catch (e: any) { toast.error(e.message); }
	}

	async function deleteUser(username: string) {
		try {
			const res = await removeUser(username);
			if (res.ok) {
				toast.ok(`@${username} removed`);
				await loadUsers();
			} else { toast.error(res.error ?? 'Failed'); }
		} catch (e: any) { toast.error(e.message); }
	}

	function startEdit(user: RbacUser) {
		editingUser = user.username;
		editRole = user.role;
	}

	// ── Keys functions ──
	async function loadKeys() {
		try {
			const data = await getPageData('keys');
			keys = (data.keys as KeyInfo[]) || [];
		} catch (e: any) {
			toast.error(`Failed to load API keys: ${e.message ?? 'Unknown error'}`);
		}
	}

	async function doAddKey() {
		addKeyLoading = true;
		try {
			const r = await addKey(addKeyName, addKeyValue);
			if (r.ok) {
				toast.ok(r.message);
				showAdd = false;
				addKeyName = addKeyValue = '';
				await loadKeys();
			} else { toast.error(r.message); }
		} catch (e: any) { toast.error(e.message); }
		addKeyLoading = false;
	}

	async function doDeleteKey(name: string) {
		if (!confirm(`Delete ${name}?`)) return;
		try {
			await deleteKey(name);
			toast.ok(`${name} removed`);
			await loadKeys();
		} catch (e: any) { toast.error(e.message); }
	}
</script>

<svelte:head><title>Security — HYEM.AI Admin</title></svelte:head>

<div class="space-y-6">
	<div class="flex items-center justify-between">
		<div>
			<h2 class="text-2xl font-bold">Security</h2>
			<p class="text-sm t-muted mt-1">Users & RBAC · API key management</p>
		</div>
	</div>

	<!-- Tab Navigation -->
	<div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit">
		{#each [['users', '👥 Users'], ['keys', '🔑 API Keys']] as [key, label]}
			<button
				onclick={() => (tab = key as typeof tab)}
				class="py-2 px-5 rounded-lg text-sm font-medium transition {tab === key
					? 'bg-blue-600 t-primary'
					: 't-secondary hover:t-primary hover:surface-secondary'}"
			>
				{label}
			</button>
		{/each}
	</div>

	{#if tab === 'users'}
		<!-- ── User Management ── -->
		<div class="surface-primary border border-theme rounded-xl p-5">
			<h3 class="text-lg font-semibold mb-4">Add or Update User Role</h3>
			<form onsubmit={(e) => { e.preventDefault(); addUser(); }} class="flex gap-3 items-end flex-wrap">
				<div class="flex-1 min-w-[180px]">
					<label class="text-xs t-secondary block mb-1">Telegram username</label>
					<div class="relative">
						<span class="absolute left-3 top-1/2 -translate-y-1/2 t-muted">@</span>
						<input type="text" bind:value={addForm.username} placeholder="username" required
							class="w-full surface-secondary border border-theme rounded-lg pl-7 pr-3 py-2 text-sm" />
					</div>
				</div>
				<div>
					<label class="text-xs t-secondary block mb-1">Role</label>
					<select bind:value={addForm.role} class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm">
						{#each availableRoles as r}
							<option value={r}>{r}</option>
						{/each}
					</select>
				</div>
				<button type="submit" disabled={addUserLoading}
					class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">
					{addUserLoading ? 'Saving…' : 'Save'}
				</button>
			</form>
		</div>

		<div class="surface-primary border border-theme rounded-xl overflow-hidden">
			<div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between">
				<h3 class="font-semibold">Active Users</h3>
				<span class="text-xs t-muted">{users.length} total</span>
			</div>
			{#if usersLoading}
				<div class="px-5 py-6 text-sm t-muted">Loading…</div>
			{:else if users.length}
				<div class="divide-y divide-gray-800/50">
					{#each users as user}
						<div class="px-5 py-3 flex items-center gap-4 hover:bg-gray-800/20 transition">
							<div class="flex-1 flex items-center gap-3">
								<div class="w-8 h-8 rounded-full surface-secondary flex items-center justify-center text-sm font-bold t-secondary">
									{user.username[0]?.toUpperCase() ?? '?'}
								</div>
								<span class="text-sm font-mono">@{user.username}</span>
							</div>
							{#if editingUser === user.username}
								<div class="flex items-center gap-2">
									<select bind:value={editRole} class="surface-secondary border border-theme rounded-lg px-2 py-1 text-xs">
										{#each availableRoles as r}
											<option value={r}>{r}</option>
										{/each}
									</select>
									<button onclick={() => saveEdit(user.username)} class="text-xs bg-green-700 hover:bg-green-600 px-2 py-1 rounded transition">Save</button>
									<button onclick={() => (editingUser = null)} class="text-xs t-muted hover:t-secondary px-2 py-1">Cancel</button>
								</div>
							{:else}
								<span class="text-xs border px-2 py-0.5 rounded font-medium {ROLE_COLORS[user.role] ?? 'surface-secondary t-secondary'}">
									{user.role}
								</span>
								<div class="flex items-center gap-1">
									<button onclick={() => startEdit(user)} class="text-xs t-muted hover:text-blue-400 px-2 py-1 transition">Edit</button>
									<button onclick={() => deleteUser(user.username)} class="text-xs t-muted hover:text-red-400 px-2 py-1 transition">Remove</button>
								</div>
							{/if}
						</div>
					{/each}
				</div>
			{:else}
				<EmptyState icon="👥" title="No users configured" description="Add a Telegram username above to grant access." />
			{/if}
		</div>

		{#if roles.length}
			<div class="surface-primary border border-theme rounded-xl overflow-hidden">
				<div class="px-5 py-3 bg-gray-800/50 border-b border-theme">
					<h3 class="font-semibold">Role Capabilities</h3>
				</div>
				<div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
					{#each roles as role}
						<div class="bg-gray-800/50 rounded-lg p-4">
							<div class="flex items-center gap-2 mb-3">
								<span class="text-sm font-semibold border px-2 py-0.5 rounded {ROLE_COLORS[role.name] ?? 'surface-secondary t-secondary'}">
									{role.name}
								</span>
							</div>
							<ul class="space-y-1">
								{#each role.capabilities as cap}
									<li class="text-xs t-secondary flex items-center gap-1.5">
										<span class="text-green-500">✓</span> {cap}
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			</div>
		{/if}

	{:else}
		<!-- ── API Keys ── -->
		<div class="flex items-center justify-between">
			<p class="text-sm t-muted">{keys.filter(k => k.is_set).length} of {keys.length} keys configured</p>
			<div class="flex items-center gap-3">
				<input type="text" bind:value={filter} placeholder="Filter keys..." class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm w-40" />
				<button onclick={() => showAdd = true} class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">+ Add Key</button>
			</div>
		</div>

		<div class="space-y-2">
			{#each filtered as key}
				<div class="surface-primary border border-theme rounded-xl px-5 py-3 flex items-center justify-between hover:bg-gray-800/20 transition">
					<div class="flex items-center gap-3">
						<span class="w-2.5 h-2.5 rounded-full {key.is_set ? 'bg-green-400' : 'bg-gray-600'}"></span>
						<div>
							<span class="text-sm font-mono font-medium">{key.name}</span>
							{#if !key.is_set}<span class="text-xs text-red-400/70 ml-2">not set</span>{/if}
						</div>
					</div>
					<div class="flex items-center gap-3">
						<span class="text-sm font-mono t-muted">{key.masked}</span>
						{#if key.provider}<span class="text-xs surface-secondary px-2 py-0.5 rounded t-muted">{key.provider}</span>{/if}
						{#if key.is_set}
							<button onclick={() => doDeleteKey(key.name)} class="text-xs text-red-400/50 hover:text-red-400 transition">×</button>
						{/if}
					</div>
				</div>
			{/each}
			{#if filtered.length === 0}
				<EmptyState icon="🔑" title="No API keys set" description="Add your first key to enable providers." action={{ label: '+ Add Key', onclick: () => (showAdd = true) }} />
			{/if}
		</div>
	{/if}
</div>

<Modal bind:open={showAdd} title="Add API Key">
	<p class="text-sm t-muted mb-4">Key name must be UPPERCASE and end with _API_KEY, _TOKEN, _SECRET, or _KEY.</p>
	<form onsubmit={(e) => { e.preventDefault(); doAddKey(); }} class="space-y-4">
		<div>
			<label class="text-sm t-secondary block mb-1">Key Name</label>
			<input type="text" bind:value={addKeyName} required placeholder="e.g. GROQ_API_KEY"
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono" pattern="[A-Z][A-Z0-9_]{'{'}2,40{'}'}" />
		</div>
		<div>
			<label class="text-sm t-secondary block mb-1">Key Value</label>
			<input type="password" bind:value={addKeyValue} required placeholder="sk-..."
				class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono" />
		</div>
		<div class="flex gap-3 pt-2">
			<button type="submit" disabled={addKeyLoading} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">{addKeyLoading ? 'Saving...' : 'Save Key'}</button>
			<button type="button" onclick={() => showAdd = false} class="surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">Cancel</button>
		</div>
	</form>
</Modal>
