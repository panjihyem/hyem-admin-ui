import { e as escape_html, h as bind_props } from "./index.js";
function Modal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { open = false, title = "", children } = $$props;
    if (open) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="fixed inset-0 bg-black/60 flex items-center justify-center z-50" role="dialog" aria-modal="true"><div class="surface-primary border border-theme rounded-2xl p-6 w-full max-w-lg">`);
      if (title) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<h3 class="text-lg font-bold mb-4">${escape_html(title)}</h3>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]-->`);
    bind_props($$props, { open });
  });
}
export {
  Modal as M
};
