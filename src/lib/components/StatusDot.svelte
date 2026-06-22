<script lang="ts">
	let { status = 'offline', size = 'md' }: {
		status: 'online' | 'offline' | 'warning' | 'error';
		size?: 'sm' | 'md';
	} = $props();

	const colors = {
		online: 'bg-green-400 pulse-dot',
		offline: 'bg-gray-600',
		warning: 'bg-yellow-400',
		error: 'bg-red-400'
	};
	const sizes = { sm: 'w-2 h-2', md: 'w-2.5 h-2.5' };
</script>

<span class="rounded-full {colors[status]} {sizes[size]}"></span>
