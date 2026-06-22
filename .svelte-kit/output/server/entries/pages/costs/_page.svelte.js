import { e as escape_html, a as attr_class, j as attr_style, f as derived, d as stringify, h as bind_props, c as attr, b as ensure_array_like, i as head } from "../../../chunks/index.js";
import { o as onDestroy } from "../../../chunks/index-server.js";
import { t as toast } from "../../../chunks/toast.js";
import { M as Modal } from "../../../chunks/Modal.js";
import { S as StatCard } from "../../../chunks/StatCard.js";
import { C as Chart_1 } from "../../../chunks/Chart.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import "clsx";
import "chart.js/auto";
import { r as request, p as postForm } from "../../../chunks/client.js";
function getDailyCosts(days) {
  return request(`/costs/daily?days=${days}`);
}
function getProviderCosts(days) {
  return request(`/costs/providers?days=${days}`);
}
function getModelCosts(days) {
  return request(`/costs/models?days=${days}`);
}
function getIntentCosts(days) {
  return request(`/costs/intents?days=${days}`);
}
function getBudget() {
  return request("/costs/budget");
}
function updateBudget(monthly_budget, warn_at, critical_at, emergency_at) {
  return postForm("/budget", {
    monthly_budget: String(monthly_budget),
    warn_at: String(warn_at),
    critical_at: String(critical_at),
    emergency_at: String(emergency_at)
  });
}
function BudgetBar($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { monthlyTotal, budgetLimit, percent, status } = $$props;
    function budgetColor(pct) {
      if (pct >= 95) return "bg-red-500";
      if (pct >= 80) return "bg-orange-500";
      if (pct >= 60) return "bg-yellow-500";
      return "bg-green-500";
    }
    let statusColor = derived(() => status === "ok" ? "text-green-500" : status === "warning" ? "text-yellow-500" : "text-red-500");
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-2"><span class="text-sm font-medium">Monthly Budget</span> <span class="text-sm font-mono">$${escape_html(monthlyTotal.toFixed(2))} / $${escape_html(budgetLimit.toFixed(2))}</span></div> <div class="w-full surface-secondary rounded-full h-3"><div${attr_class(`h-3 rounded-full transition-all duration-500 ${stringify(budgetColor(percent))}`)}${attr_style(`width: ${stringify(Math.min(100, percent))}%`)}></div></div> <div class="flex justify-between mt-1"><span class="text-xs t-muted">${escape_html(percent.toFixed(1))}% used</span> <span${attr_class(`text-xs ${statusColor()}`)}>${escape_html(status)}</span></div></div>`);
  });
}
function BudgetModal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      open = false,
      budgetForm = { monthly: 50, warn: 60, critical: 80, emergency: 95 },
      loading,
      onSave
    } = $$props;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Modal($$renderer3, {
        title: "Set Monthly Budget",
        get open() {
          return open;
        },
        set open($$value) {
          open = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<form class="space-y-4"><div><label class="text-sm t-secondary block mb-1">Monthly Budget ($)</label> <input type="number"${attr("value", budgetForm.monthly)} required="" min="0" max="10000" step="0.01" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div class="grid grid-cols-3 gap-3"><div><label class="text-xs t-muted block mb-1">Warn %</label> <input type="number"${attr("value", budgetForm.warn)} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div><label class="text-xs t-muted block mb-1">Critical %</label> <input type="number"${attr("value", budgetForm.critical)} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div><label class="text-xs t-muted block mb-1">Emergency %</label> <input type="number"${attr("value", budgetForm.emergency)} min="10" max="99" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div></div> <div class="flex gap-3 pt-2"><button type="submit"${attr("disabled", loading, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">${escape_html(loading ? "Saving..." : "Save Budget")}</button> <button type="button" class="surface-secondary hover:surface-tertiary px-4 py-2 rounded-lg text-sm transition">Cancel</button></div></form>`);
        },
        $$slots: { default: true }
      });
    }
    do {
      $$settled = true;
      $$inner_renderer = $$renderer2.copy();
      $$render_inner($$inner_renderer);
    } while (!$$settled);
    $$renderer2.subsume($$inner_renderer);
    bind_props($$props, { open, budgetForm });
  });
}
function CostSummaryCards($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { today, month } = $$props;
    $$renderer2.push(`<div class="grid grid-cols-2 md:grid-cols-4 gap-4">`);
    StatCard($$renderer2, {
      label: "Today",
      value: "$" + today.total_cost.toFixed(4),
      subtitle: `${stringify(today.interactions)} calls`
    });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, {
      label: "This Month",
      value: "$" + month.total_cost.toFixed(4),
      subtitle: `${stringify(month.interactions)} calls`
    });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, {
      label: "Avg per Call",
      value: "$" + month.avg_cost.toFixed(6)
    });
    $$renderer2.push(`<!----> `);
    StatCard($$renderer2, {
      label: "Projected Monthly",
      value: "$" + month.projected_monthly.toFixed(2)
    });
    $$renderer2.push(`<!----></div>`);
  });
}
function DailySpendChart($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { dailyCosts } = $$props;
    let chartData = derived(() => ({
      labels: dailyCosts.map((d) => d.date),
      datasets: [
        {
          label: "Daily Spend ($)",
          data: dailyCosts.map((d) => d.cost),
          borderColor: "rgba(59,130,246,1)",
          backgroundColor: "rgba(59,130,246,0.15)",
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    }));
    const chartOptions = {};
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">Daily Spend</h3> `);
    if (dailyCosts.length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="relative h-48">`);
      Chart_1($$renderer2, {
        type: "line",
        data: chartData(),
        options: chartOptions,
        class: "w-full h-full"
      });
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "💸",
        title: "No cost data yet",
        description: "Costs appear after the first API call."
      });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function ProviderIntentBreakdown($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { providerCosts, intentCosts } = $$props;
    const providerColors = [
      "bg-blue-500",
      "bg-green-500",
      "bg-purple-500",
      "bg-yellow-500",
      "bg-pink-500",
      "bg-cyan-500",
      "bg-orange-500",
      "bg-red-500"
    ];
    const chartColors = [
      "rgba(59,130,246,0.8)",
      "rgba(34,197,94,0.8)",
      "rgba(168,85,247,0.8)",
      "rgba(234,179,8,0.8)",
      "rgba(236,72,153,0.8)",
      "rgba(6,182,212,0.8)",
      "rgba(249,115,22,0.8)",
      "rgba(239,68,68,0.8)"
    ];
    let doughnutChartData = derived(() => ({
      labels: providerCosts.map((p) => p.provider),
      datasets: [
        {
          data: providerCosts.map((p) => p.cost),
          backgroundColor: chartColors,
          borderWidth: 1,
          borderColor: "rgba(0,0,0,0.3)"
        }
      ]
    }));
    const doughnutChartOptions = {};
    let intentTotal = derived(() => Object.values(intentCosts).reduce((a, b) => a + b, 0));
    $$renderer2.push(`<div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">By Provider</h3> `);
    if (providerCosts.length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="relative h-48">`);
      Chart_1($$renderer2, {
        type: "doughnut",
        data: doughnutChartData(),
        options: doughnutChartOptions,
        class: "w-full h-full"
      });
      $$renderer2.push(`<!----></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "💸",
        title: "No cost data yet",
        description: "Costs appear after the first API call."
      });
    }
    $$renderer2.push(`<!--]--></div> <div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">By Intent</h3> `);
    if (Object.keys(intentCosts).length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-3"><!--[-->`);
      const each_array = ensure_array_like(Object.entries(intentCosts).sort((a, b) => b[1] - a[1]));
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let [intent, cost] = each_array[i];
        $$renderer2.push(`<div><div class="flex items-center justify-between text-sm mb-1"><span class="font-medium">${escape_html(intent)}</span> <span class="font-mono t-secondary">$${escape_html(cost.toFixed(4))}</span></div> <div class="w-full surface-secondary rounded-full h-2"><div${attr_class(`h-2 rounded-full ${stringify(providerColors[(i + 3) % providerColors.length])}`)}${attr_style(`width: ${stringify(intentTotal() > 0 ? cost / intentTotal() * 100 : 0)}%`)}></div></div></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "🏷️",
        title: "No intent breakdown",
        description: "Intent data populates after LLM interactions."
      });
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
function ModelUsageTable($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let { modelCosts } = $$props;
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="px-5 py-3 bg-gray-800/50 border-b border-theme"><h3 class="font-semibold">Model Usage</h3></div> `);
    if (modelCosts.length) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="divide-y divide-gray-800/50"><!--[-->`);
      const each_array = ensure_array_like(modelCosts.sort((a, b) => b.total_cost - a.total_cost));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let m = each_array[$$index];
        $$renderer2.push(`<div class="px-5 py-3 flex items-center justify-between hover:bg-gray-800/20 transition"><div><span class="text-sm font-mono">${escape_html(m.model)}</span> <span class="text-xs t-muted ml-2">${escape_html(m.count)} calls</span></div> <div class="flex items-center gap-6 text-sm"><span class="font-mono t-secondary">$${escape_html(m.total_cost.toFixed(4))}</span> <span class="text-xs t-muted">${escape_html(m.avg_latency_ms.toFixed(0))}ms avg</span></div></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "🔧",
        title: "No model usage data",
        description: "Model costs appear after first LLM call."
      });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function LiveCostMonitor($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-3"><h3 class="text-lg font-semibold">💸 Live Monitor</h3> <div class="flex items-center gap-2"><button class="text-xs t-muted hover:t-secondary transition">↻ Refresh</button> <button${attr_class(`text-xs px-2 py-1 rounded ${"surface-secondary t-secondary"} transition`)}>${escape_html("Auto: OFF")}</button></div></div> `);
    {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<p class="text-sm t-muted">Loading live data...</p>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function SpendForecast($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><div class="flex items-center justify-between mb-4"><div><h3 class="text-lg font-semibold">Spend Forecast</h3> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div> `);
    {
      $$renderer2.push("<!--[-1-->");
      EmptyState($$renderer2, {
        icon: "📈",
        title: "No forecast data",
        description: "Forecast requires at least 2 days of cost history."
      });
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function WhatIfCalculator($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let form = { fromModel: "", toModel: "", trafficPct: 100, days: 30 };
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">What-If Calculator</h3> <p class="text-xs t-muted mb-4">Simulate the cost impact of routing traffic from one model to another.</p> <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4"><div><label class="text-xs t-secondary block mb-1">From model</label> <input type="text"${attr("value", form.fromModel)} placeholder="e.g. gpt-4o" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono"/></div> <div><label class="text-xs t-secondary block mb-1">To model</label> <input type="text"${attr("value", form.toModel)} placeholder="e.g. gemini-2.5-flash" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono"/></div> <div><label class="text-xs t-secondary block mb-1">Traffic shift %</label> <input type="number"${attr("value", form.trafficPct)} min="0" max="100" step="10" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"/></div> <div><label class="text-xs t-secondary block mb-1">Lookback days</label> `);
    $$renderer2.select(
      {
        value: form.days,
        class: "w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
      },
      ($$renderer3) => {
        $$renderer3.option({ value: 7 }, ($$renderer4) => {
          $$renderer4.push(`7d`);
        });
        $$renderer3.option({ value: 14 }, ($$renderer4) => {
          $$renderer4.push(`14d`);
        });
        $$renderer3.option({ value: 30 }, ($$renderer4) => {
          $$renderer4.push(`30d`);
        });
        $$renderer3.option({ value: 60 }, ($$renderer4) => {
          $$renderer4.push(`60d`);
        });
      }
    );
    $$renderer2.push(`</div></div> <button${attr("disabled", true, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-4 py-2 rounded-lg text-sm font-medium transition">${escape_html("Simulate")}</button> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function OptimizationSuggestions($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between"><div><h3 class="font-semibold">Routing Optimization Tips</h3> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div> `);
    {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="px-5 py-6 text-sm t-muted">Loading suggestions...</div>`);
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let today = { interactions: 0, total_cost: 0, avg_cost: 0, date: "" };
    let month = {
      interactions: 0,
      total_cost: 0,
      avg_cost: 0,
      projected_monthly: 0,
      month: ""
    };
    let budget = { status: "ok", monthly_total: 0, budget: 50, percent: 0 };
    let dailyCosts = [];
    let providerCosts = [];
    let modelCosts = [];
    let intentCosts = {};
    let days = 30;
    let showBudgetModal = false;
    let budgetForm = { monthly: 50, warn: 60, critical: 80, emergency: 95 };
    let budgetLoading = false;
    onDestroy(() => {
    });
    async function loadCharts() {
      try {
        const [d, p, m, i] = await Promise.all([
          getDailyCosts(days),
          getProviderCosts(days),
          getModelCosts(days),
          getIntentCosts(days)
        ]);
        dailyCosts = Array.isArray(d) ? d : [];
        providerCosts = Array.isArray(p) ? p : [];
        modelCosts = Array.isArray(m) ? m : [];
        intentCosts = i && typeof i === "object" && !Array.isArray(i) ? i : {};
      } catch (e) {
        toast.error(`Failed to load cost charts: ${e.message ?? "Unknown error"}`);
      }
    }
    async function saveBudget() {
      budgetLoading = true;
      try {
        const r = await updateBudget(budgetForm.monthly, budgetForm.warn, budgetForm.critical, budgetForm.emergency);
        if (r.ok) {
          toast.ok(r.message);
          showBudgetModal = false;
          budget = await getBudget();
        } else {
          toast.error(r.message);
        }
      } catch (e) {
        toast.error(e.message);
      }
      budgetLoading = false;
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("h62oi9", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Costs — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Cost Analytics</h2> <p class="text-sm t-muted mt-1">Track LLM spending across providers</p></div> <div class="flex items-center gap-3">`);
      $$renderer3.select(
        {
          value: days,
          onchange: loadCharts,
          class: "surface-secondary border border-theme rounded-lg px-3 py-1.5 text-sm"
        },
        ($$renderer4) => {
          $$renderer4.option({ value: 7 }, ($$renderer5) => {
            $$renderer5.push(`7 days`);
          });
          $$renderer4.option({ value: 14 }, ($$renderer5) => {
            $$renderer5.push(`14 days`);
          });
          $$renderer4.option({ value: 30 }, ($$renderer5) => {
            $$renderer5.push(`30 days`);
          });
          $$renderer4.option({ value: 90 }, ($$renderer5) => {
            $$renderer5.push(`90 days`);
          });
        }
      );
      $$renderer3.push(` <button class="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">Set Budget</button></div></div> `);
      BudgetBar($$renderer3, {
        monthlyTotal: budget.monthly_total,
        budgetLimit: budget.budget,
        percent: budget.percent,
        status: budget.status
      });
      $$renderer3.push(`<!----> `);
      CostSummaryCards($$renderer3, { today, month });
      $$renderer3.push(`<!----> `);
      DailySpendChart($$renderer3, { dailyCosts });
      $$renderer3.push(`<!----> `);
      ProviderIntentBreakdown($$renderer3, { providerCosts, intentCosts });
      $$renderer3.push(`<!----> `);
      ModelUsageTable($$renderer3, { modelCosts });
      $$renderer3.push(`<!----> `);
      LiveCostMonitor($$renderer3);
      $$renderer3.push(`<!----> `);
      SpendForecast($$renderer3);
      $$renderer3.push(`<!----> `);
      WhatIfCalculator($$renderer3);
      $$renderer3.push(`<!----> `);
      OptimizationSuggestions($$renderer3);
      $$renderer3.push(`<!----> `);
      BudgetModal($$renderer3, {
        loading: budgetLoading,
        onSave: saveBudget,
        get open() {
          return showBudgetModal;
        },
        set open($$value) {
          showBudgetModal = $$value;
          $$settled = false;
        },
        get budgetForm() {
          return budgetForm;
        },
        set budgetForm($$value) {
          budgetForm = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></div>`);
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
