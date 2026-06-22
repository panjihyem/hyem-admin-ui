<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import type cytoscape from 'cytoscape';

  interface GraphNode {
    id: string;
    label: string;
    entity_type: string;
  }

  interface GraphEdge {
    id: string;
    source: string;
    predicate: string;
    target: string;
    confidence?: number;
  }

  let { nodes = [], edges = [], onNodeClick }: {
    nodes: GraphNode[];
    edges: GraphEdge[];
    onNodeClick?: (node: GraphNode) => void;
  } = $props();

  let container: HTMLDivElement;
  let cy: cytoscape.Core | null = null;

  const TYPE_COLORS: Record<string, string> = {
    person:         '#60a5fa', // blue
    cryptocurrency: '#f59e0b', // amber
    organization:   '#34d399', // green
    location:       '#a78bfa', // violet
    event:          '#fb7185', // rose
    concept:        '#94a3b8', // slate
    unknown:        '#6b7280', // gray
  };

  function getNodeColor(type: string): string {
    return TYPE_COLORS[type?.toLowerCase()] ?? TYPE_COLORS.unknown;
  }

  function buildElements() {
    const nodeSet = new Set(nodes.map(n => n.id));
    const validEdges = edges.filter(e => nodeSet.has(e.source) && nodeSet.has(e.target));
    return [
      ...nodes.map(n => ({
        group: 'nodes' as const,
        data: { id: n.id, label: n.id, entity_type: n.entity_type },
      })),
      ...validEdges.map(e => ({
        group: 'edges' as const,
        data: {
          id: e.id || `${e.source}-${e.predicate}-${e.target}`,
          source: e.source,
          target: e.target,
          label: e.predicate,
          confidence: e.confidence ?? 1.0,
        },
      })),
    ];
  }

  async function initCytoscape() {
    const Cytoscape = (await import('cytoscape')).default;
    cy = Cytoscape({
      container,
      elements: buildElements(),
      style: [
        {
          selector: 'node',
          style: {
            'background-color': (ele: cytoscape.NodeSingular) =>
              getNodeColor(ele.data('entity_type')),
            'label': 'data(label)',
            'color': '#f1f5f9',
            'font-size': '9px',
            'text-valign': 'bottom',
            'text-margin-y': 3,
            'width': 24,
            'height': 24,
            'border-width': 1.5,
            'border-color': '#334155',
          } as unknown as cytoscape.Css.Node,
        },
        {
          selector: 'node:selected',
          style: {
            'border-color': '#60a5fa',
            'border-width': 3,
          } as unknown as cytoscape.Css.Node,
        },
        {
          selector: 'edge',
          style: {
            'width': (ele: cytoscape.EdgeSingular) =>
              Math.max(1, (ele.data('confidence') ?? 1) * 2),
            'line-color': '#475569',
            'target-arrow-color': '#475569',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'label': 'data(label)',
            'font-size': '7px',
            'color': '#94a3b8',
            'text-rotation': 'autorotate',
            'text-margin-y': -5,
          } as unknown as cytoscape.Css.Edge,
        },
        {
          selector: 'edge:selected',
          style: {
            'line-color': '#60a5fa',
            'target-arrow-color': '#60a5fa',
          } as unknown as cytoscape.Css.Edge,
        },
      ],
      layout: {
        name: 'cose',
        animate: false,
        padding: 30,
        nodeRepulsion: () => 8000,
        idealEdgeLength: () => 80,
        gravity: 0.25,
      } as unknown as cytoscape.LayoutOptions,
    });

    cy.on('tap', 'node', (evt: cytoscape.EventObject) => {
      const node = evt.target;
      onNodeClick?.({
        id: node.id(),
        label: node.id(),
        entity_type: node.data('entity_type'),
      });
    });
  }

  $effect(() => {
    if (cy) {
      cy.elements().remove();
      cy.add(buildElements() as cytoscape.ElementDefinition[]);
      cy.layout({ name: 'cose', animate: false, padding: 30 } as cytoscape.LayoutOptions).run();
    }
  });

  onMount(initCytoscape);
  onDestroy(() => cy?.destroy());

  export function fitView() { cy?.fit(undefined, 30); }
  export function runLayout(name: string) {
    cy?.layout({ name: name as string, animate: true, padding: 30 } as cytoscape.LayoutOptions).run();
  }
  export function centerOnNode(nodeId: string) {
    const node = cy?.getElementById(nodeId);
    if (node) cy?.animate({ center: { eles: node }, zoom: 1.5 }, { duration: 300 });
  }
</script>

<div bind:this={container} class="w-full h-full surface-primary rounded-xl overflow-hidden"></div>
