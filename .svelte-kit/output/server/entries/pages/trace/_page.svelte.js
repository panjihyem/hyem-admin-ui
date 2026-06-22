import { i as head, b as ensure_array_like } from "../../../chunks/index.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import "../../../chunks/toast.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    head("1tvqy4q", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Trace Viewer — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="flex h-full overflow-hidden"><div class="w-72 border-r border-theme flex flex-col flex-shrink-0 overflow-hidden"><div class="p-4 border-b border-theme flex items-center justify-between"><h2 class="text-sm font-bold t-primary">Recent Traces</h2> <button class="t-muted hover:t-secondary text-xs transition">↻</button></div> <div class="flex-1 overflow-y-auto">`);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="p-3 space-y-2"><!--[-->`);
      const each_array = ensure_array_like(Array(5));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        Skeleton($$renderer2, { variant: "card" });
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div></div> <div class="flex-1 overflow-y-auto min-w-0">`);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="flex h-full items-center justify-center">`);
      EmptyState($$renderer2, {
        icon: "📊",
        title: "Select a trace",
        description: "Click any interaction on the left to see its waterfall breakdown."
      });
      $$renderer2.push(`<!----></div>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  _page as default
};
