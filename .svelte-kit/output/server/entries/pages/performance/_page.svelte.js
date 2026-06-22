import { b as ensure_array_like, e as escape_html, a as attr_class, d as stringify, c as attr, f as derived, i as head } from "../../../chunks/index.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import "chart.js/auto";
import { r as request } from "../../../chunks/client.js";
import { t as toast } from "../../../chunks/toast.js";
async function getLatencyHeatmap(days = 30) {
  return request(`/perf/latency-heatmap?days=${days}`);
}
async function getErrorRateTrend(days = 14) {
  return request(`/perf/error-rate?days=${days}`);
}
async function getProviderSLA(days = 30) {
  return request(`/perf/sla?days=${days}`);
}
async function getModelQuality(days = 30) {
  return request(`/perf/model-quality?days=${days}`);
}
function LatencyHeatmap($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { heatmap } = $$props;
    const HOURS = Array.from({ length: 24 }, (_, i) => i);
    const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    let heatmapMax = derived(() => {
      if (!heatmap) return 1;
      let max = 1;
      for (const dayData of Object.values(heatmap.grid)) {
        for (const cell of Object.values(dayData)) {
          if (cell.avg_ms && cell.avg_ms > max) max = cell.avg_ms;
        }
      }
      return max;
    });
    function heatCell(ms, max) {
      if (ms === null) return "surface-secondary t-muted";
      const pct = ms / max;
      if (pct < 0.25) return "bg-blue-900/60 text-blue-300";
      if (pct < 0.5) return "bg-green-900/60 text-green-300";
      if (pct < 0.75) return "bg-yellow-900/60 text-yellow-300";
      return "bg-red-900/60 text-red-300";
    }
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5 overflow-x-auto"><h3 class="text-lg font-semibold mb-1">Latency Heatmap</h3> <p class="text-xs t-muted mb-4">Avg response time by day-of-week × hour. Darker red = slower.</p> `);
    if (heatmap && Object.keys(heatmap.grid).length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="min-w-max"><div class="flex items-center mb-1 ml-10"><!--[-->`);
      const each_array = ensure_array_like(HOURS);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let h = each_array[$$index];
        $$renderer2.push(`<div class="w-7 text-center text-xs t-muted">${escape_html(h)}</div>`);
      }
      $$renderer2.push(`<!--]--></div> <!--[-->`);
      const each_array_1 = ensure_array_like(DOW);
      for (let $$index_2 = 0, $$length = each_array_1.length; $$index_2 < $$length; $$index_2++) {
        let dayName = each_array_1[$$index_2];
        if (heatmap.grid[dayName]) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<div class="flex items-center gap-0.5 mb-0.5"><div class="w-9 text-xs t-muted shrink-0">${escape_html(dayName)}</div> <!--[-->`);
          const each_array_2 = ensure_array_like(HOURS);
          for (let $$index_1 = 0, $$length2 = each_array_2.length; $$index_1 < $$length2; $$index_1++) {
            let h = each_array_2[$$index_1];
            const cell = heatmap.grid[dayName][h];
            $$renderer2.push(`<div${attr_class(`w-7 h-7 rounded text-center leading-7 text-xs cursor-default transition ${stringify(heatCell(cell?.avg_ms ?? null, heatmapMax()))}`)}${attr("title", cell?.avg_ms != null ? `${cell.avg_ms}ms (${cell.calls} calls)` : "No data")}>${escape_html(cell?.avg_ms != null ? Math.round(cell.avg_ms / 100) : "")}</div>`);
          }
          $$renderer2.push(`<!--]--></div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--> <div class="flex items-center gap-3 mt-3 text-xs t-muted"><span>Fast:</span> <span class="bg-blue-900/60 px-2 py-0.5 rounded text-blue-300">&lt;25%</span> <span class="bg-green-900/60 px-2 py-0.5 rounded text-green-300">25–50%</span> <span class="bg-yellow-900/60 px-2 py-0.5 rounded text-yellow-300">50–75%</span> <span class="bg-red-900/60 px-2 py-0.5 rounded text-red-300">>75%</span> <span>Slow (of max ${escape_html(Math.round(heatmapMax()))}ms)</span></div></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "🕐",
        title: "No latency data",
        description: "Heatmap populates after LLM interactions with timing data."
      });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let days = 30;
    let tab = "heatmap";
    let heatmap = null;
    let errorRate = null;
    let sla = null;
    let quality = null;
    let loading = false;
    const TABS = [
      { key: "heatmap", label: "Latency Heatmap" },
      { key: "errors", label: "Error Rate Trend" },
      { key: "sla", label: "Provider SLA" },
      { key: "quality", label: "Model Quality" },
      { key: "health", label: "Provider Health" }
    ];
    async function loadAll() {
      loading = true;
      try {
        const [h, e, s, q] = await Promise.all([
          getLatencyHeatmap(days),
          getErrorRateTrend(days),
          getProviderSLA(days),
          getModelQuality(days)
        ]);
        heatmap = h;
        errorRate = e;
        sla = s;
        quality = q;
      } catch (e) {
        toast.error(`Failed to load analytics: ${e instanceof Error ? e.message : "Unknown error"}`);
      }
      loading = false;
    }
    head("jj03t9", $$renderer2, ($$renderer3) => {
      $$renderer3.title(($$renderer4) => {
        $$renderer4.push(`<title>Performance — HYEM.AI Admin</title>`);
      });
    });
    $$renderer2.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Performance Analytics</h2> <p class="text-sm t-muted mt-1">Latency, error rates, SLA, and model quality</p></div> <div class="flex items-center gap-3">`);
    $$renderer2.select(
      {
        value: days,
        onchange: loadAll,
        class: "surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: 7 }, ($$renderer4) => {
          $$renderer4.push(`7 days`);
        });
        $$renderer3.option({ value: 14 }, ($$renderer4) => {
          $$renderer4.push(`14 days`);
        });
        $$renderer3.option({ value: 30 }, ($$renderer4) => {
          $$renderer4.push(`30 days`);
        });
        $$renderer3.option({ value: 60 }, ($$renderer4) => {
          $$renderer4.push(`60 days`);
        });
        $$renderer3.option({ value: 90 }, ($$renderer4) => {
          $$renderer4.push(`90 days`);
        });
      }
    );
    $$renderer2.push(`</div></div> <div class="flex gap-1 surface-primary border border-theme rounded-xl p-1"><!--[-->`);
    const each_array = ensure_array_like(TABS);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let t = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition ${tab === t.key ? "bg-blue-600 t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>${escape_html(t.label)}</button>`);
    }
    $$renderer2.push(`<!--]--></div> `);
    if (loading) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="text-center py-12 t-muted text-sm">Loading analytics…</div>`);
    } else {
      $$renderer2.push("<!--[1-->");
      LatencyHeatmap($$renderer2, { heatmap });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
export {
  _page as default
};
