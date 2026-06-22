import { c as attr, b as ensure_array_like, e as escape_html, j as attr_style, h as bind_props, d as stringify, i as head, a as attr_class, f as derived, k as await_block } from "../../../chunks/index.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import { r as request } from "../../../chunks/client.js";
async function getGraphStats() {
  return request("/graph/stats");
}
async function getGraphNodes(params = {}) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.entity_type) qs.set("entity_type", params.entity_type);
  if (params.limit) qs.set("limit", String(params.limit));
  if (params.offset) qs.set("offset", String(params.offset));
  return request(`/graph/nodes?${qs}`);
}
async function getGraphEdges(params = {}) {
  const qs = new URLSearchParams();
  if (params.entity) qs.set("entity", params.entity);
  if (params.predicate) qs.set("predicate", params.predicate);
  if (params.limit) qs.set("limit", String(params.limit));
  return request(`/graph/edges?${qs}`);
}
function GraphFilters($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      searchQ = "",
      typeFilter = "",
      nodeLimit = 100,
      uniqueTypes,
      onApply
    } = $$props;
    $$renderer2.push(`<div class="p-3 border-b border-theme space-y-2"><p class="text-xs t-muted uppercase tracking-wide font-medium">Filters</p> <input type="text"${attr("value", searchQ)} placeholder="Search nodes…" class="w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"/> `);
    $$renderer2.select(
      {
        value: typeFilter,
        onchange: onApply,
        class: "w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: "" }, ($$renderer4) => {
          $$renderer4.push(`All types`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(uniqueTypes);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let t = each_array[$$index];
          $$renderer3.option({ value: t }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(t)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(` `);
    $$renderer2.select(
      {
        value: nodeLimit,
        onchange: onApply,
        class: "w-full surface-secondary border border-theme t-primary text-xs rounded px-2 py-1.5"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: 50 }, ($$renderer4) => {
          $$renderer4.push(`50 nodes`);
        });
        $$renderer3.option({ value: 100 }, ($$renderer4) => {
          $$renderer4.push(`100 nodes`);
        });
        $$renderer3.option({ value: 200 }, ($$renderer4) => {
          $$renderer4.push(`200 nodes`);
        });
        $$renderer3.option({ value: 500 }, ($$renderer4) => {
          $$renderer4.push(`500 nodes`);
        });
      }
    );
    $$renderer2.push(` <button class="w-full text-xs py-1.5 rounded bg-blue-700 hover:bg-blue-600 t-primary transition">Apply</button></div> <div class="p-3 border-b border-theme"><p class="text-xs t-muted uppercase tracking-wide font-medium mb-2">Legend</p> <div class="space-y-1"><!--[-->`);
    const each_array_1 = ensure_array_like([
      ["person", "#60a5fa"],
      ["cryptocurrency", "#f59e0b"],
      ["organization", "#34d399"],
      ["location", "#a78bfa"],
      ["event", "#fb7185"],
      ["concept", "#94a3b8"],
      ["unknown", "#6b7280"]
    ]);
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let [type, color] = each_array_1[$$index_1];
      $$renderer2.push(`<div class="flex items-center gap-2 text-xs t-secondary"><span class="w-3 h-3 rounded-full flex-shrink-0"${attr_style(`background:${stringify(color)}`)}></span> ${escape_html(type)}</div>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
    bind_props($$props, { searchQ, typeFilter, nodeLimit });
  });
}
function NodeDetailPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { selectedNode = null, nodeEdges } = $$props;
    if (selectedNode) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="flex-1 overflow-y-auto p-3 min-h-0"><div class="flex items-center justify-between mb-2"><p class="text-xs t-secondary uppercase tracking-wide font-medium">Node Detail</p> <button class="t-muted hover:t-secondary text-xs">✕</button></div> <div class="space-y-2"><div><p class="text-xs t-muted">Name</p> <p class="text-sm font-medium t-primary">${escape_html(selectedNode.id)}</p></div> <div><p class="text-xs t-muted">Type</p> <span class="text-xs px-1.5 py-0.5 rounded surface-tertiary t-secondary">${escape_html(selectedNode.entity_type)}</span></div> <div><p class="text-xs t-muted mb-1">Connections (${escape_html(nodeEdges.length)})</p> <div class="space-y-1 max-h-40 overflow-y-auto"><!--[-->`);
      const each_array = ensure_array_like(nodeEdges);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let e = each_array[$$index];
        $$renderer2.push(`<div class="text-xs bg-gray-800/60 rounded px-2 py-1"><span class="text-blue-400">${escape_html(e.source === selectedNode.id ? "→" : "←")}</span> <span class="text-yellow-400 mx-1">${escape_html(e.predicate)}</span> <span class="t-secondary">${escape_html(e.source === selectedNode.id ? e.target : e.source)}</span></div>`);
      }
      $$renderer2.push(`<!--]--> `);
      if (nodeEdges.length === 0) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<p class="text-xs t-muted italic">No connections</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div></div></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="flex-1 flex items-center justify-center p-4"><p class="text-xs t-muted text-center">Click a node to see details</p></div>`);
    }
    $$renderer2.push(`<!--]-->`);
    bind_props($$props, { selectedNode });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let stats = null;
    let nodes = [];
    let edges = [];
    let loadingGraph = true;
    let error = "";
    let selectedNode = null;
    let nodeEdges = [];
    let activeTab = "graph";
    let searchQ = "";
    let typeFilter = "";
    let nodeLimit = 100;
    async function loadGraph() {
      loadingGraph = true;
      error = "";
      try {
        const [statsData, nodesData, edgesData] = await Promise.all([
          getGraphStats(),
          getGraphNodes({
            q: searchQ || void 0,
            entity_type: typeFilter || void 0,
            limit: nodeLimit
          }),
          getGraphEdges({ limit: nodeLimit })
        ]);
        stats = statsData;
        nodes = nodesData.nodes ?? [];
        edges = edgesData.edges ?? [];
      } catch (e) {
        error = e instanceof Error ? e.message : String(e);
      } finally {
        loadingGraph = false;
      }
    }
    async function handleNodeClick(node) {
      selectedNode = node;
      try {
        const data = await getGraphEdges({ entity: node.id, limit: 50 });
        nodeEdges = data.edges ?? [];
      } catch {
        nodeEdges = [];
      }
    }
    let uniqueTypes = derived(() => [...new Set(nodes.map((n) => n.entity_type).filter(Boolean))].sort());
    let graphUnavailable = derived(() => stats?.status === "unavailable");
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("315y67", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Knowledge Graph — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="flex flex-col h-full overflow-hidden"><div class="flex items-center justify-between px-5 py-3 border-b border-theme flex-shrink-0"><div class="flex items-center gap-3"><h1 class="text-base font-bold t-primary">Knowledge Graph</h1> `);
      if (stats) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<span class="text-xs px-2 py-0.5 rounded-full bg-blue-900/40 text-blue-400">${escape_html(stats.nodes)} nodes · ${escape_html(stats.edges)} edges</span> `);
        if (graphUnavailable()) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<span class="text-xs text-yellow-500">⚠️ DB unavailable</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div> <div class="flex items-center gap-2"><select class="text-xs surface-secondary border border-theme t-secondary rounded px-2 py-1">`);
      $$renderer3.option({ value: "cose" }, ($$renderer4) => {
        $$renderer4.push(`Force`);
      });
      $$renderer3.option({ value: "circle" }, ($$renderer4) => {
        $$renderer4.push(`Circle`);
      });
      $$renderer3.option({ value: "grid" }, ($$renderer4) => {
        $$renderer4.push(`Grid`);
      });
      $$renderer3.option({ value: "breadthfirst" }, ($$renderer4) => {
        $$renderer4.push(`Tree`);
      });
      $$renderer3.push(`</select> <button class="text-xs px-2 py-1 border border-theme rounded hover:surface-secondary t-secondary transition">⊡ Fit</button> <button class="text-xs px-2 py-1 border border-theme rounded hover:surface-secondary t-secondary transition">↻</button></div></div> <div class="flex gap-1 px-5 pt-3 flex-shrink-0"><!--[-->`);
      const each_array = ensure_array_like([
        ["graph", "🕸️ Graph"],
        ["explorer", "🔍 Explorer"],
        ["query", "⚡ Cypher"]
      ]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [tab, label] = each_array[$$index];
        $$renderer3.push(`<button${attr_class(`text-xs px-3 py-1.5 rounded-t-lg border border-b-0 transition ${activeTab === tab ? "border-theme surface-secondary t-primary" : "border-transparent t-muted hover:t-secondary"}`)}>${escape_html(label)}</button>`);
      }
      $$renderer3.push(`<!--]--></div> <div class="flex flex-1 overflow-hidden border-t border-theme min-h-0">`);
      {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="flex flex-1 overflow-hidden min-h-0"><div class="flex-1 relative min-h-0">`);
        if (loadingGraph) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<div class="absolute inset-0 flex items-center justify-center"><div class="t-muted text-sm animate-pulse">Loading graph…</div></div>`);
        } else if (error) {
          $$renderer3.push("<!--[1-->");
          $$renderer3.push(`<div class="absolute inset-0 flex items-center justify-center"><div class="text-red-400 text-sm p-4 text-center">${escape_html(error)}</div></div>`);
        } else if (nodes.length === 0) {
          $$renderer3.push("<!--[2-->");
          $$renderer3.push(`<div class="absolute inset-0 flex items-center justify-center">`);
          EmptyState($$renderer3, {
            icon: "🕸️",
            title: "No knowledge graph data",
            description: "The knowledge graph is empty. Chat with HYEM AI to start building the graph."
          });
          $$renderer3.push(`<!----></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
          await_block($$renderer3, import("../../../chunks/CytoscapeGraph.js"), () => {
          }, ({ default: CytoscapeGraph }) => {
            if (CytoscapeGraph) {
              $$renderer3.push("<!--[-->");
              CytoscapeGraph($$renderer3, { nodes, edges, onNodeClick: handleNodeClick });
              $$renderer3.push("<!--]-->");
            } else {
              $$renderer3.push("<!--[!-->");
              $$renderer3.push("<!--]-->");
            }
          });
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></div> <div class="w-64 border-l border-theme flex flex-col overflow-hidden flex-shrink-0">`);
        GraphFilters($$renderer3, {
          uniqueTypes: uniqueTypes(),
          onApply: loadGraph,
          get searchQ() {
            return searchQ;
          },
          set searchQ($$value) {
            searchQ = $$value;
            $$settled = false;
          },
          get typeFilter() {
            return typeFilter;
          },
          set typeFilter($$value) {
            typeFilter = $$value;
            $$settled = false;
          },
          get nodeLimit() {
            return nodeLimit;
          },
          set nodeLimit($$value) {
            nodeLimit = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----> `);
        NodeDetailPanel($$renderer3, {
          nodeEdges,
          get selectedNode() {
            return selectedNode;
          },
          set selectedNode($$value) {
            selectedNode = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></div></div>`);
      }
      $$renderer3.push(`<!--]--></div></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  _page as default
};
