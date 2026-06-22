import { a as attr_class, d as stringify, i as head, e as escape_html, b as ensure_array_like, c as attr } from "../../../chunks/index.js";
import "../../../chunks/toast.js";
import { M as Modal } from "../../../chunks/Modal.js";
function StatusDot($$renderer, $$props) {
  let { status = "offline", size = "md" } = $$props;
  const colors = {
    online: "bg-green-400 pulse-dot",
    offline: "bg-gray-600",
    warning: "bg-yellow-400",
    error: "bg-red-400"
  };
  const sizes = { sm: "w-2 h-2", md: "w-2.5 h-2.5" };
  $$renderer.push(`<span${attr_class(`rounded-full ${stringify(colors[status])} ${stringify(sizes[size])}`)}></span>`);
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let tab = "providers";
    let providers = [];
    let showAdd = false;
    let expanded = {};
    let testResults = {};
    let addName = "";
    let addUrl = "";
    let addKeyEnv = "";
    let addModel = "";
    let addLoading = false;
    const namePattern = "[a-z][a-z0-9_]{0,30}";
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("olpm15", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Providers — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Providers &amp; Models</h2> <p class="text-sm t-muted mt-1">${escape_html(providers.length)} providers · ${escape_html(providers.filter((p) => p.available).length)} online</p></div> `);
      {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<button class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">+ Add Provider</button>`);
      }
      $$renderer3.push(`<!--]--></div> <div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit"><!--[-->`);
      const each_array = ensure_array_like([["providers", "🔌 Providers"], ["models", "🤖 Models"]]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [key, label] = each_array[$$index];
        $$renderer3.push(`<button${attr_class(`py-2 px-5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-blue-600 t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>${escape_html(label)}</button>`);
      }
      $$renderer3.push(`<!--]--></div> `);
      {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="space-y-3"><!--[-->`);
        const each_array_1 = ensure_array_like(providers);
        for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
          let p = each_array_1[$$index_2];
          $$renderer3.push(`<div class="surface-primary border border-theme rounded-xl p-5 fade-in"><div class="flex items-center justify-between"><div class="flex items-center gap-3 cursor-pointer">`);
          StatusDot($$renderer3, { status: p.available ? "online" : "offline", size: "md" });
          $$renderer3.push(`<!----> <div><h3 class="font-semibold text-base">${escape_html(p.name)}</h3> <div class="flex items-center gap-2 mt-0.5"><span class="text-xs px-1.5 py-0.5 rounded surface-secondary t-muted">${escape_html(p.type)}</span> <span class="text-xs t-muted">${escape_html(p.api_key_env || "no key needed")}</span> <span${attr_class(`text-xs ${p.available ? "text-green-500" : "text-red-400"}`)}>${escape_html(p.available ? "online" : "offline")}</span></div></div></div> <div class="flex items-center gap-2"><button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">${escape_html(testResults[p.name]?.loading ? "..." : "Test")}</button> `);
          if (p.type === "openai_compatible" && p.name !== "openrouter") {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<button class="text-xs bg-red-900/30 hover:bg-red-900/50 text-red-400 px-3 py-1.5 rounded-lg transition">Remove</button>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <svg${attr_class(`w-4 h-4 t-muted transition-transform ${expanded[p.name] ? "rotate-180" : ""}`)} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg></div></div> `);
          if (testResults[p.name] && !testResults[p.name].loading) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<div${attr_class(`mt-2 text-xs fade-in ${testResults[p.name].ok ? "text-green-400" : "text-red-400"}`)}>${escape_html(testResults[p.name].message)}</div>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> `);
          if (expanded[p.name] && p.models?.length) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<div class="mt-3 fade-in"><p class="text-xs t-muted mb-1.5">Models (${escape_html(p.models.length)}):</p> <div class="flex flex-wrap gap-2"><!--[-->`);
            const each_array_2 = ensure_array_like(p.models);
            for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
              let m = each_array_2[$$index_1];
              $$renderer3.push(`<span class="text-xs surface-secondary px-2.5 py-1 rounded-md t-secondary font-mono">${escape_html(m)}</span>`);
            }
            $$renderer3.push(`<!--]--></div></div>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div> `);
      Modal($$renderer3, {
        title: "Add OpenAI-Compatible Provider",
        get open() {
          return showAdd;
        },
        set open($$value) {
          showAdd = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<p class="text-sm t-muted mb-4">Any provider with an OpenAI-compatible API (Groq, Mistral, Perplexity, Together, etc.)</p> <form class="space-y-4"><div><label class="text-sm t-secondary block mb-1">Provider Name</label> <input type="text"${attr("value", addName)} required="" placeholder="e.g. perplexity" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"${attr("pattern", namePattern)}/></div> <div><label class="text-sm t-secondary block mb-1">Base URL</label> <input type="url"${attr("value", addUrl)} required="" placeholder="https://api.example.com/v1" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div><label class="text-sm t-secondary block mb-1">API Key Env Var</label> <input type="text"${attr("value", addKeyEnv)} required="" placeholder="PERPLEXITY_API_KEY" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div><label class="text-sm t-secondary block mb-1">Default Model ID (optional)</label> <input type="text"${attr("value", addModel)} placeholder="llama-3.1-sonar-large-128k-online" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="flex gap-3 pt-2"><button type="submit"${attr("disabled", addLoading, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">${escape_html("Add Provider")}</button> <button type="button" class="surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">Cancel</button></div></form>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!---->`);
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
