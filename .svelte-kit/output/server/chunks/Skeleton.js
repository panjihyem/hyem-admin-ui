import { a as attr_class, b as ensure_array_like, j as attr_style, d as stringify } from "./index.js";
function Skeleton($$renderer, $$props) {
  let { lines = 3, variant = "text", class: cls = "" } = $$props;
  if (variant === "text") {
    $$renderer.push("<!--[0-->");
    $$renderer.push(`<div${attr_class(`space-y-2 ${stringify(cls)}`)}><!--[-->`);
    const each_array = ensure_array_like(Array(lines));
    for (let i = 0, $$length = each_array.length; i < $$length; i++) {
      each_array[i];
      $$renderer.push(`<div class="h-4 bg-gray-700/60 rounded animate-pulse"${attr_style(`width: ${stringify(Math.max(40, 90 - i * 12))}%`)}></div>`);
    }
    $$renderer.push(`<!--]--></div>`);
  } else if (variant === "stat") {
    $$renderer.push("<!--[1-->");
    $$renderer.push(`<div${attr_class(`surface-primary border border-theme rounded-xl p-4 ${stringify(cls)}`)}><div class="h-3 bg-gray-700/60 rounded animate-pulse w-20 mb-3"></div> <div class="h-7 bg-gray-700/60 rounded animate-pulse w-16 mb-2"></div> <div class="h-3 bg-gray-700/60 rounded animate-pulse w-24"></div></div>`);
  } else if (variant === "card") {
    $$renderer.push("<!--[2-->");
    $$renderer.push(`<div${attr_class(`surface-primary border border-theme rounded-xl p-5 ${stringify(cls)}`)}><div class="h-5 bg-gray-700/60 rounded animate-pulse w-1/3 mb-4"></div> <!--[-->`);
    const each_array_1 = ensure_array_like(Array(lines));
    for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
      each_array_1[i];
      $$renderer.push(`<div class="h-4 bg-gray-700/60 rounded animate-pulse mb-2"${attr_style(`width: ${stringify(Math.max(40, 85 - i * 10))}%`)}></div>`);
    }
    $$renderer.push(`<!--]--></div>`);
  } else if (variant === "table") {
    $$renderer.push("<!--[3-->");
    $$renderer.push(`<!--[-->`);
    const each_array_2 = ensure_array_like(Array(lines));
    for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
      each_array_2[$$index_2];
      $$renderer.push(`<tr class="animate-pulse border-t border-theme"><td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-3/4"></div></td><td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/2"></div></td><td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/3"></div></td><td class="px-4 py-3"><div class="h-4 bg-gray-700/60 rounded w-1/4"></div></td></tr>`);
    }
    $$renderer.push(`<!--]-->`);
  } else {
    $$renderer.push("<!--[-1-->");
  }
  $$renderer.push(`<!--]-->`);
}
export {
  Skeleton as S
};
