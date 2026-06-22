import { i as head, e as escape_html, b as ensure_array_like, a as attr_class, c as attr, f as derived } from "../../../chunks/index.js";
import "../../../chunks/toast.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let tab = "test";
    let servers = [];
    let tools = [];
    let selectedServer = "";
    let selectedTool = "";
    let argsInput = "{}";
    let filteredTools = derived(() => tools);
    head("gz4j7v", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>MCP Inspector — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">MCP Inspector</h2> <p class="text-sm t-muted mt-1">Debug and test MCP server tool calls</p></div> <div class="flex items-center gap-2"><span class="text-xs t-muted">${escape_html(servers.filter((s) => s.enabled).length)} servers active</span> <span class="text-xs t-muted">${escape_html(tools.length)} tools available</span></div></div> <div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit"><!--[-->`);
    const each_array = ensure_array_like([
      ["test", "Test Call"],
      ["logs", "Call Log"],
      ["inspector", "Inspector"]
    ]);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let [key, label] = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`py-2 px-5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-blue-600 t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>${escape_html(label)}</button>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="space-y-4"><div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-sm font-semibold mb-3">Select Tool</h3> <div class="space-y-3"><div><label class="text-xs t-muted block mb-1">Server (optional filter)</label> `);
      $$renderer2.select(
        {
          value: selectedServer,
          class: "w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "" }, ($$renderer4) => {
            $$renderer4.push(`All servers`);
          });
          $$renderer3.push(`<!--[-->`);
          const each_array_1 = ensure_array_like(servers.filter((s) => s.enabled));
          for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
            let s = each_array_1[$$index_1];
            $$renderer3.option({ value: s.name }, ($$renderer4) => {
              $$renderer4.push(`${escape_html(s.name)}`);
            });
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(`</div> <div><label class="text-xs t-muted block mb-1">Tool</label> `);
      $$renderer2.select(
        {
          value: selectedTool,
          class: "w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
        },
        ($$renderer3) => {
          $$renderer3.option({ value: "" }, ($$renderer4) => {
            $$renderer4.push(`Select a tool...`);
          });
          $$renderer3.push(`<!--[-->`);
          const each_array_2 = ensure_array_like(filteredTools());
          for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
            let t = each_array_2[$$index_2];
            $$renderer3.option({ value: t.name }, ($$renderer4) => {
              $$renderer4.push(`${escape_html(t.name)} (${escape_html(t.server)})`);
            });
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(`</div> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div></div> <div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-sm font-semibold mb-3">Arguments (JSON)</h3> <textarea${attr("rows", 6)} class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono resize-y" placeholder="{&quot;key&quot;: &quot;value&quot;}">`);
      const $$body = escape_html(argsInput);
      if ($$body) {
        $$renderer2.push(`${$$body}`);
      }
      $$renderer2.push(`</textarea> <div class="mt-3"><button${attr("disabled", !selectedTool, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-2 rounded-lg text-sm font-medium transition">${escape_html("Execute")}</button></div></div></div> <div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-sm font-semibold mb-3">Result</h3> `);
      {
        $$renderer2.push("<!--[-1-->");
        EmptyState($$renderer2, {
          icon: "terminal",
          title: "No result yet",
          description: "Select a tool and click Execute to test it."
        });
      }
      $$renderer2.push(`<!--]--></div></div> `);
      if (tools.length > 0) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="px-5 py-3 border-b border-theme"><h3 class="text-sm font-semibold">Available Tools (${escape_html(tools.length)})</h3></div> <div class="divide-y divide-gray-800/50 max-h-64 overflow-y-auto"><!--[-->`);
        const each_array_3 = ensure_array_like(filteredTools());
        for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
          let tool = each_array_3[$$index_3];
          $$renderer2.push(`<button${attr_class(`w-full text-left px-5 py-2.5 hover:bg-gray-800/30 transition flex items-center gap-3 ${selectedTool === tool.name ? "bg-blue-900/20 border-l-2 border-l-blue-500" : ""}`)}><span class="text-xs font-mono text-emerald-400 flex-shrink-0">${escape_html(tool.name)}</span> <span class="text-xs t-muted truncate flex-1">${escape_html(tool.description)}</span> <span class="text-xs surface-secondary px-2 py-0.5 rounded">${escape_html(tool.server)}</span></button>`);
        }
        $$renderer2.push(`<!--]--></div></div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
