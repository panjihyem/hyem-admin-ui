import { i as head, b as ensure_array_like, e as escape_html, a as attr_class, d as stringify } from "../../../chunks/index.js";
import "../../../chunks/toast.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let routes = {};
    let fallbackChain = [];
    let routerIntents = [];
    const intentColors = {
      default: "text-blue-400",
      reasoning: "text-purple-400",
      coding: "text-green-400",
      hard: "text-red-400",
      fast: "text-yellow-400",
      private: "t-secondary",
      fallback: "text-orange-400"
    };
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("g8hhih", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Routing — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-start justify-between"><div><h2 class="text-2xl font-bold">Intent Routing</h2> <p class="text-sm t-muted mt-1">Maps query intent to model + provider.</p></div> <div class="flex gap-2"><button class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">✏️ Edit Router YAML</button> <button class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">✏️ Edit Smart Router</button></div></div> `);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Live Router State</h3> <button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button></div> <div class="space-y-2"><!--[-->`);
      const each_array = ensure_array_like(routerIntents);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let intent = each_array[$$index];
        $$renderer3.push(`<div class="bg-gray-800/50 rounded-lg px-4 py-2.5"><div class="flex items-center justify-between"><span class="text-sm font-medium text-blue-400">${escape_html(intent.name)}</span> <span class="text-xs t-muted font-mono">${escape_html(intent.provider)}/${escape_html(intent.model)}</span></div> <div class="text-xs t-muted mt-1">Fallback: ${escape_html(intent.chain.join(" → "))}</div></div>`);
      }
      $$renderer3.push(`<!--]--> `);
      if (!routerIntents.length) {
        $$renderer3.push("<!--[0-->");
        EmptyState($$renderer3, {
          icon: "🗺️",
          title: "No routing rules",
          description: "Router rules load from smart_router.yaml."
        });
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div></div> <div class="space-y-3"><h3 class="text-lg font-semibold">Route Configuration</h3> <!--[-->`);
      const each_array_1 = ensure_array_like(Object.entries(routes));
      for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
        let [name, route] = each_array_1[$$index_2];
        $$renderer3.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-2"><div class="flex items-center gap-3"><span${attr_class(`text-sm font-mono font-bold ${stringify(intentColors[name] || "t-secondary")}`)}>${escape_html(name)}</span> `);
        if (route.triggers?.explicit_only) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<span class="text-xs surface-secondary px-1.5 py-0.5 rounded t-muted">explicit only</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (route.triggers?.auto) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<span class="text-xs surface-secondary px-1.5 py-0.5 rounded t-muted">auto-triggered</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div> <span class="text-xs t-muted">${escape_html(route.description || "")}</span></div> <div class="flex items-center gap-4 text-sm"><div class="flex items-center gap-2"><span class="t-muted">Model:</span> <span class="font-mono t-secondary">${escape_html(route.model)}</span></div> <div class="flex items-center gap-2"><span class="t-muted">Provider:</span> <span class="font-mono t-secondary">${escape_html(route.provider)}</span></div></div> `);
        if (route.triggers?.keywords?.length) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<div class="flex flex-wrap gap-1.5 mt-3"><!--[-->`);
          const each_array_2 = ensure_array_like(route.triggers.keywords.slice(0, 15));
          for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
            let kw = each_array_2[$$index_1];
            $$renderer3.push(`<span class="text-xs surface-secondary px-2 py-0.5 rounded t-muted">${escape_html(kw)}</span>`);
          }
          $$renderer3.push(`<!--]--> `);
          if (route.triggers.keywords.length > 15) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<span class="text-xs t-muted">+${escape_html(route.triggers.keywords.length - 15)} more</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div> <div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-3">Fallback Chain</h3> <div class="flex items-center gap-2 flex-wrap"><!--[-->`);
      const each_array_3 = ensure_array_like(fallbackChain);
      for (let i = 0, $$length = each_array_3.length; i < $$length; i++) {
        let fb = each_array_3[i];
        $$renderer3.push(`<div class="flex items-center gap-2"><div class="flex items-center gap-1.5"><span class="text-xs t-muted w-4 text-right">${escape_html(i + 1)}</span> <span class="text-sm surface-secondary px-3 py-1.5 rounded-lg font-mono">${escape_html(fb)}</span></div> `);
        if (i < fallbackChain.length - 1) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<svg class="w-4 h-4 t-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      }
      $$renderer3.push(`<!--]--></div></div></div>`);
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
