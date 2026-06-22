import { a as attr_class, b as ensure_array_like, c as attr, e as escape_html, h as bind_props, d as stringify } from "./index.js";
function Tabs($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { tabs, active = void 0, class: className = "" } = $$props;
    $$renderer2.push(`<div${attr_class(`flex gap-1 bg-gray-900/50 rounded-lg p-1 ${stringify(className)}`)} role="tablist"><!--[-->`);
    const each_array = ensure_array_like(tabs);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let tab = each_array[$$index];
      $$renderer2.push(`<button role="tab"${attr("aria-selected", active === tab.key)}${attr_class(`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${active === tab.key ? "surface-tertiary t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>`);
      if (tab.icon) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`${escape_html(tab.icon)}`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->${escape_html(tab.label)}</button>`);
    }
    $$renderer2.push(`<!--]--></div>`);
    bind_props($$props, { active });
  });
}
export {
  Tabs as T
};
