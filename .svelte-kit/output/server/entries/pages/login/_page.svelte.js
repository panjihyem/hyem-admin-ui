import { c as attr, e as escape_html } from "../../../chunks/index.js";
import "@sveltejs/kit/internal";
import "../../../chunks/exports.js";
import "../../../chunks/utils2.js";
import "@sveltejs/kit/internal/server";
import "../../../chunks/root.js";
import "../../../chunks/state.svelte.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let token = "";
    $$renderer2.push(`<div class="h-full flex items-center justify-center surface-base"><div class="w-full max-w-sm"><div class="text-center mb-8"><h1 class="text-3xl font-bold t-primary">HYEM<span class="text-blue-400">.AI</span></h1> <p class="text-sm t-muted mt-2">Admin Panel</p></div> <form class="surface-primary border border-theme rounded-2xl p-6 space-y-4"><div><label for="token" class="text-sm t-secondary block mb-1">Admin Token</label> <input id="token" type="password"${attr("value", token)} placeholder="Enter admin token..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500" autofocus=""/></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <button type="submit"${attr("disabled", !token.trim(), true)} class="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 rounded-lg text-sm font-medium transition">${escape_html("Login")}</button> <p class="text-xs t-muted text-center">Token is printed to stderr on server startup, or set via HYEMAI_ADMIN_TOKEN env var.</p></form></div></div>`);
  });
}
export {
  _page as default
};
