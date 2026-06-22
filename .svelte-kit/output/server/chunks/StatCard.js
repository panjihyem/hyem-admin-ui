import { a as attr_class, e as escape_html, d as stringify } from "./index.js";
function StatCard($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      label,
      value,
      icon = "",
      trend = null,
      subtitle = "",
      loading = false,
      class: className = "",
      color = ""
      /** @deprecated Use `class` instead for custom text color */
    } = $$props;
    $$renderer2.push(`<div${attr_class(`surface-primary border border-theme rounded-xl p-4 ${stringify(className)}`)}>`);
    if (loading) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="animate-pulse"><div class="h-4 surface-tertiary rounded w-1/2 mb-2"></div> <div class="h-8 surface-tertiary rounded w-3/4"></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="flex items-start justify-between"><div><p class="text-xs t-secondary uppercase tracking-wider">${escape_html(label)}</p> <p${attr_class(`text-2xl font-bold t-primary mt-1 ${stringify(color)}`)}>`);
      if (icon) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span class="mr-1">${escape_html(icon)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> ${escape_html(value)}</p> `);
      if (subtitle) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<p class="text-xs t-muted mt-1">${escape_html(subtitle)}</p>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div> `);
      if (trend !== null) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span${attr_class(`text-sm font-medium ${trend >= 0 ? "text-green-400" : "text-red-400"}`)}>${escape_html(trend >= 0 ? "↑" : "↓")} ${escape_html(Math.abs(trend).toFixed(1))}%</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  StatCard as S
};
