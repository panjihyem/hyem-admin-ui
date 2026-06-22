<script lang="ts">
	import type { AgentConfig } from '$lib/api';
	import Skeleton from '$lib/components/Skeleton.svelte';

	let {
		agents,
		loading,
		selectedAgentId,
		oncreate,
		onselect
	}: {
		agents: AgentConfig[];
		loading: boolean;
		selectedAgentId: string | null;
		oncreate: () => void;
		onselect: (id: string) => void;
	} = $props();

	let search = $state('');

	let grouped = $derived((() => {
		const leads = agents.filter((a) => a.level === 1);
		const childIds = new Set(leads.flatMap((l) => l.can_spawn));
		const orphans = agents.filter((a) => a.level === 2 && !childIds.has(a.id));
		return {
			teams: leads.map((lead) => ({
				lead,
				children: agents.filter((a) => lead.can_spawn.includes(a.id))
			})),
			orphans
		};
	})());

	let filtered = $derived((() => {
		if (!search.trim()) return grouped;
		const q = search.toLowerCase();
		return {
			teams: grouped.teams
				.map((t) => ({
					lead: t.lead,
					children: t.children.filter(
						(c) => c.id.includes(q) || c.role.toLowerCase().includes(q)
					)
				}))
				.filter(
					(t) =>
						t.lead.id.includes(q) ||
						t.lead.role.toLowerCase().includes(q) ||
						t.children.length > 0
				),
			orphans: grouped.orphans.filter(
				(o) => o.id.includes(q) || o.role.toLowerCase().includes(q)
			)
		};
	})());
</script>

<aside class="w-60 border-r border-theme surface-base flex flex-col overflow-hidden flex-shrink-0">
	<div class="p-3 border-b border-theme">
		<div class="flex items-center justify-between mb-2">
			<h3 class="text-xs font-semibold t-primary uppercase tracking-wide">Agents</h3>
			<button
				onclick={oncreate}
				class="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-lg transition"
			>
				+ New
			</button>
		</div>
		<input
			type="search"
			bind:value={search}
			placeholder="Search agents..."
			class="w-full surface-secondary border border-theme rounded-lg px-2 py-1 text-xs t-primary"
		/>
	</div>

	<div class="flex-1 overflow-y-auto p-2 space-y-1">
		{#if loading}
			<div class="space-y-2 p-2">
				{#each Array(4) as _}<Skeleton variant="text" lines={2} />{/each}
			</div>
		{:else}
			{#each filtered.teams as team}
				<button
					onclick={() => onselect(team.lead.id)}
					class="w-full text-left px-2 py-1.5 rounded-lg text-xs transition
						{selectedAgentId === team.lead.id
						? 'bg-blue-600/20 border-l-2 border-l-blue-500'
						: 'hover:surface-secondary'}"
				>
					<span class="font-semibold t-primary">{team.lead.id}</span>
					<span class="text-[10px] t-muted ml-1">Lead</span>
				</button>
				{#each team.children as child}
					<button
						onclick={() => onselect(child.id)}
						class="w-full text-left pl-5 pr-2 py-1 rounded-lg text-xs transition
							{selectedAgentId === child.id
							? 'bg-blue-600/20 border-l-2 border-l-blue-500'
							: 'hover:surface-secondary'}"
					>
						<span class="t-secondary">{child.id}</span>
					</button>
				{/each}
			{/each}

			{#if filtered.orphans.length > 0}
				<div class="text-[10px] t-muted uppercase tracking-wide px-2 pt-2">Unassigned</div>
				{#each filtered.orphans as orphan}
					<button
						onclick={() => onselect(orphan.id)}
						class="w-full text-left px-2 py-1 rounded-lg text-xs transition
							{selectedAgentId === orphan.id
							? 'bg-blue-600/20 border-l-2 border-l-blue-500'
							: 'hover:surface-secondary'}"
					>
						<span class="t-secondary">{orphan.id}</span>
					</button>
				{/each}
			{/if}

			{#if agents.length === 0}
				<div class="text-xs t-muted text-center py-6">No agents defined</div>
			{/if}
		{/if}
	</div>

	<div class="p-3 border-t border-theme text-[10px] t-muted">
		{agents.length} agents &middot; {agents.filter((a) => a.level === 1).length} leads
	</div>
</aside>
