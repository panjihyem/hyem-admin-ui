import { i as head, e as escape_html, c as attr, b as ensure_array_like, a as attr_class } from "../../../chunks/index.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let summary = { total: 0, framework: 0, sidecar: 0, mcp: 0 };
    let search = "";
    let sourceFilter = "all";
    head("171l7w4", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Tools — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="p-6 max-w-5xl mx-auto"><div class="flex items-center justify-between mb-6"><div><h1 class="text-xl font-bold t-primary">Tools</h1> <p class="text-sm t-muted mt-0.5">${escape_html(summary.total)} total · ${escape_html(summary.framework)} framework · ${escape_html(summary.sidecar)} sidecar · ${escape_html(summary.mcp)} MCP</p></div> <button class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">Refresh</button></div> <div class="flex items-center gap-3 mb-4 flex-wrap text-xs"><span class="px-2 py-1 rounded border bg-blue-900/40 text-blue-300 border-blue-700/30">Framework @tool</span> <span class="px-2 py-1 rounded border bg-purple-900/40 text-purple-300 border-purple-700/30">Sidecar (exec-injected)</span> <span class="px-2 py-1 rounded border bg-emerald-900/40 text-emerald-300 border-emerald-700/30">MCP</span></div> <div class="flex items-center gap-3 mb-4 flex-wrap"><input type="search"${attr("value", search)} placeholder="Search tools..." class="surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"/> <div class="flex gap-1"><!--[-->`);
    const each_array = ensure_array_like([
      ["all", "All"],
      ["framework", "Framework"],
      ["sidecar", "Sidecar"],
      ["mcp", "MCP"]
    ]);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let [src, label] = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`text-xs px-3 py-1.5 rounded-lg border transition ${sourceFilter === src ? "bg-blue-600/20 border-blue-500 text-blue-300" : "border-theme t-muted hover:border-theme hover:t-secondary"}`)}>${escape_html(label)}</button>`);
    }
    $$renderer2.push(`<!--]--></div></div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-2"><!--[-->`);
      const each_array_1 = ensure_array_like(Array(8));
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        each_array_1[$$index_1];
        $$renderer2.push(`<div class="h-12 surface-secondary rounded-lg animate-pulse"></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
