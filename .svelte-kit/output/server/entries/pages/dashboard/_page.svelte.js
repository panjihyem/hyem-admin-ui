import { b as ensure_array_like, a as attr_class, e as escape_html, d as stringify, j as attr_style, c as attr, i as head } from "../../../chunks/index.js";
import { o as onDestroy } from "../../../chunks/index-server.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
import "clsx";
import "../../../chunks/toast.js";
function ProviderHealthGrid($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">Provider Health</h3> `);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"><!--[-->`);
      const each_array = ensure_array_like(Array(4));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        $$renderer2.push(`<div class="bg-gray-800/50 rounded-lg px-3 py-2.5 animate-pulse h-10"></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function BudgetPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { budget } = $$props;
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Monthly Budget</h3> <a href="/admin/costs" class="text-xs text-blue-400 hover:text-blue-300 transition">Details →</a></div> `);
    if (budget.loaded) {
      $$renderer2.push("<!--[0-->");
      const pctNum = parseFloat(budget.pct);
      const isWarning = pctNum >= 60;
      const isCritical = pctNum >= 80;
      const isEmergency = pctNum >= 95;
      $$renderer2.push(`<div class="space-y-2"><div class="flex justify-between text-sm"><span${attr_class(isEmergency ? "text-red-400" : isCritical ? "text-orange-400" : isWarning ? "text-yellow-400" : "t-secondary")}>${escape_html(budget.status)}</span> <span>$${escape_html(budget.total)} / $${escape_html(budget.limit)}</span></div> <div class="relative w-full"><div class="w-full surface-secondary rounded-full h-3"><div${attr_class(`h-3 rounded-full transition-all duration-700 ${stringify(budget.barColor)} ${isWarning ? "animate-pulse" : ""}`)}${attr_style(`width: ${stringify(Math.min(pctNum, 100))}%`)}></div></div> <!--[-->`);
      const each_array = ensure_array_like([
        { pct: 60, label: "60%" },
        { pct: 80, label: "80%" },
        { pct: 95, label: "95%" }
      ]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let tick = each_array[$$index];
        $$renderer2.push(`<div class="absolute top-0 h-3 w-px bg-gray-600"${attr_style(`left: ${stringify(tick.pct)}%`)}></div> <span class="absolute text-xs t-muted -translate-x-1/2"${attr_style(`left: ${stringify(tick.pct)}%; top: 14px`)}>${escape_html(tick.label)}</span>`);
      }
      $$renderer2.push(`<!--]--></div> <div class="flex justify-between text-xs t-muted mt-4"><span>${escape_html(budget.pct)}% used</span> <a href="/admin/costs" class="text-blue-400 hover:text-blue-300">Set budget →</a></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      Skeleton($$renderer2, { variant: "text", lines: 2 });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function SmartRouterPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Smart Router</h3> <a href="/admin/routing" class="text-xs text-blue-400 hover:text-blue-300 transition">Configure →</a></div> `);
    {
      $$renderer2.push("<!--[0-->");
      Skeleton($$renderer2, { variant: "text", lines: 3 });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function ModelUsagePanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { models } = $$props;
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Model Usage (7d)</h3> <a href="/admin/audit" class="text-xs text-blue-400 hover:text-blue-300 transition">Audit →</a></div> <div class="space-y-1 max-h-56 overflow-y-auto">`);
    {
      $$renderer2.push("<!--[0-->");
      Skeleton($$renderer2, { variant: "text", lines: 5 });
    }
    $$renderer2.push(`<!--]--> <!--[-->`);
    const each_array = ensure_array_like(models);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let m = each_array[$$index];
      $$renderer2.push(`<div class="flex items-center justify-between py-1.5 px-2 rounded hover:bg-gray-800/30"><span class="font-mono text-sm t-secondary truncate max-w-[180px]">${escape_html(m.model || "unknown")}</span> <div class="flex items-center gap-3 text-xs t-muted"><span>${escape_html(m.count)} calls</span> <span>$${escape_html((m.total_cost || 0).toFixed(4))}</span> <span>${escape_html((m.avg_latency_ms || 0).toFixed(0))}ms</span></div></div>`);
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
function LiveMonitorPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    onDestroy(() => {
    });
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Live Cost Monitor</h3> `);
    {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<button class="text-xs bg-green-900/40 hover:bg-green-900/60 text-green-400 px-3 py-1.5 rounded-lg transition">Start</button>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="text-sm t-muted text-center py-4">Click Start to begin live monitoring</div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function QuickTestPanel($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { providers } = $$props;
    let testProvider = "";
    let testModel = "";
    let testPromptVal = "Say hello in 5 words";
    let testLoading = false;
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">Quick Test</h3> <form class="space-y-3"><div class="flex gap-3">`);
    $$renderer2.select(
      {
        value: testProvider,
        class: "surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-shrink-0"
      },
      ($$renderer3) => {
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(providers.filter((p) => p.available));
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let p = each_array[$$index];
          $$renderer3.option({ value: p.name }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(p.name)}`);
          });
        }
        $$renderer3.push(`<!--]-->`);
      }
    );
    $$renderer2.push(` <input type="text"${attr("value", testModel)} placeholder="Model (optional)" class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-1"/></div> <div class="flex gap-3"><input type="text"${attr("value", testPromptVal)} class="surface-secondary border border-theme rounded-lg px-3 py-2 text-sm flex-1"/> <button type="submit"${attr("disabled", testLoading, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition flex-shrink-0">${escape_html("Test")}</button></div></form> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let providers = [];
    let budget = {
      loaded: false,
      pct: "0",
      total: "0",
      limit: "50",
      status: "OK",
      color: "",
      barColor: ""
    };
    let models = [];
    let autoRefresh = false;
    let lastRefresh = "just now";
    onDestroy(() => {
    });
    head("x1i5gj", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Dashboard — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><h2 class="text-2xl font-bold">Dashboard</h2> <div class="flex items-center gap-3"><span class="text-xs t-muted">Refreshed ${escape_html(lastRefresh)}</span> <label class="flex items-center gap-1.5 text-xs t-muted cursor-pointer"><input type="checkbox"${attr("checked", autoRefresh, true)} class="rounded surface-secondary border-theme text-blue-500"/> Auto (30s)</label> <button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button></div></div> <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">`);
    {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(Array(6));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        each_array[$$index];
        Skeleton($$renderer2, { variant: "stat" });
      }
      $$renderer2.push(`<!--]-->`);
    }
    $$renderer2.push(`<!--]--></div> `);
    ProviderHealthGrid($$renderer2);
    $$renderer2.push(`<!----> <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">`);
    BudgetPanel($$renderer2, { budget });
    $$renderer2.push(`<!----> `);
    SmartRouterPanel($$renderer2);
    $$renderer2.push(`<!----></div> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">`);
    ModelUsagePanel($$renderer2, { models });
    $$renderer2.push(`<!----> `);
    LiveMonitorPanel($$renderer2);
    $$renderer2.push(`<!----> `);
    QuickTestPanel($$renderer2, { providers });
    $$renderer2.push(`<!----></div></div>`);
  });
}
export {
  _page as default
};
