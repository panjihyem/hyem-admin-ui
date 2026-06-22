import { e as escape_html, i as head, b as ensure_array_like, a as attr_class, c as attr, f as derived } from "../../../chunks/index.js";
import "../../../chunks/toast.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import { T as Tabs } from "../../../chunks/Tabs.js";
import "clsx";
function SessionTimeline($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { session } = $$props;
    function formatTime(ts) {
      try {
        return new Date(ts).toLocaleString("en-GB", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
      } catch {
        return ts;
      }
    }
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl overflow-hidden"><button class="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-800/20 transition text-left"><div class="flex-1 min-w-0"><div class="flex items-center gap-2"><span class="font-medium t-primary truncate">${escape_html(session.title)}</span> `);
    if (session.model) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="text-xs surface-secondary px-2 py-0.5 rounded t-muted font-mono">${escape_html(session.model)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="flex items-center gap-3 mt-1 text-xs t-muted"><span>${escape_html(session.message_count)} messages</span> <span>${escape_html(session.total_tokens.toLocaleString())} tok</span> <span>$${escape_html(session.total_cost_usd.toFixed(4))}</span> <span>${escape_html(formatTime(session.updated_at))}</span></div></div> <span class="t-muted text-xs ml-2">${escape_html("▶")}</span></button> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function RetentionSettings($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="text-sm t-muted animate-pulse text-center py-8">Loading retention config...</div>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const tabs = [
      { key: "flat", label: "Flat Log" },
      { key: "session", label: "By Session" },
      { key: "retention", label: "Retention" }
    ];
    let activeTab = "flat";
    let rows = [];
    let expandedRow = null;
    let q = "";
    let intent = "";
    let model = "";
    let provider = "";
    let userId = "";
    let sessionId = "";
    let days = 7;
    let sortCol = "timestamp";
    let sessions = [];
    function formatTime(ts) {
      try {
        const d = new Date(ts);
        return d.toLocaleString("en-GB", {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
      } catch {
        return ts;
      }
    }
    let sortedRows = derived(() => [...rows].sort((a, b) => {
      const va = a[sortCol] ?? 0;
      const vb = b[sortCol] ?? 0;
      return va < vb ? 1 : -1;
    }));
    let totalCost = derived(() => rows.reduce((a, r) => a + (r.cost_usd || 0), 0));
    let successRate = derived(() => rows.length ? rows.filter((r) => r.success).length / rows.length * 100 : 0);
    function sortIcon(col) {
      if (sortCol !== col) return "⇅";
      return "↓";
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("1qyu7y8", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Audit — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-start justify-between"><div><h2 class="text-2xl font-bold">Audit Log</h2> <p class="text-sm t-muted mt-1">${escape_html(rows.length)} interactions${escape_html("")} — $${escape_html(totalCost().toFixed(4))} total — ${escape_html(successRate().toFixed(0))}% success</p></div> `);
      if (activeTab === "flat") {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<button class="flex items-center gap-2 surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">Export CSV</button>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div> `);
      Tabs($$renderer3, {
        tabs,
        get active() {
          return activeTab;
        },
        set active($$value) {
          activeTab = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> `);
      if (activeTab === "flat") {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="flex gap-2 flex-wrap"><!--[-->`);
        const each_array = ensure_array_like([
          { label: "Today", d: 1 },
          { label: "7d", d: 7 },
          { label: "30d", d: 30 },
          { label: "90d", d: 90 }
        ]);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let r = each_array[$$index];
          $$renderer3.push(`<button${attr_class(`px-3 py-1.5 rounded-lg text-xs font-medium transition ${days === r.d ? "bg-blue-600 t-primary" : "surface-secondary hover:surface-hover t-secondary"}`)}>${escape_html(r.label)}</button>`);
        }
        $$renderer3.push(`<!--]--></div> <div class="surface-primary border border-theme rounded-xl p-4"><form class="flex flex-wrap items-end gap-3"><div class="flex-1 min-w-[200px]"><label class="text-xs t-muted block mb-1">Search</label> <input type="text"${attr("value", q)} placeholder="Query text..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="w-32"><label class="text-xs t-muted block mb-1">Intent</label> <input type="text"${attr("value", intent)} placeholder="e.g. chat" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="w-32"><label class="text-xs t-muted block mb-1">Provider</label> <input type="text"${attr("value", provider)} placeholder="e.g. gemini" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="w-32"><label class="text-xs t-muted block mb-1">Model</label> <input type="text"${attr("value", model)} placeholder="e.g. flash" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="w-28"><label class="text-xs t-muted block mb-1">User ID</label> <input type="text"${attr("value", userId)} placeholder="Filter..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="w-28"><label class="text-xs t-muted block mb-1">Session</label> <input type="text"${attr("value", sessionId)} placeholder="Filter..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="flex gap-2"><button type="submit" class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">Search</button> <button type="button" class="surface-secondary hover:surface-hover px-3 py-2 rounded-lg text-sm transition">Reset</button></div></form></div> <div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="overflow-x-auto"><table class="w-full text-sm"><thead><tr class="bg-gray-800/50 t-muted text-xs uppercase"><th class="px-4 py-3 text-left cursor-pointer hover:t-secondary select-none">Time ${escape_html(sortIcon("timestamp"))}</th><th class="px-4 py-3 text-left">Query</th><th class="px-4 py-3 text-left">Intent</th><th class="px-4 py-3 text-left">Provider</th><th class="px-4 py-3 text-left">Model</th><th class="px-4 py-3 text-left">Channel</th><th class="px-4 py-3 text-right cursor-pointer hover:t-secondary select-none">Cost ${escape_html(sortIcon("cost_usd"))}</th><th class="px-4 py-3 text-right cursor-pointer hover:t-secondary select-none">Latency ${escape_html(sortIcon("duration_ms"))}</th><th class="px-4 py-3 text-center cursor-pointer hover:t-secondary select-none">${escape_html(sortIcon("success"))}</th></tr></thead><tbody class="divide-y divide-gray-800/50"><!--[-->`);
        const each_array_1 = ensure_array_like(sortedRows());
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let row = each_array_1[$$index_1];
          $$renderer3.push(`<tr${attr_class(`hover:bg-gray-800/20 transition cursor-pointer ${expandedRow === row.id ? "bg-gray-800/30" : ""}`)}><td class="px-4 py-2.5 text-xs t-muted whitespace-nowrap">${escape_html(formatTime(row.timestamp))}</td><td class="px-4 py-2.5 max-w-[250px] truncate">${escape_html(row.query)}</td><td class="px-4 py-2.5">`);
          if (row.intent) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<span class="text-xs surface-secondary px-2 py-0.5 rounded t-secondary">${escape_html(row.intent)}</span>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></td><td class="px-4 py-2.5 text-xs font-mono t-secondary">${escape_html(row.provider)}</td><td class="px-4 py-2.5 text-xs font-mono t-muted">${escape_html(row.model)}</td><td class="px-4 py-2.5 text-xs t-muted">${escape_html(row.channel || "—")}</td><td class="px-4 py-2.5 text-right font-mono text-xs">$${escape_html(row.cost_usd?.toFixed(6) ?? "—")}</td><td class="px-4 py-2.5 text-right text-xs t-muted">${escape_html(row.duration_ms ? `${row.duration_ms}ms` : "—")}</td><td class="px-4 py-2.5 text-center"><span${attr_class(`w-2 h-2 inline-block rounded-full ${row.success ? "bg-green-400" : "bg-red-400"}`)}></span></td></tr> `);
          if (expandedRow === row.id) {
            $$renderer3.push("<!--[0-->");
            $$renderer3.push(`<tr class="bg-gray-800/40"><td colspan="9" class="px-6 py-4"><div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs"><div><span class="t-muted block mb-1">Full Query</span> <span class="t-primary break-all">${escape_html(row.query)}</span></div> <div><span class="t-muted block mb-1">Timestamp</span> <span class="font-mono t-secondary">${escape_html(row.timestamp)}</span></div> <div><span class="t-muted block mb-1">Provider / Model</span> <span class="font-mono t-secondary">${escape_html(row.provider)} / ${escape_html(row.model)}</span></div> <div><span class="t-muted block mb-1">Cost / Latency</span> <span class="font-mono t-secondary">$${escape_html(row.cost_usd?.toFixed(6) ?? "—")} / ${escape_html(row.duration_ms ?? "—")}ms</span></div> `);
            if (row.user_id) {
              $$renderer3.push("<!--[0-->");
              $$renderer3.push(`<div><span class="t-muted block mb-1">User ID</span> <span class="font-mono t-secondary">${escape_html(row.user_id)}</span></div>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> `);
            if (row.session_id) {
              $$renderer3.push("<!--[0-->");
              $$renderer3.push(`<div><span class="t-muted block mb-1">Session</span> <button class="font-mono text-blue-400 hover:text-blue-300 underline">${escape_html(row.session_id.slice(0, 8))}...</button></div>`);
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--></div></td></tr>`);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]--></tbody></table></div> `);
        {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></div>`);
      } else if (activeTab === "session") {
        $$renderer3.push("<!--[1-->");
        if (sessions.length === 0) {
          $$renderer3.push("<!--[1-->");
          EmptyState($$renderer3, {
            icon: "💬",
            title: "No sessions yet",
            description: "Chat sessions will appear here once users start conversations."
          });
        } else {
          $$renderer3.push("<!--[-1-->");
          $$renderer3.push(`<div class="space-y-3"><!--[-->`);
          const each_array_3 = ensure_array_like(sessions);
          for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
            let session = each_array_3[$$index_3];
            SessionTimeline($$renderer3, { session });
          }
          $$renderer3.push(`<!--]--></div> `);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]-->`);
        }
        $$renderer3.push(`<!--]-->`);
      } else if (activeTab === "retention") {
        $$renderer3.push("<!--[2-->");
        RetentionSettings($$renderer3);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--></div>`);
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
  });
}
export {
  _page as default
};
