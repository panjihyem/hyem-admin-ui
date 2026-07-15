import { c as attr, b as ensure_array_like, e as escape_html, a as attr_class, f as derived, d as stringify, h as bind_props } from "../../../chunks/index.js";
import { r as request } from "../../../chunks/client.js";
import { t as toast } from "../../../chunks/toast.js";
import { M as Modal } from "../../../chunks/Modal.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
import { H as Handle, S as SvelteFlow, B as Background, C as Controls, M as Minimap } from "../../../chunks/style.js";
import { Position } from "@xyflow/system";
import "clsx";
import { T as Tabs } from "../../../chunks/Tabs.js";
import { S as StatCard } from "../../../chunks/StatCard.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
async function getAgents() {
  return request("/agents");
}
async function createAgent(body) {
  return request("/agents", { method: "POST", body: JSON.stringify(body) });
}
async function updateAgent(id, body) {
  return request(`/agents/${id}`, { method: "PUT", body: JSON.stringify(body) });
}
async function updateHierarchy(body) {
  return request("/agents/hierarchy", { method: "PUT", body: JSON.stringify(body) });
}
async function getAgentOptions() {
  return request("/agents/options");
}
function AgentList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { agents, loading, selectedAgentId } = $$props;
    let search = "";
    let grouped = derived(() => (() => {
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
    let filtered = derived(() => (() => {
      if (!search.trim()) return grouped();
      const q = search.toLowerCase();
      return {
        teams: grouped().teams.map((t) => ({
          lead: t.lead,
          children: t.children.filter((c) => c.id.includes(q) || c.role.toLowerCase().includes(q))
        })).filter((t) => t.lead.id.includes(q) || t.lead.role.toLowerCase().includes(q) || t.children.length > 0),
        orphans: grouped().orphans.filter((o) => o.id.includes(q) || o.role.toLowerCase().includes(q))
      };
    })());
    $$renderer2.push(`<aside class="w-60 border-r border-theme surface-base flex flex-col overflow-hidden flex-shrink-0"><div class="p-3 border-b border-theme"><div class="flex items-center justify-between mb-2"><h3 class="text-xs font-semibold t-primary uppercase tracking-wide">Agents</h3> <button class="text-xs bg-blue-600 hover:bg-blue-700 text-white px-2 py-1 rounded-lg transition">+ New</button></div> <input type="search"${attr("value", search)} placeholder="Search agents..." class="w-full surface-secondary border border-theme rounded-lg px-2 py-1 text-xs t-primary"/></div> <div class="flex-1 overflow-y-auto p-2 space-y-1">`);
    if (loading) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-2 p-2"><!--[-->`);
      const each_array = ensure_array_like(Array(4));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        Skeleton($$renderer2, { variant: "text", lines: 2 });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<!--[-->`);
      const each_array_1 = ensure_array_like(filtered().teams);
      for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
        let team = each_array_1[$$index_2];
        $$renderer2.push(`<button${attr_class(`w-full text-left px-2 py-1.5 rounded-lg text-xs transition ${selectedAgentId === team.lead.id ? "bg-blue-600/20 border-l-2 border-l-blue-500" : "hover:surface-secondary"}`)}><span class="font-semibold t-primary">${escape_html(team.lead.id)}</span> <span class="text-[10px] t-muted ml-1">Lead</span></button> <!--[-->`);
        const each_array_2 = ensure_array_like(team.children);
        for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
          let child = each_array_2[$$index_1];
          $$renderer2.push(`<button${attr_class(`w-full text-left pl-5 pr-2 py-1 rounded-lg text-xs transition ${selectedAgentId === child.id ? "bg-blue-600/20 border-l-2 border-l-blue-500" : "hover:surface-secondary"}`)}><span class="t-secondary">${escape_html(child.id)}</span></button>`);
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--> `);
      if (filtered().orphans.length > 0) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="text-[10px] t-muted uppercase tracking-wide px-2 pt-2">Unassigned</div> <!--[-->`);
        const each_array_3 = ensure_array_like(filtered().orphans);
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let orphan = each_array_3[$$index_3];
          $$renderer2.push(`<button${attr_class(`w-full text-left px-2 py-1 rounded-lg text-xs transition ${selectedAgentId === orphan.id ? "bg-blue-600/20 border-l-2 border-l-blue-500" : "hover:surface-secondary"}`)}><span class="t-secondary">${escape_html(orphan.id)}</span></button>`);
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (agents.length === 0) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="text-xs t-muted text-center py-6">No agents defined</div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div> <div class="p-3 border-t border-theme text-[10px] t-muted">${escape_html(agents.length)} agents · ${escape_html(agents.filter((a) => a.level === 1).length)} leads</div></aside>`);
  });
}
const LEVEL_CONFIG = {
  1: { color: "bg-blue-600", label: "Lead" },
  2: { color: "bg-emerald-600", label: "Specialist" }
};
function AgentNode($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { data } = $$props;
    let cfg = derived(() => LEVEL_CONFIG[data.level] ?? LEVEL_CONFIG[2]);
    $$renderer2.push(`<div class="rounded-xl border border-theme surface-secondary shadow-lg min-w-[180px] p-3 cursor-pointer hover:border-blue-500/50 transition-colors"><div class="flex items-center gap-2 mb-1"><span${attr_class(`text-[10px] px-1.5 py-0.5 rounded ${stringify(cfg().color)} text-white font-medium`)}>${escape_html(cfg().label)}</span> <span class="text-[10px] t-muted truncate">${escape_html(data.provider)}</span></div> <div class="text-sm font-semibold t-primary">${escape_html(data.id)}</div> <div class="text-xs t-muted mt-0.5 truncate max-w-[200px]">${escape_html(data.role)}</div> <div class="flex gap-3 mt-2 text-[10px] t-muted">`);
    if (data.childCount > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span>${escape_html(data.childCount)} agents</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (data.toolCount > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span>${escape_html(data.toolCount)} tools</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (data.hasHitl) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="text-amber-400">HITL</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="text-[10px] t-muted mt-1 truncate">${escape_html(data.model)}</div> `);
    Handle($$renderer2, { type: "target", position: Position.Top });
    $$renderer2.push(`<!----> `);
    if (data.level === 1) {
      $$renderer2.push("<!--[0-->");
      Handle($$renderer2, { type: "source", position: Position.Bottom });
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function AgentCanvas($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const REPARENT_PROXIMITY = 80;
    let { nodes = void 0, edges = void 0, onnodeclick, onreparent } = $$props;
    const nodeTypes = { agentNode: AgentNode };
    function handleNodeDragStop({ targetNode }) {
      if (!onreparent || !targetNode || targetNode.data.level !== 2) return;
      const leads = nodes.filter((n) => n.data.level === 1);
      let closestLead = null;
      let closestDist = Infinity;
      for (const lead of leads) {
        const dx = targetNode.position.x - lead.position.x;
        const dy = targetNode.position.y - lead.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < closestDist) {
          closestDist = dist;
          closestLead = lead;
        }
      }
      if (!closestLead || closestDist > REPARENT_PROXIMITY) return;
      const alreadyParented = edges.some((e) => e.source === closestLead.id && e.target === targetNode.id);
      if (alreadyParented) return;
      onreparent(targetNode.id, closestLead.id);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<div class="flex-1" style="height: 100%;">`);
      SvelteFlow($$renderer3, {
        nodeTypes,
        fitView: true,
        colorMode: "dark",
        onnodeclick,
        onnodedragstop: handleNodeDragStop,
        nodesDraggable: true,
        nodesConnectable: false,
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
function AgentConfigForm($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { agent, options, activeTab, onupdate } = $$props;
    let role = "";
    let description = "";
    let level = 1;
    let model = "";
    let provider = "";
    let fallbackModel = "";
    let systemPrompt = "";
    let userPromptTemplate = "";
    let maxTokens = 4096;
    let timeoutS = 60;
    if (activeTab === "general") {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">ID</label> <input type="text"${attr("value", agent.id)} disabled="" class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-muted opacity-60"/></div> <div><label class="text-xs t-muted block mb-1">Role</label> <input type="text"${attr("value", role)} class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"/></div> <div><label class="text-xs t-muted block mb-1">Description</label> <textarea${attr("rows", 2)} class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary resize-y">`);
      const $$body = escape_html(description);
      if ($$body) {
        $$renderer2.push(`${$$body}`);
      }
      $$renderer2.push(`</textarea></div> <div><label class="text-xs t-muted block mb-1">Level</label> `);
      $$renderer2.select(
        {
          value: level,
          onchange: () => onupdate(agent.id, { level }),
          class: "w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
        },
        ($$renderer3) => {
          $$renderer3.option({ value: 1 }, ($$renderer4) => {
            $$renderer4.push(`1 — Team Lead`);
          });
          $$renderer3.option({ value: 2 }, ($$renderer4) => {
            $$renderer4.push(`2 — Specialist`);
          });
        }
      );
      $$renderer2.push(`</div> `);
      if (agent.level === 1) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">Can Spawn</label> <div class="text-xs t-secondary space-y-0.5"><!--[-->`);
        const each_array = ensure_array_like(agent.can_spawn);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let child = each_array[$$index];
          $$renderer2.push(`<span class="inline-block surface-secondary px-2 py-0.5 rounded mr-1">${escape_html(child)}</span>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (agent.can_spawn.length === 0) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="t-muted">No sub-agents</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else if (activeTab === "model") {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">Model</label> `);
      $$renderer2.select(
        {
          value: model,
          onchange: () => {
            const m = options?.models.find((m2) => m2.id === model);
            provider = m?.provider ?? provider;
            onupdate(agent.id, { model, provider });
          },
          class: "w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
        },
        ($$renderer3) => {
          if (options?.models.length) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<!--[-->`);
            const each_array_1 = ensure_array_like(options.models);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let m = each_array_1[$$index_1];
              $$renderer3.option({ value: m.id }, ($$renderer4) => {
                $$renderer4.push(`${escape_html(m.id)} (${escape_html(m.provider)})`);
              });
            }
            $$renderer3.push(`<!--]-->`);
          } else {
            $$renderer3.push("<!--[-1-->");
            $$renderer3.option({ value: agent.model }, ($$renderer4) => {
              $$renderer4.push(`${escape_html(agent.model)}`);
            });
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(`</div> <div><label class="text-xs t-muted block mb-1">Provider</label> <input type="text"${attr("value", provider)} disabled="" class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-muted opacity-60"/></div> <div><label class="text-xs t-muted block mb-1">Fallback Model</label> `);
      $$renderer2.select(
        {
          value: fallbackModel,
          onchange: () => {
            {
              onupdate(agent.id, { fallback_model: void 0, fallback_provider: void 0 });
            }
          },
          class: "w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "" }, ($$renderer4) => {
            $$renderer4.push(`None (no fallback)`);
          });
          if (options?.models.length) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<!--[-->`);
            const each_array_2 = ensure_array_like(options.models);
            for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
              let m = each_array_2[$$index_2];
              $$renderer3.option({ value: m.id }, ($$renderer4) => {
                $$renderer4.push(`${escape_html(m.id)} (${escape_html(m.provider)})`);
              });
            }
            $$renderer3.push(`<!--]-->`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(`</div> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div><label class="text-xs t-muted block mb-1">System Prompt</label> <textarea${attr("rows", 4)} placeholder="Custom system prompt for this agent..." class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary font-mono resize-y">`);
      const $$body_1 = escape_html(systemPrompt);
      if ($$body_1) {
        $$renderer2.push(`${$$body_1}`);
      }
      $$renderer2.push(`</textarea></div> <div><label class="text-xs t-muted block mb-1">User Prompt Template</label> <textarea${attr("rows", 3)} placeholder="Use {query} for user input..." class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary font-mono resize-y">`);
      const $$body_2 = escape_html(userPromptTemplate);
      if ($$body_2) {
        $$renderer2.push(`${$$body_2}`);
      }
      $$renderer2.push(`</textarea></div>`);
    } else if (activeTab === "tools") {
      $$renderer2.push("<!--[2-->");
      $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">Tools Enabled</label> <button${attr_class(`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${"bg-gray-600"}`)}><span${attr_class(`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${"translate-x-0.5"}`)}></span></button></div> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (options) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">Skills (${escape_html(agent.skills?.length ?? 0)})</label> <div class="max-h-40 overflow-y-auto space-y-1"><!--[-->`);
        const each_array_4 = ensure_array_like(options.skills);
        for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
          let skill = each_array_4[$$index_4];
          $$renderer2.push(`<label class="flex items-start gap-2 text-xs t-secondary cursor-pointer"><input type="checkbox"${attr("checked", agent.skills?.includes(skill.name), true)} class="rounded mt-0.5"/> <span>${escape_html(skill.name)} `);
          if (skill.description) {
            $$renderer2.push("<!--[0-->");
            $$renderer2.push(`<span class="block text-[10px] t-muted leading-tight">${escape_html(skill.description)}</span>`);
          } else {
            $$renderer2.push("<!--[-1-->");
          }
          $$renderer2.push(`<!--]--></span></label>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (options.skills.length === 0) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="text-xs t-muted">No skills available</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div></div> <div><label class="text-xs t-muted block mb-1">MCP Servers (${escape_html(agent.mcp_servers?.length ?? 0)})</label> <div class="space-y-0.5"><!--[-->`);
        const each_array_5 = ensure_array_like(options.mcp_servers);
        for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
          let server = each_array_5[$$index_5];
          $$renderer2.push(`<label class="flex items-center gap-2 text-xs t-secondary cursor-pointer"><input type="checkbox"${attr("checked", agent.mcp_servers?.includes(server), true)} class="rounded"/> ${escape_html(server)}</label>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (options.mcp_servers.length === 0) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="text-xs t-muted">No MCP servers configured</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else if (activeTab === "advanced") {
      $$renderer2.push("<!--[3-->");
      $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">HITL — Require Approval</label> <button${attr_class(`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${"bg-gray-600"}`)}><span${attr_class(`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${"translate-x-0.5"}`)}></span></button> <p class="text-[10px] t-muted mt-1">Pause execution for human approval before this agent runs</p></div> `);
      if (options) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div><label class="text-xs t-muted block mb-1">Output Channels (${escape_html(agent.output_channels?.length ?? 0)})</label> <div class="space-y-0.5"><!--[-->`);
        const each_array_6 = ensure_array_like(options.channels);
        for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
          let channel = each_array_6[$$index_6];
          $$renderer2.push(`<label class="flex items-center gap-2 text-xs t-secondary cursor-pointer"><input type="checkbox"${attr("checked", agent.output_channels?.includes(channel), true)} class="rounded"/> ${escape_html(channel)}</label>`);
        }
        $$renderer2.push(`<!--]--> `);
        if (options.channels.length === 0) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="text-xs t-muted">No channels configured</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div><label class="text-xs t-muted block mb-1">Max Tokens</label> <input type="number"${attr("value", maxTokens)}${attr("min", 256)}${attr("max", 32768)} class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"/></div> <div><label class="text-xs t-muted block mb-1">Timeout (seconds)</label> <input type="number"${attr("value", timeoutS)}${attr("min", 10)}${attr("max", 600)} class="w-full surface-secondary border border-theme rounded-lg px-2 py-1.5 text-xs t-primary"/></div> <div class="pt-3 border-t border-theme"><button class="w-full bg-red-900/40 hover:bg-red-900/60 text-red-400 text-xs py-2 rounded-lg transition">Delete Agent</button></div>`);
    } else if (activeTab === "stats") {
      $$renderer2.push("<!--[4-->");
      {
        $$renderer2.push("<!--[-1-->");
        $$renderer2.push(`<div class="text-xs t-muted text-center py-8">No stats available yet</div>`);
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function AgentConfigPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { agent, options, onupdate } = $$props;
    let activeTab = "general";
    const tabs = [
      { key: "general", label: "General" },
      { key: "model", label: "Model" },
      { key: "tools", label: "Tools" },
      { key: "advanced", label: "Advanced" },
      { key: "stats", label: "Stats" }
    ];
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      $$renderer3.push(`<aside class="w-80 border-l border-theme surface-base flex flex-col overflow-hidden flex-shrink-0"><div class="flex items-center justify-between p-3 border-b border-theme"><div><h3 class="text-sm font-semibold t-primary">${escape_html(agent.id)}</h3> <span class="text-[10px] t-muted">${escape_html(agent.level === 1 ? "Team Lead" : "Specialist")}</span></div> <div class="flex items-center gap-2"><button class="text-[10px] bg-purple-600/20 hover:bg-purple-600/40 text-purple-400 px-2 py-1 rounded transition">Clone</button> <button class="text-[10px] bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 px-2 py-1 rounded transition">Test</button> <button class="t-muted hover:t-primary text-lg transition">×</button></div></div> <div class="px-3 pt-3">`);
      Tabs($$renderer3, {
        tabs,
        get active() {
          return activeTab;
        },
        set active($$value) {
          activeTab = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></div> <div class="flex-1 overflow-y-auto p-3 space-y-3">`);
      AgentConfigForm($$renderer3, { agent, options, activeTab, onupdate });
      $$renderer3.push(`<!----></div></aside> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]-->`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
function AgentWizard($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { open = false, onapply } = $$props;
    let prompt = "";
    let loading = false;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Modal($$renderer3, {
        title: "AI Agent Wizard",
        get open() {
          return open;
        },
        set open($$value) {
          open = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          {
            $$renderer4.push("<!--[0-->");
            $$renderer4.push(`<div class="space-y-4"><p class="text-sm t-secondary">Describe what you need your agent team to do. The AI will suggest an optimized
				team structure with roles, models, and tools.</p> <textarea${attr("rows", 4)} placeholder="e.g. I need a team that can research topics on the web, write detailed reports, and review them for accuracy..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary resize-y">`);
            const $$body = escape_html(prompt);
            if ($$body) {
              $$renderer4.push(`${$$body}`);
            }
            $$renderer4.push(`</textarea> `);
            {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button${attr("disabled", loading, true)} class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg t-primary transition">${escape_html("Generate")}</button></div></div>`);
          }
          $$renderer4.push(`<!--]-->`);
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
function AgentRunsTab($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let runs = [];
    let expandedRunId = null;
    let runQuery = "";
    let totalRuns = derived(() => runs.length);
    let successRate = derived(() => totalRuns() > 0 ? (runs.filter((r) => r.status === "completed").length / totalRuns() * 100).toFixed(0) : "0");
    let avgDuration = derived(() => totalRuns() > 0 ? (runs.reduce((s, r) => s + r.duration_ms, 0) / totalRuns() / 1e3).toFixed(1) : "0");
    let totalCost = derived(() => runs.reduce((s, r) => s + r.total_cost_usd, 0).toFixed(4));
    const columns = [
      { key: "query", label: "Query" },
      { key: "task_count", label: "Tasks" },
      { key: "status", label: "Status" },
      { key: "duration_ms", label: "Duration" },
      { key: "total_cost_usd", label: "Cost" },
      { key: "created_at", label: "Time" }
    ];
    $$renderer2.push(`<div class="p-6 space-y-6 overflow-y-auto h-full"><div class="grid grid-cols-4 gap-4">`);
    StatCard($$renderer2, { label: "Total Runs", value: String(totalRuns()) });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, {
      label: "Success Rate",
      value: `${stringify(successRate())}%`
    });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, {
      label: "Avg Duration",
      value: `${stringify(avgDuration())}s`
    });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, { label: "Total Cost", value: `$${stringify(totalCost())}` });
    $$renderer2.push(`<!----></div> <div class="surface-base border border-theme rounded-xl p-4 space-y-3"><h3 class="text-xs font-semibold t-primary">Run Swarm Query</h3> <div class="flex gap-2"><textarea${attr("rows", 2)} placeholder="Enter a multi-step query to execute with the agent swarm..." class="flex-1 surface-secondary border border-theme rounded-lg px-3 py-2 text-xs t-primary resize-y">`);
    const $$body = escape_html(runQuery);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea> <button${attr("disabled", !runQuery.trim(), true)} class="self-end px-4 py-2 text-xs bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition whitespace-nowrap">${escape_html("Run (Ctrl+Enter)")}</button></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (runs.length === 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="text-sm t-muted text-center py-12">Loading runs...</div>`);
    } else if (runs.length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="text-sm t-muted text-center py-12">No swarm runs yet. Runs appear when multi-agent queries are processed.</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="surface-base border border-theme rounded-xl overflow-hidden"><table class="w-full text-xs"><thead><tr class="border-b border-theme text-left"><!--[-->`);
      const each_array = ensure_array_like(columns);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let col = each_array[$$index];
        $$renderer2.push(`<th class="px-3 py-2 t-muted font-medium">${escape_html(col.label)}</th>`);
      }
      $$renderer2.push(`<!--]--></tr></thead><tbody><!--[-->`);
      const each_array_1 = ensure_array_like(runs);
      for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
        let run = each_array_1[$$index_2];
        $$renderer2.push(`<tr class="border-b border-theme hover:surface-secondary cursor-pointer transition"><td class="px-3 py-2 t-primary max-w-[200px] truncate">${escape_html(run.query)}</td><td class="px-3 py-2 t-secondary"><span class="text-emerald-400">${escape_html(run.tasks_succeeded)}</span>/<span>${escape_html(run.task_count)}</span> `);
        if (run.tasks_failed > 0) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="text-red-400 ml-1">(${escape_html(run.tasks_failed)} failed)</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></td><td class="px-3 py-2"><span${attr_class(`px-1.5 py-0.5 rounded text-[10px] ${run.status === "completed" ? "bg-emerald-900/40 text-emerald-400" : run.status === "partial" ? "bg-amber-900/40 text-amber-400" : "bg-gray-700 t-muted"}`)}>${escape_html(run.status)}</span></td><td class="px-3 py-2 t-secondary">${escape_html((run.duration_ms / 1e3).toFixed(1))}s</td><td class="px-3 py-2 t-secondary">$${escape_html(run.total_cost_usd.toFixed(4))}</td><td class="px-3 py-2 t-muted">${escape_html(new Date(run.created_at).toLocaleString())}</td></tr> `);
        if (expandedRunId === run.id) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<tr><td${attr("colspan", columns.length)} class="px-3 py-3 surface-secondary">`);
          {
            $$renderer2.push("<!--[-1-->");
            $$renderer2.push(`<div class="text-xs t-muted">No task details available</div>`);
          }
          $$renderer2.push(`<!--]--></td></tr>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--></tbody></table></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let agents = [];
    let hierarchy = {};
    let options = null;
    let loading = true;
    let selectedAgentId = null;
    let nodes = [];
    let edges = [];
    let createModalOpen = false;
    let deleteModalOpen = false;
    let deleteTargetId = null;
    let wizardOpen = false;
    let newId = "";
    let newRole = "";
    let newLevel = 2;
    let newModel = "gemini-2.5-flash";
    let selectedAgent = derived(() => agents.find((a) => a.id === selectedAgentId) ?? null);
    let pageTab = "studio";
    const pageTabs = [
      { key: "studio", label: "Studio" },
      { key: "runs", label: "Runs" }
    ];
    const LEAD_GAP = 300;
    const CHILD_GAP = 220;
    const LEVEL1_Y = 60;
    const LEVEL2_Y = 300;
    function layoutAgents(agentList, hier) {
      const leads = agentList.filter((a) => a.level === 1);
      const childIds = new Set(leads.flatMap((l) => l.can_spawn));
      const orphans = agentList.filter((a) => a.level === 2 && !childIds.has(a.id));
      const newNodes = [];
      const newEdges = [];
      let leadX = 50;
      for (const lead of leads) {
        newNodes.push({
          id: lead.id,
          type: "agentNode",
          position: { x: leadX, y: LEVEL1_Y },
          data: {
            id: lead.id,
            label: lead.id,
            role: lead.role,
            level: lead.level,
            model: lead.model,
            provider: lead.provider,
            childCount: lead.can_spawn.length,
            toolCount: lead.tool_filter?.length ?? 0,
            hasHitl: lead.hitl_config?.require_approval ?? false
          }
        });
        const children = agentList.filter((a) => lead.can_spawn.includes(a.id));
        const startX = leadX - (children.length - 1) * CHILD_GAP / 2;
        children.forEach((child, ci) => {
          newNodes.push({
            id: child.id,
            type: "agentNode",
            position: { x: startX + ci * CHILD_GAP, y: LEVEL2_Y },
            data: {
              id: child.id,
              label: child.id,
              role: child.role,
              level: child.level,
              model: child.model,
              provider: child.provider,
              childCount: 0,
              toolCount: child.tool_filter?.length ?? 0,
              hasHitl: child.hitl_config?.require_approval ?? false
            }
          });
          newEdges.push({
            id: `e-${lead.id}-${child.id}`,
            source: lead.id,
            target: child.id
          });
        });
        leadX += Math.max(children.length, 1) * CHILD_GAP + LEAD_GAP - CHILD_GAP;
      }
      orphans.forEach((orphan, i) => {
        newNodes.push({
          id: orphan.id,
          type: "agentNode",
          position: { x: leadX + i * CHILD_GAP, y: LEVEL2_Y },
          data: {
            id: orphan.id,
            label: orphan.id,
            role: orphan.role,
            level: orphan.level,
            model: orphan.model,
            provider: orphan.provider,
            childCount: 0,
            toolCount: orphan.tool_filter?.length ?? 0,
            hasHitl: orphan.hitl_config?.require_approval ?? false
          }
        });
      });
      nodes = newNodes;
      edges = newEdges;
    }
    async function loadAll() {
      loading = true;
      try {
        const [agentsRes, optionsRes] = await Promise.all([getAgents(), getAgentOptions()]);
        agents = agentsRes.agents;
        hierarchy = agentsRes.hierarchy;
        options = optionsRes;
        layoutAgents(agents, hierarchy);
      } catch {
        toast.error("Failed to load agents");
      } finally {
        loading = false;
      }
    }
    function handleNodeClick({ node }) {
      selectedAgentId = node.id;
    }
    async function handleReparent(specialistId, newLeadId) {
      const currentLead = agents.find((a) => a.level === 1 && a.can_spawn.includes(specialistId));
      const targetLead = agents.find((a) => a.id === newLeadId && a.level === 1);
      if (!targetLead) return;
      if (currentLead?.id === newLeadId) return;
      try {
        const agentsPayload = {};
        const workerToLead = {};
        if (currentLead) {
          agentsPayload[currentLead.id] = {
            level: 1,
            can_spawn: currentLead.can_spawn.filter((id) => id !== specialistId)
          };
        }
        agentsPayload[newLeadId] = { level: 1, can_spawn: [...targetLead.can_spawn, specialistId] };
        workerToLead[specialistId] = newLeadId;
        await updateHierarchy({ agents: agentsPayload, worker_to_lead: workerToLead });
        await loadAll();
        toast.ok(`Moved ${specialistId} under ${newLeadId}`);
      } catch {
        toast.error("Failed to reparent agent");
        layoutAgents(agents);
      }
    }
    async function handleUpdate(id, changes) {
      try {
        await updateAgent(id, changes);
        await loadAll();
        toast.ok("Agent updated");
      } catch {
        toast.error("Failed to update agent");
      }
    }
    async function handleWizardApply(suggested, suggestion) {
      let created = 0;
      const createdIds = /* @__PURE__ */ new Set();
      for (const agent of suggested) {
        if (!agent.id || !agent.role) continue;
        try {
          await createAgent({
            id: agent.id,
            role: agent.role,
            level: agent.level ?? 2,
            model: agent.model ?? "gemini-2.5-flash",
            provider: agent.provider ?? "gemini",
            can_spawn: agent.can_spawn ?? [],
            skills: agent.skills ?? [],
            tools_enabled: agent.tools_enabled ?? false,
            tool_filter: agent.tool_filter ?? [],
            mcp_servers: agent.mcp_servers ?? [],
            output_channels: agent.output_channels ?? []
          });
          created++;
          createdIds.add(agent.id);
        } catch {
        }
      }
      if (suggestion.worker_to_lead && Object.keys(suggestion.worker_to_lead).length > 0) {
        try {
          const agentsPayload = {};
          for (const agent of suggested) {
            if (agent.id && agent.level === 1 && createdIds.has(agent.id)) {
              agentsPayload[agent.id] = {
                level: 1,
                can_spawn: (agent.can_spawn ?? []).filter((c) => createdIds.has(c))
              };
            }
          }
          const w2l = {};
          for (const [worker, lead] of Object.entries(suggestion.worker_to_lead)) {
            if (createdIds.has(lead)) {
              w2l[worker] = lead;
            }
          }
          if (Object.keys(agentsPayload).length > 0) {
            await updateHierarchy({ agents: agentsPayload, worker_to_lead: w2l });
          }
        } catch {
        }
      }
      await loadAll();
      toast.ok(`Created ${created} agent${created !== 1 ? "s" : ""}`);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Modal($$renderer3, {
        title: "New Agent",
        get open() {
          return createModalOpen;
        },
        set open($$value) {
          createModalOpen = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<div class="space-y-4"><div><label class="block text-sm t-secondary mb-1">Agent ID</label> <input class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"${attr("value", newId)} placeholder="e.g. content_writer"/> <p class="text-[10px] t-muted mt-1">Lowercase, letters/numbers/underscores, 3-49 chars</p></div> <div><label class="block text-sm t-secondary mb-1">Role</label> <input class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"${attr("value", newRole)} placeholder="e.g. Creates engaging blog posts and articles"/></div> <div><label class="block text-sm t-secondary mb-1">Level</label> `);
          $$renderer4.select(
            {
              value: newLevel,
              class: "w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
            },
            ($$renderer5) => {
              $$renderer5.option({ value: 1 }, ($$renderer6) => {
                $$renderer6.push(`1 — Team Lead`);
              });
              $$renderer5.option({ value: 2 }, ($$renderer6) => {
                $$renderer6.push(`2 — Specialist`);
              });
            }
          );
          $$renderer4.push(`</div> <div><label class="block text-sm t-secondary mb-1">Model</label> `);
          $$renderer4.select(
            {
              value: newModel,
              onchange: () => {
                const m = options?.models.find((m2) => m2.id === newModel);
                if (m) m.provider;
              },
              class: "w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm t-primary"
            },
            ($$renderer5) => {
              if (options?.models.length) {
                $$renderer5.push("<!--[0-->");
                $$renderer5.push(`<!--[-->`);
                const each_array = ensure_array_like(options.models);
                for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                  let m = each_array[$$index];
                  $$renderer5.option({ value: m.id }, ($$renderer6) => {
                    $$renderer6.push(`${escape_html(m.id)} (${escape_html(m.provider)})`);
                  });
                }
                $$renderer5.push(`<!--]-->`);
              } else {
                $$renderer5.push("<!--[-1-->");
                $$renderer5.option({ value: "gemini-2.5-flash" }, ($$renderer6) => {
                  $$renderer6.push(`gemini-2.5-flash (gemini)`);
                });
              }
              $$renderer5.push(`<!--]-->`);
            }
          );
          $$renderer4.push(`</div> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button class="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-500 rounded-lg t-primary">Create</button></div></div>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      Modal($$renderer3, {
        title: "Delete Agent",
        get open() {
          return deleteModalOpen;
        },
        set open($$value) {
          deleteModalOpen = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<p class="text-sm t-secondary mb-4">Are you sure you want to delete <span class="font-semibold t-primary">${escape_html(deleteTargetId)}</span>? This cannot be undone.</p> <div class="flex gap-2 justify-end"><button class="px-4 py-2 text-sm t-secondary hover:t-primary">Cancel</button> <button class="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 rounded-lg t-primary">Delete</button></div>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!----> `);
      AgentWizard($$renderer3, {
        onapply: handleWizardApply,
        get open() {
          return wizardOpen;
        },
        set open($$value) {
          wizardOpen = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> <div class="flex h-full flex-col surface-primary t-primary overflow-hidden"><div class="px-4 pt-2 border-b border-theme flex-shrink-0">`);
      Tabs($$renderer3, {
        tabs: pageTabs,
        get active() {
          return pageTab;
        },
        set active($$value) {
          pageTab = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></div> `);
      if (pageTab === "runs") {
        $$renderer3.push("<!--[0-->");
        AgentRunsTab($$renderer3);
      } else {
        $$renderer3.push("<!--[-1-->");
        $$renderer3.push(`<div class="flex flex-1 overflow-hidden">`);
        AgentList($$renderer3, {
          agents,
          loading,
          selectedAgentId
        });
        $$renderer3.push(`<!----> <div class="flex-1 flex flex-col min-w-0"><div class="flex items-center justify-between px-4 py-2 border-b border-theme"><div class="flex items-center gap-3"><h2 class="text-sm font-semibold t-primary">Agent Studio</h2> <span class="text-xs t-muted">${escape_html(agents.length)} agents · ${escape_html(agents.filter((a) => a.level === 1).length)} leads</span></div> <div class="flex items-center gap-2"><button class="text-xs bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg transition">AI Create Team</button> <button class="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg transition">+ Add Agent</button></div></div> `);
        if (!loading && agents.length === 0) {
          $$renderer3.push("<!--[0-->");
          EmptyState($$renderer3, {
            title: "No agents defined",
            description: "Create your first agent or use the AI wizard to generate an optimized team.",
            action: {
              label: "AI Create Team",
              onclick: () => {
                wizardOpen = true;
              }
            }
          });
        } else {
          $$renderer3.push("<!--[-1-->");
          AgentCanvas($$renderer3, {
            onnodeclick: handleNodeClick,
            onreparent: handleReparent,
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
        }
        $$renderer3.push(`<!--]--></div> `);
        if (selectedAgent()) {
          $$renderer3.push("<!--[0-->");
          AgentConfigPanel($$renderer3, {
            agent: selectedAgent(),
            options,
            onupdate: handleUpdate
          });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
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
