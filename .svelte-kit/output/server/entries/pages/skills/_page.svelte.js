import { i as head, c as attr, b as ensure_array_like, a as attr_class, e as escape_html, f as derived } from "../../../chunks/index.js";
import "marked";
import "dompurify";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let skills = [];
    let search = "";
    let activeTab = "all";
    let tabCounts = derived(() => ({
      all: skills.length,
      always: skills.filter((sk) => sk.always_active).length,
      active: skills.filter((sk) => sk.enabled && !sk.always_active).length,
      disabled: skills.filter((sk) => !sk.enabled).length
    }));
    head("1g4s34r", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Skills — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="flex h-full overflow-hidden"><div class="flex-1 overflow-y-auto p-6 min-w-0"><div class="flex items-center justify-between mb-6"><div><h1 class="text-xl font-bold t-primary">Skills</h1> <p class="text-sm t-muted mt-0.5">AI behavior modifiers loaded from SKILL.md files</p></div> <button class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">↻ Refresh</button></div> <div class="flex items-center gap-3 mb-4 flex-wrap"><input type="search"${attr("value", search)} placeholder="Search skills…" class="surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 w-64 focus:outline-none focus:ring-1 focus:ring-blue-500"/> <div class="flex gap-1"><!--[-->`);
    const each_array = ensure_array_like([
      ["all", "All"],
      ["always", "Always-on"],
      ["active", "Active"],
      ["disabled", "Disabled"]
    ]);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let [tab, label] = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`text-xs px-3 py-1.5 rounded-lg border transition ${activeTab === tab ? "bg-blue-600/20 border-blue-500 text-blue-300" : "border-theme t-muted hover:border-theme hover:t-secondary"}`)}>${escape_html(label)} <span class="ml-1 t-muted">(${escape_html(tabCounts()[tab] ?? 0)})</span></button>`);
    }
    $$renderer2.push(`<!--]--></div></div> <div class="mb-4 p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-xs text-yellow-400">⚠️ Skill changes require a bot restart to take effect.</div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"><!--[-->`);
      const each_array_1 = ensure_array_like(Array(6));
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        each_array_1[$$index_1];
        Skeleton($$renderer2, { variant: "card" });
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
  });
}
export {
  _page as default
};
