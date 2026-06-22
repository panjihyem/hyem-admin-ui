import { h as bind_props, c as attr, e as escape_html, b as ensure_array_like, a as attr_class, d as stringify, f as derived } from "../../../chunks/index.js";
import { r as request } from "../../../chunks/client.js";
import { M as Modal } from "../../../chunks/Modal.js";
import { S as SvelteFlow, B as Background, C as Controls, M as Minimap } from "../../../chunks/style.js";
async function getWorkflows() {
  return request("/workflows");
}
async function updateWorkflow(id, body) {
  return request(`/workflows/${id}`, { method: "PUT", body: JSON.stringify(body) });
}
function WorkflowRunModal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { open = false, workflowId } = $$props;
    let input = "";
    let running = false;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Modal($$renderer3, {
        title: "Run Workflow",
        get open() {
          return open;
        },
        set open($$value) {
          open = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<div class="space-y-4 min-w-[28rem]">`);
          {
            $$renderer4.push("<!--[0-->");
            $$renderer4.push(`<div><label class="block text-sm t-secondary mb-1">Trigger Input</label> <textarea class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary min-h-[5rem] resize-y" placeholder="Enter input text for the workflow trigger..."${attr("disabled", running, true)}>`);
            const $$body = escape_html(input);
            if ($$body) {
              $$renderer4.push(`${$$body}`);
            }
            $$renderer4.push(`</textarea></div> `);
            {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button${attr("disabled", running, true)} class="px-4 py-2 text-sm bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded t-primary flex items-center gap-2">`);
            {
              $$renderer4.push("<!--[-1-->");
              $$renderer4.push(`Run`);
            }
            $$renderer4.push(`<!--]--></button></div>`);
          }
          $$renderer4.push(`<!--]--></div>`);
        },
        $$slots: { default: true }
      });
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { open });
  });
}
function WorkflowToolbar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      currentName = void 0,
      currentId,
      saving,
      onsave,
      onrun,
      onexport,
      onimport
    } = $$props;
    $$renderer2.push(`<div class="border-b border-theme px-4 py-2 flex items-center gap-3"><div class="flex-1 flex items-center gap-2"><input class="surface-secondary border border-theme rounded px-3 py-1 text-sm t-primary min-w-0 w-48"${attr("value", currentName)} placeholder="Workflow name"/> `);
    if (currentId) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="text-xs t-muted font-mono">${escape_html(currentId)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<span class="text-xs t-muted italic">unsaved</span>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="flex items-center gap-2"><button${attr("disabled", saving || !currentId, true)} class="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded t-primary">${escape_html(saving ? "Saving…" : "Save")}</button> <button class="px-3 py-1 text-sm bg-green-700 hover:bg-green-600 rounded t-primary">Run</button> <button class="px-3 py-1 text-sm surface-tertiary hover:surface-hover rounded t-primary">Export</button> <button class="px-3 py-1 text-sm surface-tertiary hover:surface-hover rounded t-primary">Import</button></div></div>`);
    bind_props($$props, { currentName });
  });
}
const nodeTypeConfig = {
  trigger: {
    label: "Trigger",
    color: "bg-teal-600",
    icon: "M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
  },
  llm_call: {
    label: "LLM Call",
    color: "bg-blue-600",
    icon: "M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
  },
  tool_call: {
    label: "Tool Call",
    color: "bg-amber-600",
    icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
  },
  condition: {
    label: "Condition",
    color: "bg-purple-600",
    icon: "M8 9l4-4 4 4m0 6l-4 4-4-4"
  },
  webhook: {
    label: "Webhook",
    color: "bg-rose-600",
    icon: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
  },
  output: {
    label: "Output",
    color: "bg-gray-600",
    icon: "M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"
  }
};
const nodeTypePalette = ["trigger", "llm_call", "tool_call", "condition", "webhook", "output"];
function NodePalette($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="border-t border-theme p-2"><p class="text-xs t-muted mb-2 px-1">Add Node</p> <div class="grid grid-cols-2 gap-1"><!--[-->`);
    const each_array = ensure_array_like(nodeTypePalette);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let nt = each_array[$$index];
      const cfg = nodeTypeConfig[nt];
      $$renderer2.push(`<button${attr_class(`flex flex-col items-center gap-1 p-2 rounded-lg text-xs ${stringify(cfg.color)} hover:opacity-80 transition t-primary`)}${attr("title", cfg.label)}><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${attr("d", cfg.icon)}></path></svg> <span class="leading-none">${escape_html(cfg.label)}</span></button>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
function WorkflowList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      workflows,
      loadingList,
      currentId
    } = $$props;
    $$renderer2.push(`<aside class="w-60 flex-shrink-0 border-r border-theme flex flex-col"><div class="p-3 border-b border-theme flex items-center justify-between"><h2 class="text-sm font-semibold t-secondary">Workflows</h2> <button class="text-xs px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded t-primary">+ New</button></div> `);
    if (loadingList) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="p-4 text-sm t-muted">Loading...</div>`);
    } else if (workflows.length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="p-4 text-sm t-muted text-center">No workflows yet.<br/>Click + New to create one.</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<ul class="flex-1 overflow-y-auto p-2 space-y-1"><!--[-->`);
      const each_array = ensure_array_like(workflows);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let wf = each_array[$$index];
        $$renderer2.push(`<li class="group relative"><div role="button" tabindex="0"${attr_class(`w-full text-left px-3 py-2 rounded-lg text-sm transition cursor-pointer ${currentId === wf.id ? "bg-blue-600/20 text-blue-400" : "hover:surface-secondary t-secondary hover:t-primary"}`)}><div class="flex items-center justify-between"><span class="truncate font-medium">${escape_html(wf.name)}</span> <button class="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 ml-1 text-xs px-1" title="Delete">✕</button></div> <div class="text-xs mt-0.5 opacity-60">${escape_html(wf.node_count)} nodes · ${escape_html(wf.edge_count)} edges</div></div></li>`);
      }
      $$renderer2.push(`<!--]--></ul>`);
    }
    $$renderer2.push(`<!--]--> `);
    NodePalette($$renderer2);
    $$renderer2.push(`<!----></aside>`);
  });
}
function WorkflowCanvas($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { nodes = void 0, edges = void 0, onnodeclick } = $$props;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="flex-1" style="height: 100%;">`);
      SvelteFlow($$renderer3, {
        fitView: true,
        colorMode: "dark",
        onnodeclick,
        get nodes() {
          return nodes;
        },
        set nodes($$value) {
          nodes = $$value;
          $$settled = false;
        },
        get edges() {
          return edges;
        },
        set edges($$value) {
          edges = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          Background($$renderer4, {});
          $$renderer4.push(`<!----> `);
          Controls($$renderer4, {});
          $$renderer4.push(`<!----> `);
          Minimap($$renderer4, {});
          $$renderer4.push(`<!---->`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { nodes, edges });
  });
}
function NodeConfigPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { selectedNode, onupdate } = $$props;
    let nodeType = derived(() => selectedNode.type ?? "trigger");
    let cfg = derived(() => nodeTypeConfig[nodeType()] ?? nodeTypeConfig.trigger);
    let availableTools = [];
    $$renderer2.push(`<aside class="w-64 flex-shrink-0 border-l border-theme flex flex-col overflow-y-auto"><div class="p-3 border-b border-theme flex items-center justify-between"><div class="flex items-center gap-2"><span${attr_class(`w-3 h-3 rounded-full ${stringify(cfg().color)} inline-block`)}></span> <span class="text-sm font-semibold">${escape_html(cfg().label)}</span></div> <button class="t-muted hover:t-secondary text-lg leading-none">×</button></div> <div class="p-3 space-y-3 flex-1"><div><label class="block text-xs t-secondary mb-1">Label</label> <input class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"${attr("value", selectedNode.data.label)}/></div> `);
    if (nodeType() === "trigger") {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">Description</label> <input class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"${attr("value", selectedNode.data.description ?? "")}/></div>`);
    } else if (nodeType() === "llm_call") {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">Model</label> `);
      $$renderer2.select(
        {
          class: "w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary",
          value: selectedNode.data.model ?? "gemini-2.5-flash",
          onchange: (e) => onupdate("model", e.target.value)
        },
        ($$renderer3) => {
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`gemini-2.5-flash`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`gemini-2.0-flash`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`gpt-4o`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`gpt-4o-mini`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`claude-opus-4-6`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`claude-sonnet-4-6`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`llama3-8b-8192`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`mixtral-8x7b-32768`);
          });
        }
      );
      $$renderer2.push(`</div> <div><label class="block text-xs t-secondary mb-1">System Prompt</label> <textarea class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary resize-none" rows="4">`);
      const $$body = escape_html(selectedNode.data.system_prompt ?? "");
      if ($$body) {
        $$renderer2.push(`${$$body}`);
      }
      $$renderer2.push(`</textarea></div> <div><label class="block text-xs t-secondary mb-1">Temperature: ${escape_html(selectedNode.data.temperature ?? 0.7)}</label> <input type="range" min="0" max="1" step="0.05" class="w-full accent-blue-500"${attr("value", selectedNode.data.temperature ?? 0.7)}/></div>`);
    } else if (nodeType() === "tool_call") {
      $$renderer2.push("<!--[2-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">Tool Name</label> <input class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary" list="tool-name-options"${attr("value", selectedNode.data.tool_name ?? "")}/> <datalist id="tool-name-options"><!--[-->`);
      const each_array = ensure_array_like(availableTools);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let tool = each_array[$$index];
        $$renderer2.option({ value: tool.name }, ($$renderer3) => {
          $$renderer3.push(`${escape_html(tool.name)} - ${escape_html(tool.description)}`);
        });
      }
      $$renderer2.push(`<!--]--></datalist></div> <div><label class="block text-xs t-secondary mb-1">Parameters (JSON)</label> <textarea class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none" rows="4">`);
      const $$body_1 = escape_html(selectedNode.data.parameters ?? "{}");
      if ($$body_1) {
        $$renderer2.push(`${$$body_1}`);
      }
      $$renderer2.push(`</textarea></div>`);
    } else if (nodeType() === "condition") {
      $$renderer2.push("<!--[3-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">Condition Expression</label> <input class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono"${attr("value", selectedNode.data.condition_expression ?? "")} placeholder="e.g. output.score > 0.5"/></div>`);
    } else if (nodeType() === "webhook") {
      $$renderer2.push("<!--[4-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">URL</label> <input class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary"${attr("value", selectedNode.data.url ?? "")} placeholder="https://..."/></div> <div><label class="block text-xs t-secondary mb-1">Method</label> `);
      $$renderer2.select(
        {
          class: "w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary",
          value: selectedNode.data.method ?? "POST",
          onchange: (e) => onupdate("method", e.target.value)
        },
        ($$renderer3) => {
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`GET`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`POST`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`PUT`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`PATCH`);
          });
          $$renderer3.option({}, ($$renderer4) => {
            $$renderer4.push(`DELETE`);
          });
        }
      );
      $$renderer2.push(`</div> <div><label class="block text-xs t-secondary mb-1">Headers (JSON)</label> <textarea class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none" rows="3">`);
      const $$body_2 = escape_html(selectedNode.data.headers ?? "{}");
      if ($$body_2) {
        $$renderer2.push(`${$$body_2}`);
      }
      $$renderer2.push(`</textarea></div> <div><label class="block text-xs t-secondary mb-1">Body Template</label> <textarea class="w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary font-mono resize-none" rows="3">`);
      const $$body_3 = escape_html(selectedNode.data.body_template ?? "");
      if ($$body_3) {
        $$renderer2.push(`${$$body_3}`);
      }
      $$renderer2.push(`</textarea></div>`);
    } else if (nodeType() === "output") {
      $$renderer2.push("<!--[5-->");
      $$renderer2.push(`<div><label class="block text-xs t-secondary mb-1">Format</label> `);
      $$renderer2.select(
        {
          class: "w-full surface-secondary border border-theme rounded px-2 py-1 text-sm t-primary",
          value: selectedNode.data.format ?? "text",
          onchange: (e) => onupdate("format", e.target.value)
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "text" }, ($$renderer4) => {
            $$renderer4.push(`Text`);
          });
          $$renderer3.option({ value: "json" }, ($$renderer4) => {
            $$renderer4.push(`JSON`);
          });
          $$renderer3.option({ value: "markdown" }, ($$renderer4) => {
            $$renderer4.push(`Markdown`);
          });
        }
      );
      $$renderer2.push(`</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="pt-2 border-t border-theme"><button class="w-full px-3 py-1.5 text-sm bg-red-900/40 hover:bg-red-900/70 text-red-400 rounded">Delete Node</button></div></div></aside>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let workflows = [];
    let loadingList = true;
    let saving = false;
    let currentId = null;
    let currentName = "Untitled Workflow";
    let currentDescription = "";
    let selectedNode = null;
    let toast = "";
    let toastError = false;
    let newWfModalOpen = false;
    let newWfName = "";
    let newWfDesc = "";
    let deleteModalOpen = false;
    let runModalOpen = false;
    function makeDefaultNodes() {
      return [
        {
          id: "1",
          type: "trigger",
          position: { x: 100, y: 200 },
          data: { label: "Start", description: "" }
        },
        {
          id: "2",
          type: "llm_call",
          position: { x: 350, y: 200 },
          data: {
            label: "LLM Call",
            model: "gemini-2.5-flash",
            system_prompt: "You are a helpful assistant.",
            temperature: 0.7
          }
        },
        {
          id: "3",
          type: "output",
          position: { x: 600, y: 200 },
          data: { label: "Output", format: "text" }
        }
      ];
    }
    function makeDefaultEdges() {
      return [
        { id: "e1-2", source: "1", target: "2" },
        { id: "e2-3", source: "2", target: "3" }
      ];
    }
    let nodes = makeDefaultNodes();
    let edges = makeDefaultEdges();
    function showToast(msg, error = false) {
      toast = msg;
      toastError = error;
      setTimeout(
        () => {
          toast = "";
        },
        3e3
      );
    }
    async function loadList() {
      loadingList = true;
      try {
        const res = await getWorkflows();
        workflows = res.workflows;
      } catch {
        showToast("Failed to load workflows", true);
      } finally {
        loadingList = false;
      }
    }
    async function saveWorkflow() {
      saving = true;
      try {
        if (currentId) {
          await updateWorkflow(currentId, {
            name: currentName,
            description: currentDescription,
            nodes,
            edges
          });
          showToast("Workflow saved");
          await loadList();
        }
      } catch {
        showToast("Failed to save workflow", true);
      } finally {
        saving = false;
      }
    }
    function exportJSON() {
      const payload = JSON.stringify(
        {
          name: currentName,
          description: currentDescription,
          nodes,
          edges
        },
        null,
        2
      );
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${currentName.replace(/\s+/g, "_")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    function importJSON() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          currentName = data.name ?? "Imported";
          currentDescription = data.description ?? "";
          nodes = data.nodes ?? makeDefaultNodes();
          edges = data.edges ?? makeDefaultEdges();
          currentId = null;
          showToast("Workflow imported — save to persist");
        } catch {
          showToast("Invalid JSON file", true);
        }
      };
      input.click();
    }
    function handleNodeClick({ node }) {
      selectedNode = node;
    }
    function updateSelectedNodeData(key, value) {
      if (!selectedNode) return;
      const updated = { ...selectedNode.data, [key]: value };
      selectedNode = { ...selectedNode, data: updated };
      nodes = nodes.map((n) => n.id === selectedNode.id ? { ...n, data: updated } : n);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      if (toast) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div${attr_class(`fixed top-4 right-4 z-50 px-4 py-2 rounded-lg text-sm font-medium shadow-lg ${toastError ? "bg-red-600 t-primary" : "bg-green-600 t-primary"}`)}>${escape_html(toast)}</div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      Modal($$renderer3, {
        title: "New Workflow",
        get open() {
          return newWfModalOpen;
        },
        set open($$value) {
          newWfModalOpen = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<div class="space-y-4"><div><label class="block text-sm t-secondary mb-1">Name</label> <input class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary"${attr("value", newWfName)} placeholder="My Workflow"/></div> <div><label class="block text-sm t-secondary mb-1">Description</label> <input class="w-full surface-secondary border border-theme rounded px-3 py-2 text-sm t-primary"${attr("value", newWfDesc)} placeholder="Optional description"/></div> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded t-primary">Create</button></div></div>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      Modal($$renderer3, {
        title: "Delete Workflow",
        get open() {
          return deleteModalOpen;
        },
        set open($$value) {
          deleteModalOpen = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<p class="text-sm t-secondary mb-4">Are you sure you want to delete this workflow? This cannot be undone.</p> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded t-primary">Delete</button></div>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      WorkflowRunModal($$renderer3, {
        workflowId: currentId,
        get open() {
          return runModalOpen;
        },
        set open($$value) {
          runModalOpen = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> <div class="flex h-full surface-primary t-primary overflow-hidden">`);
      WorkflowList($$renderer3, {
        workflows,
        loadingList,
        currentId
      });
      $$renderer3.push(`<!----> <div class="flex-1 flex flex-col min-w-0">`);
      WorkflowToolbar($$renderer3, {
        currentId,
        saving,
        onsave: saveWorkflow,
        onrun: () => {
          if (currentId) runModalOpen = true;
          else showToast("Save the workflow first", true);
        },
        onexport: exportJSON,
        onimport: importJSON,
        get currentName() {
          return currentName;
        },
        set currentName($$value) {
          currentName = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> `);
      WorkflowCanvas($$renderer3, {
        onnodeclick: handleNodeClick,
        get nodes() {
          return nodes;
        },
        set nodes($$value) {
          nodes = $$value;
          $$settled = false;
        },
        get edges() {
          return edges;
        },
        set edges($$value) {
          edges = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></div> `);
      if (selectedNode) {
        $$renderer3.push("<!--[0-->");
        NodeConfigPanel($$renderer3, {
          selectedNode,
          onupdate: updateSelectedNodeData
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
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
