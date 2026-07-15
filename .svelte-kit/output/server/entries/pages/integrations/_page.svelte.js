import { b as ensure_array_like, e as escape_html, a as attr_class, c as attr, h as bind_props, i as head } from "../../../chunks/index.js";
import { r as request } from "../../../chunks/client.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import { S as Skeleton } from "../../../chunks/Skeleton.js";
import { M as Modal } from "../../../chunks/Modal.js";
async function getChannels() {
  return request("/channels");
}
async function addChannel(body) {
  return request("/channels", { method: "POST", body: JSON.stringify(body) });
}
function ChannelsList($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const TYPE_ICONS = { telegram: "📱", whatsapp: "💬", discord: "🎮", slack: "💼" };
    const CHANNEL_TYPES = [
      { id: "telegram", label: "📱 Telegram Bot" },
      { id: "whatsapp", label: "💬 WhatsApp Business" },
      { id: "discord", label: "🎮 Discord Bot" },
      { id: "slack", label: "💼 Slack App" }
    ];
    let {
      channels,
      loading,
      error,
      testingId,
      testResult,
      onAdd
    } = $$props;
    $$renderer2.push(`<div class="flex items-center justify-between"><div class="grid grid-cols-2 sm:grid-cols-4 gap-2"><!--[-->`);
    const each_array = ensure_array_like(CHANNEL_TYPES);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let ct = each_array[$$index];
      $$renderer2.push(`<div class="bg-gray-800/40 border border-theme rounded-lg p-3 text-center"><div class="text-2xl mb-1">${escape_html(ct.label.split(" ")[0])}</div> <div class="text-xs t-secondary">${escape_html(ct.label.split(" ").slice(1).join(" "))}</div></div>`);
    }
    $$renderer2.push(`<!--]--></div> <button class="text-sm px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 t-primary font-medium transition ml-4">+ Add Channel</button></div> `);
    if (loading) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="space-y-3"><!--[-->`);
      const each_array_1 = ensure_array_like(Array(3));
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        each_array_1[$$index_1];
        Skeleton($$renderer2, { variant: "card" });
      }
      $$renderer2.push(`<!--]--></div>`);
    } else if (error) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<div class="text-sm text-red-400 p-4 bg-red-900/10 rounded-lg border border-red-800/30">${escape_html(error)}</div>`);
    } else if (channels.length === 0) {
      $$renderer2.push("<!--[2-->");
      EmptyState($$renderer2, {
        icon: "📡",
        title: "No channels configured",
        description: "Add your first channel to connect HYEM.AI with messaging platforms.",
        action: { label: "+ Add Channel", onclick: onAdd }
      });
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<div class="space-y-3"><!--[-->`);
      const each_array_2 = ensure_array_like(channels);
      for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
        let ch = each_array_2[$$index_2];
        $$renderer2.push(`<div${attr_class(`surface-primary border border-theme rounded-xl p-4 ${!ch.enabled ? "opacity-60" : ""}`)}><div class="flex items-center gap-3"><span class="text-2xl flex-shrink-0">${escape_html(TYPE_ICONS[ch.type] ?? "📡")}</span> <div class="flex-1 min-w-0"><div class="flex items-center gap-2"><span class="text-sm font-semibold">${escape_html(ch.name)}</span> <span class="text-xs px-1.5 py-0.5 rounded surface-secondary t-secondary">${escape_html(ch.type)}</span> `);
        if (ch.has_token) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<span class="text-xs text-emerald-600">🔑 token set</span>`);
        } else {
          $$renderer2.push("<!--[-1-->");
          $$renderer2.push(`<span class="text-xs text-yellow-600">⚠️ no token</span>`);
        }
        $$renderer2.push(`<!--]--></div> `);
        if (ch.description) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<p class="text-xs t-muted mt-0.5">${escape_html(ch.description)}</p>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (testResult?.id === ch.id) {
          $$renderer2.push("<!--[0-->");
          $$renderer2.push(`<div${attr_class(`mt-1.5 text-xs ${testResult.status === "ok" ? "text-emerald-400" : "text-red-400"}`)}>`);
          if (testResult.status === "ok") {
            $$renderer2.push("<!--[0-->");
            $$renderer2.push(`✅ Connected `);
            if (ch.type === "telegram" && testResult.info?.username) {
              $$renderer2.push("<!--[0-->");
              $$renderer2.push(`· @${escape_html(testResult.info.username)}`);
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--> `);
            if (ch.type === "discord" && testResult.info?.username) {
              $$renderer2.push("<!--[0-->");
              $$renderer2.push(`· ${escape_html(testResult.info.username)}`);
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]--> `);
            if (ch.type === "slack" && testResult.info?.team) {
              $$renderer2.push("<!--[0-->");
              $$renderer2.push(`· ${escape_html(testResult.info.team)}`);
            } else {
              $$renderer2.push("<!--[-1-->");
            }
            $$renderer2.push(`<!--]-->`);
          } else {
            $$renderer2.push("<!--[-1-->");
            $$renderer2.push(`❌ ${escape_html(testResult.error ?? "Connection failed")}`);
          }
          $$renderer2.push(`<!--]--></div>`);
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div> <div class="flex items-center gap-2 flex-shrink-0"><button${attr("disabled", testingId === ch.id, true)} class="text-xs px-2 py-1 rounded border border-theme t-secondary hover:surface-secondary disabled:opacity-50 transition">${escape_html(testingId === ch.id ? "…" : "Test")}</button> <button${attr_class(`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${ch.enabled ? "bg-emerald-600" : "bg-gray-600"}`)}><span${attr_class(`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${ch.enabled ? "translate-x-4" : "translate-x-0.5"}`)}></span></button> <button class="text-xs text-red-500 hover:text-red-400 px-1">✕</button></div></div></div>`);
      }
      $$renderer2.push(`<!--]--></div>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function AddChannelModal($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const CHANNEL_TYPES = [
      { id: "telegram", label: "📱 Telegram Bot" },
      { id: "whatsapp", label: "💬 WhatsApp Business" },
      { id: "discord", label: "🎮 Discord Bot" },
      { id: "slack", label: "💼 Slack App" }
    ];
    let { open = false, submitting = false, error = "", onsubmit } = $$props;
    let addType = "telegram";
    let addName = "";
    let addToken = "";
    let addDescription = "";
    function resetForm() {
      addName = "";
      addToken = "";
      addDescription = "";
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      Modal($$renderer3, {
        title: "Add Channel Integration",
        get open() {
          return open;
        },
        set open($$value) {
          open = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<div class="space-y-4"><div><label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Platform</label> `);
          $$renderer4.select(
            {
              value: addType,
              class: "w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2"
            },
            ($$renderer5) => {
              $$renderer5.push(`<!--[-->`);
              const each_array = ensure_array_like(CHANNEL_TYPES);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let ct = each_array[$$index];
                $$renderer5.option({ value: ct.id }, ($$renderer6) => {
                  $$renderer6.push(`${escape_html(ct.label)}`);
                });
              }
              $$renderer5.push(`<!--]-->`);
            }
          );
          $$renderer4.push(`</div> <div><label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Name</label> <input type="text"${attr("value", addName)} placeholder="e.g. Main Bot" class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2"/></div> `);
          {
            $$renderer4.push("<!--[0-->");
            $$renderer4.push(`<div><label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Bot Token</label> <input type="password"${attr("value", addToken)} placeholder="Paste token here…" class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 font-mono"/> <p class="text-xs t-muted mt-1">${escape_html(
              "Get from @BotFather"
            )}</p></div>`);
          }
          $$renderer4.push(`<!--]--> <div><label class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Description <span class="t-muted">(optional)</span></label> <input type="text"${attr("value", addDescription)} placeholder="Brief description…" class="w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2"/></div> `);
          if (error) {
            $$renderer4.push("<!--[0-->");
            $$renderer4.push(`<p class="text-sm text-red-400">${escape_html(error)}</p>`);
          } else {
            $$renderer4.push("<!--[-1-->");
          }
          $$renderer4.push(`<!--]--> <div class="flex gap-3 pt-1"><button class="flex-1 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary text-sm transition">Cancel</button> <button${attr("disabled", submitting || !addName.trim(), true)} class="flex-1 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 t-primary text-sm font-medium transition">${escape_html(submitting ? "Adding…" : "Add Channel")}</button></div></div>`);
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
    bind_props($$props, { open, resetForm });
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let tab = "channels";
    let channels = [];
    let channelsLoading = true;
    let channelsError = "";
    let showAddModal = false;
    let testingId = null;
    let testResult = null;
    let channelToast = "";
    let channelToastTimer;
    let addSubmitting = false;
    let addError = "";
    async function fetchChannels() {
      channelsLoading = true;
      channelsError = "";
      try {
        const data = await getChannels();
        channels = data.channels;
      } catch (e) {
        channelsError = `Failed to load channels: ${e instanceof Error ? e.message : String(e)}`;
      } finally {
        channelsLoading = false;
      }
    }
    async function handleAdd(body) {
      addSubmitting = true;
      addError = "";
      try {
        await addChannel(body);
        showAddModal = false;
        await fetchChannels();
        showChannelToast("Channel added.");
      } catch (e) {
        addError = e instanceof Error ? e.message : String(e);
      } finally {
        addSubmitting = false;
      }
    }
    function showChannelToast(msg) {
      channelToast = msg;
      clearTimeout(channelToastTimer);
      channelToastTimer = setTimeout(() => channelToast = "", 4e3);
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("kso9fs", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Integrations — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Integrations</h2> <p class="text-sm t-muted mt-1">Messaging channels · MCP servers · Smart Home</p></div></div> <div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit"><!--[-->`);
      const each_array = ensure_array_like([
        ["channels", "📡 Channels"],
        ["mcp", "🔌 MCP Servers"],
        ["smarthome", "🏠 Smart Home"]
      ]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [key, label] = each_array[$$index];
        $$renderer3.push(`<button${attr_class(`py-2 px-5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-blue-600 t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>${escape_html(label)}</button>`);
      }
      $$renderer3.push(`<!--]--></div> `);
      {
        $$renderer3.push("<!--[0-->");
        ChannelsList($$renderer3, {
          channels,
          loading: channelsLoading,
          error: channelsError,
          testingId,
          testResult,
          onAdd: () => showAddModal = true
        });
      }
      $$renderer3.push(`<!--]--></div> `);
      AddChannelModal($$renderer3, {
        submitting: addSubmitting,
        error: addError,
        onsubmit: handleAdd,
        get open() {
          return showAddModal;
        },
        set open($$value) {
          showAddModal = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----> `);
      if (channelToast) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="fixed bottom-4 right-4 z-50 surface-secondary border border-theme rounded-xl px-4 py-3 text-sm t-primary shadow-xl">${escape_html(channelToast)}</div>`);
      } else {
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
      $$renderer3.push(`<!--]-->`);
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
