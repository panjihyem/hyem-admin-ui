import { i as head, e as escape_html, c as attr, a as attr_class, b as ensure_array_like, d as stringify, f as derived } from "../../../chunks/index.js";
import { o as onDestroy } from "../../../chunks/index-server.js";
import "../../../chunks/toast.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let logs = [];
    let level = "all";
    let streaming = false;
    let autoScroll = true;
    let search = "";
    let filtered = derived(() => logs.filter((l) => {
      return true;
    }));
    onDestroy(() => {
      stopStream();
    });
    function stopStream() {
      streaming = false;
    }
    function levelColor(lev) {
      switch (lev.toLowerCase()) {
        case "error":
          return "text-red-400";
        case "warning":
          return "text-yellow-400";
        case "info":
          return "text-blue-400";
        case "debug":
          return "t-muted";
        default:
          return "t-secondary";
      }
    }
    function levelBg(lev) {
      switch (lev.toLowerCase()) {
        case "error":
          return "bg-red-900/20";
        case "warning":
          return "bg-yellow-900/10";
        default:
          return "";
      }
    }
    let counts = derived(() => ({
      all: logs.length,
      error: logs.filter((l) => l.level.toLowerCase() === "error").length,
      warning: logs.filter((l) => l.level.toLowerCase() === "warning").length,
      info: logs.filter((l) => l.level.toLowerCase() === "info").length,
      debug: logs.filter((l) => l.level.toLowerCase() === "debug").length
    }));
    head("1lsf4ps", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Logs — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="space-y-4 flex flex-col h-[calc(100vh-8rem)]"><div class="flex items-center justify-between flex-shrink-0"><div><h2 class="text-2xl font-bold">Logs</h2> <p class="text-sm t-muted mt-1">${escape_html(filtered().length)} entries shown</p></div> <div class="flex items-center gap-3"><input type="text"${attr("value", search)} placeholder="Filter..." class="surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm w-40"/> <button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button> <button${attr_class(`text-xs px-3 py-1.5 rounded-lg transition ${streaming ? "bg-green-600 hover:bg-green-700" : "surface-secondary hover:surface-hover"}`)}>${escape_html(streaming ? "Live ●" : "Live ○")}</button> <button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Clear</button></div></div> <div class="flex gap-1 flex-shrink-0"><!--[-->`);
    const each_array = ensure_array_like(["all", "error", "warning", "info", "debug"]);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let lev = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`text-xs px-3 py-1.5 rounded-lg transition ${level === lev ? "surface-tertiary t-primary" : "bg-gray-800/50 t-muted hover:t-secondary"}`)}>${escape_html(lev.charAt(0).toUpperCase() + lev.slice(1))} <span class="ml-1 t-muted">${escape_html(counts()[lev])}</span></button>`);
    }
    $$renderer2.push(`<!--]--></div> <div id="log-container" class="flex-1 overflow-y-auto surface-primary border border-theme rounded-xl"><div class="divide-y divide-gray-800/30"><!--[-->`);
    const each_array_1 = ensure_array_like(filtered());
    for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
      let entry = each_array_1[$$index_1];
      $$renderer2.push(`<div${attr_class(`px-4 py-2 font-mono text-xs hover:bg-gray-800/30 transition ${stringify(levelBg(entry.level))}`)}><span class="t-muted mr-2">${escape_html(entry.time)}</span> <span${attr_class(`inline-block w-16 ${stringify(levelColor(entry.level))} font-bold`)}>${escape_html(entry.level.toUpperCase().padEnd(7))}</span> <span class="t-muted mr-2">[${escape_html(entry.logger)}]</span> <span class="t-secondary">${escape_html(entry.message)}</span></div>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    if (filtered().length === 0 && false) ;
    else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="flex items-center justify-between text-xs t-muted flex-shrink-0"><label class="flex items-center gap-2 cursor-pointer"><input type="checkbox"${attr("checked", autoScroll, true)} class="rounded border-theme surface-secondary"/> Auto-scroll</label> `);
    if (streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="text-green-500">Connected — streaming live</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<span>Disconnected — click Live to stream</span>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  _page as default
};
