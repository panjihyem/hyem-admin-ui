import { i as head, e as escape_html, a as attr_class, b as ensure_array_like, d as stringify, j as attr_style, f as derived } from "../../../chunks/index.js";
import { o as onDestroy } from "../../../chunks/index-server.js";
import { r as request } from "../../../chunks/client.js";
import { t as toast } from "../../../chunks/toast.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import { C as Chart_1 } from "../../../chunks/Chart.js";
function getHealthHistory(hours = 24) {
  return request(`/health-history?hours=${hours}`);
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let stats = [];
    let historyHours = 24;
    let historyData = { hours: [], providers: {} };
    let summary = derived(() => ({
      total: stats.length,
      healthy: stats.filter((s) => s.success_rate >= 90 && !s.circuit_open).length,
      degraded: stats.filter((s) => s.success_rate >= 50 && s.success_rate < 90 && !s.circuit_open).length,
      down: stats.filter((s) => s.success_rate < 50 || s.circuit_open).length,
      totalCalls: stats.reduce((a, s) => a + s.total_calls, 0),
      avgLatency: stats.length ? Math.round(stats.reduce((a, s) => a + s.avg_latency_ms, 0) / stats.length) : 0
    }));
    async function loadHistory() {
      try {
        historyData = await getHealthHistory(historyHours);
      } catch (e) {
        toast.error(`Failed to load health history: ${e instanceof Error ? e.message : "Unknown error"}`);
      }
    }
    const trendLineColors = [
      "rgba(59,130,246,1)",
      "rgba(34,197,94,1)",
      "rgba(168,85,247,1)",
      "rgba(234,179,8,1)",
      "rgba(236,72,153,1)",
      "rgba(6,182,212,1)"
    ];
    let trendChartData = derived(() => ({
      labels: historyData.hours,
      datasets: Object.entries(historyData.providers).map(([name, values], i) => ({
        label: name,
        data: values,
        borderColor: trendLineColors[i % trendLineColors.length],
        backgroundColor: "transparent",
        tension: 0.3,
        pointRadius: 2,
        spanGaps: true
      }))
    }));
    let trendChartOptions = {};
    onDestroy(() => {
    });
    function rateColor(rate) {
      if (rate >= 95) return "text-green-400";
      if (rate >= 80) return "text-yellow-400";
      if (rate >= 50) return "text-orange-400";
      return "text-red-400";
    }
    function barColor(rate) {
      if (rate >= 95) return "bg-green-400";
      if (rate >= 80) return "bg-yellow-400";
      if (rate >= 50) return "bg-orange-400";
      return "bg-red-400";
    }
    head("3hm2cj", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Health — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Provider Health</h2> <p class="text-sm t-muted mt-1">${escape_html(summary().healthy)} healthy, ${escape_html(summary().degraded)} degraded, ${escape_html(summary().down)} down</p></div> <div class="flex items-center gap-3"><button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button> <button${attr_class(`text-xs px-3 py-1.5 rounded-lg transition ${"surface-secondary hover:surface-hover"}`)}>${escape_html("Auto ○")}</button></div></div> <div class="grid grid-cols-2 md:grid-cols-4 gap-4"><div class="surface-primary border border-theme rounded-xl p-4"><p class="text-xs t-muted">Total Providers</p> <p class="text-2xl font-bold mt-1">${escape_html(summary().total)}</p></div> <div class="surface-primary border border-theme rounded-xl p-4"><p class="text-xs t-muted">Healthy</p> <p class="text-2xl font-bold mt-1 text-green-400">${escape_html(summary().healthy)}</p></div> <div class="surface-primary border border-theme rounded-xl p-4"><p class="text-xs t-muted">Total Calls</p> <p class="text-2xl font-bold mt-1">${escape_html(summary().totalCalls.toLocaleString())}</p></div> <div class="surface-primary border border-theme rounded-xl p-4"><p class="text-xs t-muted">Avg Latency</p> <p class="text-2xl font-bold mt-1">${escape_html(summary().avgLatency)}ms</p></div></div> <div class="space-y-3"><!--[-->`);
    const each_array = ensure_array_like(stats);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let s = each_array[$$index];
      $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5 fade-in"><div class="flex items-center justify-between mb-3"><div class="flex items-center gap-3"><span${attr_class(`w-2.5 h-2.5 rounded-full ${s.circuit_open ? "bg-red-400" : s.success_rate >= 90 ? "bg-green-400 pulse-dot" : s.success_rate >= 50 ? "bg-yellow-400" : "bg-red-400"}`)}></span> <div><span class="font-semibold">${escape_html(s.name)}</span> `);
      if (s.circuit_open) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<span class="text-xs text-red-400 ml-2">CIRCUIT OPEN</span>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div></div> <span${attr_class(`text-sm font-mono ${stringify(rateColor(s.success_rate))}`)}>${escape_html(s.success_rate.toFixed(1))}%</span></div> <div class="w-full surface-secondary rounded-full h-2 mb-3"><div${attr_class(`h-2 rounded-full transition-all duration-500 ${stringify(barColor(s.success_rate))}`)}${attr_style(`width: ${stringify(Math.min(100, s.success_rate))}%`)}></div></div> <div class="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm"><div><span class="t-muted">Calls</span> <span class="ml-2 font-mono">${escape_html(s.total_calls.toLocaleString())}</span></div> <div><span class="t-muted">OK</span> <span class="ml-2 font-mono text-green-400">${escape_html(s.successes.toLocaleString())}</span></div> <div><span class="t-muted">Fail</span> <span class="ml-2 font-mono text-red-400">${escape_html(s.failures.toLocaleString())}</span></div> <div><span class="t-muted">Latency</span> <span class="ml-2 font-mono">${escape_html(s.avg_latency_ms.toFixed(0))}ms</span></div> <div><span class="t-muted">Streak</span> <span${attr_class(`ml-2 font-mono ${s.consecutive_failures > 0 ? "text-red-400" : "t-secondary"}`)}>${escape_html(s.consecutive_failures)} fail</span></div></div> `);
      if (s.last_error) {
        $$renderer2.push("<!--[0-->");
        $$renderer2.push(`<div class="mt-2 text-xs text-red-400/70 truncate">Last error: ${escape_html(s.last_error)}</div>`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    if (stats.length === 0 && false) ;
    else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><h3 class="text-lg font-semibold">Success Rate Trend</h3> <div class="flex items-center gap-2">`);
    $$renderer2.select(
      {
        value: historyHours,
        onchange: loadHistory,
        class: "surface-secondary border border-theme rounded-lg px-2 py-1 text-xs"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: 6 }, ($$renderer4) => {
          $$renderer4.push(`6h`);
        });
        $$renderer3.option({ value: 24 }, ($$renderer4) => {
          $$renderer4.push(`24h`);
        });
        $$renderer3.option({ value: 48 }, ($$renderer4) => {
          $$renderer4.push(`48h`);
        });
        $$renderer3.option({ value: 168 }, ($$renderer4) => {
          $$renderer4.push(`7d`);
        });
      }
    );
    $$renderer2.push(` <button class="text-xs surface-secondary hover:surface-hover px-3 py-1.5 rounded-lg transition">Refresh</button></div></div> `);
    if (historyData.hours.length && Object.keys(historyData.providers).length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="relative h-56">`);
      Chart_1($$renderer2, {
        type: "line",
        data: trendChartData(),
        options: trendChartOptions,
        class: "w-full h-full"
      });
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "📈",
        title: "No trend data",
        description: "Data accumulates as providers are used."
      });
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  _page as default
};
