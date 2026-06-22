import { i as head, e as escape_html, b as ensure_array_like, f as derived } from "../../../chunks/index.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let plugins = [];
    let totalCommands = derived(() => plugins.reduce((s, p) => s + p.commands.length, 0));
    let totalTools = derived(() => plugins.reduce((s, p) => s + p.tools.length, 0));
    head("1nj0iur", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Plugins — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="p-6 max-w-4xl mx-auto"><div class="flex items-center justify-between mb-6"><div><h1 class="text-xl font-bold t-primary">Plugins</h1> <p class="text-sm t-muted mt-0.5">${escape_html(plugins.length)} plugins · ${escape_html(totalCommands())} commands · ${escape_html(totalTools())} tools</p></div> <button class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary transition">↻ Refresh</button></div> <div class="mb-4 p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg text-xs text-yellow-400">⚠️ Plugin changes require a bot restart to take effect.</div> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-4"><!--[-->`);
      const each_array = ensure_array_like(Array(4));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        Skeleton($$renderer2, { variant: "card" });
      }
      $$renderer2.push(`<!--]--></div>`);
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
