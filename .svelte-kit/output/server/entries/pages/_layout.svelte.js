import { g as getContext, a as attr_class, s as store_get, b as ensure_array_like, c as attr, e as escape_html, u as unsubscribe_stores, d as stringify, f as derived } from "../../chunks/index.js";
import "clsx";
import "@sveltejs/kit/internal";
import "../../chunks/exports.js";
import "../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../chunks/root.js";
import "../../chunks/state.svelte.js";
import { b as base } from "../../chunks/server.js";
import { w as writable } from "../../chunks/index2.js";
import { t as toast } from "../../chunks/toast.js";
const getStores = () => {
  const stores$1 = getContext("__svelte__");
  return {
    /** @type {typeof page} */
    page: {
      subscribe: stores$1.page.subscribe
    },
    /** @type {typeof navigating} */
    navigating: {
      subscribe: stores$1.navigating.subscribe
    },
    /** @type {typeof updated} */
    updated: stores$1.updated
  };
};
const page = {
  subscribe(fn) {
    const store = getStores().page;
    return store.subscribe(fn);
  }
};
const sidebarOpen = writable(true);
const STORAGE_KEY = "hyemai_theme";
function getInitialTheme() {
  if (typeof localStorage === "undefined") return "dark";
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  if (typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: light)").matches) {
    return "light";
  }
  return "dark";
}
const theme = writable(getInitialTheme());
function Sidebar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    const navItems = [
      {
        key: "chat-main",
        href: `${base}/`,
        label: "← Back to Chat",
        icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      },
      {
        key: "dashboard",
        href: `${base}/dashboard`,
        label: "Dashboard",
        icon: "M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
      },
      {
        key: "chat",
        href: `${base}/chat`,
        label: "Playground",
        icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
      },
      {
        key: "skills",
        href: `${base}/skills`,
        label: "Skills",
        icon: "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
      },
      {
        key: "plugins",
        href: `${base}/plugins`,
        label: "Plugins",
        icon: "M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z"
      },
      {
        key: "tools",
        href: `${base}/tools`,
        label: "Tools",
        icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      },
      {
        key: "graph",
        href: `${base}/graph`,
        label: "Knowledge Graph",
        icon: "M9 3H5a2 2 0 00-2 2v4m6-6h10a2 2 0 012 2v4M9 3v10m0 0h10m-10 0a2 2 0 01-2 2H5a2 2 0 01-2-2m0 0V5a2 2 0 012-2h2 M19 13v4a2 2 0 01-2 2h-4m0 0v-2m0 2h-2 M13 7l4 4m0 0l-4 4m4-4H9"
      },
      {
        key: "workflows",
        href: `${base}/workflows`,
        label: "Workflows",
        icon: "M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z"
      },
      {
        key: "agents",
        href: `${base}/agents`,
        label: "Agent Studio",
        icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
      },
      {
        key: "integrations",
        href: `${base}/integrations`,
        label: "Integrations",
        icon: "M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      },
      {
        key: "mcp",
        href: `${base}/mcp`,
        label: "MCP Inspector",
        icon: "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
      },
      {
        key: "providers",
        href: `${base}/providers`,
        label: "Providers",
        icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
      },
      {
        key: "routing",
        href: `${base}/routing`,
        label: "Routing",
        icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
      },
      {
        key: "costs",
        href: `${base}/costs`,
        label: "Costs",
        icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      },
      {
        key: "audit",
        href: `${base}/audit`,
        label: "Audit Log",
        icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
      },
      {
        key: "performance",
        href: `${base}/performance`,
        label: "Performance",
        icon: "M13 10V3L4 14h7v7l9-11h-7z"
      },
      {
        key: "security",
        href: `${base}/security`,
        label: "Security",
        icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      },
      {
        key: "logs",
        href: `${base}/logs`,
        label: "Logs",
        icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      },
      {
        key: "health",
        href: `${base}/health`,
        label: "Health",
        icon: "M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      },
      {
        key: "trace",
        href: `${base}/trace`,
        label: "Trace",
        icon: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"
      }
    ];
    let { version = "" } = $$props;
    function isActive(href) {
      const path = store_get($$store_subs ??= {}, "$page", page).url.pathname;
      if (href === `${base}/`) return false;
      return path.startsWith(href);
    }
    $$renderer2.push(`<button class="fixed top-3 left-3 z-50 lg:hidden surface-tertiary p-2 rounded-lg"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg></button> <nav${attr_class(`surface-primary border-r border-theme flex flex-col flex-shrink-0 transition-all duration-200 ${store_get($$store_subs ??= {}, "$sidebarOpen", sidebarOpen) ? "w-56" : "w-0 overflow-hidden lg:w-16"}`)}><div class="p-4 border-b border-theme min-w-[14rem]"><h1 class="text-lg font-bold t-primary">HYEM<span class="text-blue-400">.AI</span></h1> `);
    if (store_get($$store_subs ??= {}, "$sidebarOpen", sidebarOpen)) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<p class="text-xs t-muted mt-0.5">Admin Panel</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="flex-1 p-3 space-y-1 min-w-[14rem]"><!--[-->`);
    const each_array = ensure_array_like(navItems);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let item = each_array[$$index];
      $$renderer2.push(`<a${attr("href", item.href)}${attr_class(`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition ${isActive(item.href) ? "bg-blue-600/20 text-blue-400" : "t-secondary hover:surface-hover hover:t-primary"}`)}${attr("aria-current", isActive(item.href) ? "page" : void 0)}><svg class="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"${attr("d", item.icon)}></path></svg> `);
      if (store_get($$store_subs ??= {}, "$sidebarOpen", sidebarOpen)) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span>${escape_html(item.label)}</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></a>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="p-3 border-t border-theme min-w-[14rem] space-y-1"><button class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm t-secondary hover:surface-hover transition w-full"${attr("title", store_get($$store_subs ??= {}, "$theme", theme) === "dark" ? "Switch to light mode" : "Switch to dark mode")}>`);
    if (store_get($$store_subs ??= {}, "$theme", theme) === "dark") {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>`);
      if (store_get($$store_subs ??= {}, "$sidebarOpen", sidebarOpen)) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span>Light Mode</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>`);
      if (store_get($$store_subs ??= {}, "$sidebarOpen", sidebarOpen)) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span>Dark Mode</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></button> <div class="px-3 py-1 text-xs t-muted">v${escape_html(version)}</div></div></nav>`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
function Toast($$renderer) {
  var $$store_subs;
  const colors = {
    ok: "bg-green-900/90 text-green-300 border border-green-700",
    error: "bg-red-900/90 text-red-300 border border-red-700",
    info: "bg-blue-900/90 text-blue-300 border border-blue-700",
    success: "bg-green-900/90 text-green-300 border border-green-700"
  };
  const icons = {
    ok: "✓",
    error: "✕",
    info: "ℹ",
    success: "✓"
  };
  $$renderer.push(`<!--[-->`);
  const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$toast", toast));
  for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
    let t = each_array[$$index];
    $$renderer.push(`<div${attr_class(`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg text-sm font-medium shadow-lg flex items-center gap-2 ${stringify(colors[t.type] || colors.ok)}`)}><span class="font-bold">${escape_html(icons[t.type] || "")}</span> <span>${escape_html(t.message)}</span></div>`);
  }
  $$renderer.push(`<!--]-->`);
  if ($$store_subs) unsubscribe_stores($$store_subs);
}
function _layout($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    var $$store_subs;
    let { children } = $$props;
    let isLogin = derived(() => store_get($$store_subs ??= {}, "$page", page).url.pathname.endsWith("/login"));
    let isRoot = derived(() => store_get($$store_subs ??= {}, "$page", page).url.pathname === base || store_get($$store_subs ??= {}, "$page", page).url.pathname === base + "/");
    let version = "0.1.0";
    Toast($$renderer2);
    $$renderer2.push(`<!----> `);
    if (isLogin()) {
      $$renderer2.push("<!--[0-->");
      children($$renderer2);
      $$renderer2.push(`<!---->`);
    } else if (isRoot()) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="flex h-full overflow-hidden">`);
      children($$renderer2);
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="flex h-full">`);
      Sidebar($$renderer2, { version });
      $$renderer2.push(`<!----> <main class="flex-1 overflow-auto"><div class="p-6 max-w-7xl mx-auto">`);
      children($$renderer2);
      $$renderer2.push(`<!----></div></main></div>`);
    }
    $$renderer2.push(`<!--]-->`);
    if ($$store_subs) unsubscribe_stores($$store_subs);
  });
}
export {
  _layout as default
};
