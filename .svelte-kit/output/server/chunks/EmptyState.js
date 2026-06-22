import { a as attr_class, e as escape_html, d as stringify } from "./index.js";
function EmptyState($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      icon = "📭",
      title = "No data yet",
      description = "",
      action = null,
      class: cls = ""
    } = $$props;
    $$renderer2.push(`<div${attr_class(`flex flex-col items-center justify-center py-16 text-center ${stringify(cls)}`)}><div class="text-5xl mb-4 opacity-40 select-none">${escape_html(icon)}</div> <h3 class="text-lg font-semibold t-secondary mb-1">${escape_html(title)}</h3> `);
    if (description) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<p class="text-sm t-muted max-w-sm mb-4 leading-relaxed">${escape_html(description)}</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (action) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<button class="px-4 py-2 bg-blue-600 hover:bg-blue-700 t-primary text-sm rounded-lg transition-colors font-medium">${escape_html(action.label)}</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  EmptyState as E
};
