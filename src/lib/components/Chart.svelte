<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import Chart from 'chart.js/auto';

  let {
    type = 'line',
    data = {},
    options = {},
    class: cls = '',
  }: {
    type?: string;
    data?: any;
    options?: any;
    class?: string;
  } = $props();

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  onMount(() => {
    chart = new Chart(canvas, { type: type as any, data, options });
  });

  $effect(() => {
    if (chart && data) {
      chart.data = data;
      chart.update('active');
    }
  });

  onDestroy(() => chart?.destroy());
</script>

<canvas bind:this={canvas} class={cls}></canvas>
