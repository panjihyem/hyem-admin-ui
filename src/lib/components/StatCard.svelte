<script lang="ts">
	let {
		label,
		value,
		icon = '',
		trend = null,
		subtitle = '',
		loading = false,
		class: className = '',
		color = '',
	}: {
		label: string;
		value: string | number;
		icon?: string;
		trend?: number | null;
		subtitle?: string;
		loading?: boolean;
		class?: string;
		/** @deprecated Use `class` instead for custom text color */
		color?: string;
	} = $props();
</script>

<div class="surface-primary border border-theme rounded-xl p-4 {className}">
	{#if loading}
		<div class="animate-pulse">
			<div class="h-4 surface-tertiary rounded w-1/2 mb-2"></div>
			<div class="h-8 surface-tertiary rounded w-3/4"></div>
		</div>
	{:else}
		<div class="flex items-start justify-between">
			<div>
				<p class="text-xs t-secondary uppercase tracking-wider">{label}</p>
				<p class="text-2xl font-bold t-primary mt-1 {color}">
					{#if icon}<span class="mr-1">{icon}</span>{/if}
					{value}
				</p>
				{#if subtitle}
					<p class="text-xs t-muted mt-1">{subtitle}</p>
				{/if}
			</div>
			{#if trend !== null}
				<span
					class="text-sm font-medium {trend >= 0 ? 'text-green-400' : 'text-red-400'}"
				>
					{trend >= 0 ? '\u2191' : '\u2193'} {Math.abs(trend).toFixed(1)}%
				</span>
			{/if}
		</div>
	{/if}
</div>
