import { a as attr_class, e as escape_html, c as attr, h as bind_props, f as derived, d as stringify, b as ensure_array_like, i as head } from "../../../chunks/index.js";
import { marked } from "marked";
import hljs from "highlight.js";
import "dompurify";
import { M as Modal } from "../../../chunks/Modal.js";
import { E as EmptyState } from "../../../chunks/EmptyState.js";
import { r as request } from "../../../chunks/client.js";
import { t as tick } from "../../../chunks/index-server.js";
import "../../../chunks/toast.js";
function html(value) {
  var html2 = String(value);
  var open = "<!---->";
  return open + html2 + "<!---->";
}
function createSession(params) {
  return request("/sessions", {
    method: "POST",
    body: JSON.stringify(params)
  });
}
function ChatMessage($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      role,
      content,
      timestamp = /* @__PURE__ */ new Date(),
      tokens,
      costUsd,
      model,
      streaming = false
    } = $$props;
    let htmlContent = "";
    marked.setOptions({
      highlight: (code, lang) => {
        if (lang && hljs.getLanguage(lang)) {
          return hljs.highlight(code, { language: lang }).value;
        }
        return hljs.highlightAuto(code).value;
      },
      breaks: true,
      gfm: true
    });
    function formatTime(d) {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    function formatCost(c) {
      if (c < 1e-4) return "<$0.0001";
      return `$${c.toFixed(4)}`;
    }
    $$renderer2.push(`<div${attr_class(`group flex gap-3 px-4 py-3 ${// Wrap pre > code in a container with a copy button
    role === "user" ? "justify-end" : "justify-start"}`)}>`);
    if (role === "assistant" || role === "error") {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div${attr_class(`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${role === "error" ? "bg-red-900/60 text-red-400" : "bg-emerald-900/60 text-emerald-400"}`)}>${escape_html(role === "error" ? "!" : "AI")}</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div${attr_class(`flex flex-col ${role === "user" ? "items-end" : "items-start"} max-w-[78%]`)}><div${attr_class(`relative rounded-2xl px-4 py-3 text-sm leading-relaxed ${role === "user" ? "bg-blue-600/25 border border-blue-500/20 t-primary" : role === "error" ? "bg-red-900/20 border border-red-500/20 t-primary" : "surface-secondary border border-theme t-primary"} `)}>`);
    if (!streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<button class="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 transition text-xs px-1.5 py-0.5 surface-tertiary hover:surface-hover t-secondary rounded" title="Copy message">${escape_html("⧉")}</button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> <div${attr_class(`prose-chat ${streaming ? "streaming-cursor" : ""}`)}>${html(htmlContent)}</div> `);
    if (streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="inline-block w-0.5 h-4 bg-emerald-400 animate-pulse ml-0.5 align-middle"></span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div class="flex items-center gap-2 mt-1 px-1 text-xs t-muted"><span>${escape_html(formatTime(timestamp))}</span> `);
    if (model && !streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="t-muted">·</span> <span class="font-mono t-muted">${escape_html(model)}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (tokens && !streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="t-muted">·</span> <span>${escape_html(tokens.toLocaleString())} tok</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    if (costUsd !== void 0 && costUsd > 0 && !streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="t-muted">·</span> <span class="text-emerald-700">${escape_html(formatCost(costUsd))}</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div> `);
    if (role === "user") {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="flex-shrink-0 w-7 h-7 rounded-full bg-blue-900/60 text-blue-400 flex items-center justify-center text-xs font-bold mt-0.5">U</div>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div>`);
  });
}
function ChatInput($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let {
      value = "",
      disabled = false,
      streaming = false,
      onsubmit,
      onstop
    } = $$props;
    let tokenEstimate = derived(() => Math.ceil(value.length / 4));
    $$renderer2.push(`<div class="border-t border-theme surface-primary px-4 py-3"><div class="flex items-end gap-2"><div class="flex-1 relative"><textarea rows="1" placeholder="Type a message… (Ctrl+Enter to send)"${attr("disabled", disabled && !streaming, true)} class="w-full resize-none rounded-xl surface-secondary border border-theme t-primary placeholder-gray-500 text-sm px-4 py-3 pr-16 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition disabled:opacity-50 min-h-[44px] max-h-[200px] leading-relaxed">`);
    const $$body = escape_html(value);
    if ($$body) {
      $$renderer2.push(`${$$body}`);
    }
    $$renderer2.push(`</textarea> `);
    if (value.length > 0) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="absolute bottom-2.5 right-3 text-xs t-muted pointer-events-none select-none" title="Estimated token count">~${escape_html(tokenEstimate())}t</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> `);
    if (streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<button class="flex-shrink-0 w-10 h-10 rounded-xl bg-red-600 hover:bg-red-500 t-primary flex items-center justify-center transition focus:outline-none focus:ring-2 focus:ring-red-500" title="Stop generation" aria-label="Stop generation"><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"></rect></svg></button>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.push(`<button${attr("disabled", !value.trim() || disabled, true)} class="flex-shrink-0 w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed t-primary flex items-center justify-center transition focus:outline-none focus:ring-2 focus:ring-blue-500" title="Send message (Ctrl+Enter)" aria-label="Send message"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg></button>`);
    }
    $$renderer2.push(`<!--]--></div> <div class="flex items-center justify-between mt-1.5 px-1"><span class="text-xs t-muted">Ctrl+Enter to send · Shift+Enter for newline</span> `);
    if (streaming) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<span class="text-xs text-emerald-600 animate-pulse">Generating…</span>`);
    } else {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div>`);
    bind_props($$props, { value });
  });
}
function ModelPicker($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const TIER_BADGE = { cheap: "💚", mid: "💛", expensive: "🔴" };
    let {
      providerGroups,
      loading = false,
      selectedProvider,
      selectedModel,
      onselect
    } = $$props;
    function currentTier() {
      const g = providerGroups.find((g2) => g2.provider === selectedProvider);
      return TIER_BADGE[g?.tier ?? "mid"] ?? "💛";
    }
    if (loading) {
      $$renderer2.push("<!--[0-->");
      $$renderer2.push(`<div class="h-9 surface-secondary rounded-lg animate-pulse"></div>`);
    } else if (providerGroups.length === 0) {
      $$renderer2.push("<!--[1-->");
      $$renderer2.push(`<p class="text-xs text-red-400">No providers available. Add one in <a href="/admin/providers" class="underline">Providers</a>.</p>`);
    } else {
      $$renderer2.push("<!--[-1-->");
      $$renderer2.select(
        {
          id: "model-select",
          class: "w-full surface-secondary border border-theme t-primary text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500",
          value: `${stringify(selectedProvider)}::${stringify(selectedModel)}`,
          onchange: (e) => {
            const [p, m] = e.currentTarget.value.split("::");
            onselect(p, m);
          }
        },
        ($$renderer3) => {
          $$renderer3.push(`<!--[-->`);
          const each_array = ensure_array_like(providerGroups);
          for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
            let group = each_array[$$index_1];
            $$renderer3.push(`<optgroup${attr("label", `${stringify(TIER_BADGE[group.tier])} ${stringify(group.provider)}`)}><!--[-->`);
            const each_array_1 = ensure_array_like(group.models);
            for (let $$index = 0, $$length2 = each_array_1.length; $$index < $$length2; $$index++) {
              let model = each_array_1[$$index];
              $$renderer3.option(
                {
                  value: `${stringify(group.provider)}::${stringify(model.model_id)}`
                },
                ($$renderer4) => {
                  $$renderer4.push(`${escape_html(model.name || model.model_id)}`);
                }
              );
            }
            $$renderer3.push(`<!--]--></optgroup>`);
          }
          $$renderer3.push(`<!--]-->`);
        }
      );
      $$renderer2.push(` <p class="text-xs t-muted mt-1">${escape_html(currentTier())} ${escape_html(selectedProvider)} · ${escape_html(selectedModel)}</p>`);
    }
    $$renderer2.push(`<!--]-->`);
  });
}
function ChatSettings($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    const MAX_TOKENS_PRESETS = [512, 1024, 2048, 4096, 8192, 32768];
    let {
      providerGroups,
      modelsLoading,
      selectedProvider,
      selectedModel,
      temperature,
      maxTokens,
      messages,
      onselectmodel
    } = $$props;
    $$renderer2.push(`<aside${attr_class(`flex-shrink-0 border-r border-theme surface-base flex flex-col overflow-y-auto transition-all duration-200 ${"w-72"}`)}><div class="p-4 space-y-4 min-w-[18rem]"><div class="flex items-center justify-between"><h2 class="text-sm font-semibold t-secondary">Settings</h2> <button class="t-muted hover:t-secondary text-lg leading-none" aria-label="Close settings">×</button></div> <div><label for="model-select" class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Model</label> `);
    ModelPicker($$renderer2, {
      providerGroups,
      loading: modelsLoading,
      selectedProvider,
      selectedModel,
      onselect: onselectmodel
    });
    $$renderer2.push(`<!----></div> <div><button class="flex items-center justify-between w-full text-xs t-muted uppercase tracking-wide mb-1.5 hover:t-secondary"><span>System Prompt</span> <span class="text-base leading-none">${escape_html("▸")}</span></button> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div> <div><label for="temperature-range" class="text-xs t-muted uppercase tracking-wide mb-1.5 block">Temperature — <span class="t-secondary font-mono">${escape_html(temperature.toFixed(2))}</span></label> <input id="temperature-range" type="range"${attr("value", temperature)} min="0" max="2" step="0.05" class="w-full accent-blue-500"/> <div class="flex justify-between text-xs t-muted mt-0.5"><span>0 Precise</span> <span>2 Creative</span></div></div> <div><p class="text-xs t-muted uppercase tracking-wide mb-1.5">Max Tokens</p> <div class="flex flex-wrap gap-1.5"><!--[-->`);
    const each_array = ensure_array_like(MAX_TOKENS_PRESETS);
    for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
      let preset = each_array[$$index];
      $$renderer2.push(`<button${attr_class(`px-2 py-0.5 rounded text-xs border transition ${maxTokens === preset ? "bg-blue-600/30 border-blue-500 text-blue-300" : "surface-secondary border-theme t-secondary hover:border-gray-600"}`)}>${escape_html(preset >= 1e3 ? preset / 1e3 + "k" : preset)}</button>`);
    }
    $$renderer2.push(`<!--]--></div></div> <hr class="border-theme"/> <div><p class="text-xs t-muted uppercase tracking-wide mb-1.5">Export</p> <div class="flex gap-2"><button${attr("disabled", messages.length === 0, true)} class="flex-1 text-xs py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition">JSON</button> <button${attr("disabled", messages.length === 0, true)} class="flex-1 text-xs py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition">TXT</button></div></div></div></aside>`);
  });
}
function createStreamingChat(opts) {
  let abortController = null;
  async function sendMessage(text) {
    const userMsg = {
      id: opts.getMsgId() + 1,
      role: "user",
      content: text,
      timestamp: /* @__PURE__ */ new Date()
    };
    opts.setMsgId(userMsg.id);
    opts.setMessages([...opts.getMessages(), userMsg]);
    opts.setStreaming(true);
    opts.setStreamingContent("");
    abortController = new AbortController();
    await tick();
    opts.scrollToBottom();
    try {
      const messages = opts.getMessages();
      const sessionId = opts.getSessionId?.() ?? null;
      const bodyObj = {
        message: text,
        model: opts.getModel(),
        provider: opts.getProvider(),
        system_prompt: opts.getSystemPrompt(),
        temperature: opts.getTemperature(),
        max_tokens: opts.getMaxTokens(),
        history: messages.filter((m) => m.role === "user" || m.role === "assistant").slice(-20).map((m) => ({ role: m.role, content: m.content }))
      };
      if (sessionId) bodyObj.session_id = sessionId;
      const body = JSON.stringify(bodyObj);
      const res = await fetch("/admin/api/chat/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body,
        signal: abortController.signal
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${await res.text()}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalMeta = {};
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (raw === "[DONE]") break;
          try {
            const evt = JSON.parse(raw);
            if (evt.error) {
              throw new Error(evt.error);
            }
            if (evt.token !== void 0) {
              opts.setStreamingContent(opts.getStreamingContent() + evt.token);
              opts.onToolCall?.("");
              await tick();
              opts.scrollToBottom();
            }
            if (evt.tool_call) {
              opts.onToolCall?.(String(evt.tool_call));
              await tick();
              opts.scrollToBottom();
            }
            if (evt.tool_result) {
              opts.onToolResult?.();
              await tick();
            }
            if (evt.done) {
              finalMeta = evt;
              opts.onDone?.(evt);
            }
          } catch (parseErr) {
            if (parseErr.message !== "[object Object]") {
              throw parseErr;
            }
          }
        }
      }
      const tokensOut = finalMeta.tokens_out ?? Math.ceil(opts.getStreamingContent().length / 4);
      const cost = finalMeta.cost_usd ?? 0;
      opts.addSessionTokens(tokensOut);
      opts.addSessionCost(cost);
      const nextId = opts.getMsgId() + 1;
      opts.setMsgId(nextId);
      const assistantMsg = {
        id: nextId,
        role: "assistant",
        content: opts.getStreamingContent(),
        timestamp: /* @__PURE__ */ new Date(),
        tokens: tokensOut,
        costUsd: cost,
        model: finalMeta.model ?? opts.getModel()
      };
      opts.setMessages([...opts.getMessages(), assistantMsg]);
    } catch (err) {
      const errMsg = err instanceof Error && err.name === "AbortError" ? "Generation stopped." : `Error: ${err instanceof Error ? err.message : String(err)}`;
      const nextId = opts.getMsgId() + 1;
      opts.setMsgId(nextId);
      opts.setMessages([...opts.getMessages(), {
        id: nextId,
        role: "error",
        content: errMsg,
        timestamp: /* @__PURE__ */ new Date()
      }]);
    } finally {
      opts.setStreaming(false);
      opts.setStreamingContent("");
      abortController = null;
      await tick();
      opts.scrollToBottom();
    }
  }
  function stopGeneration() {
    abortController?.abort();
  }
  return { sendMessage, stopGeneration };
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let value = "";
    let messages = [];
    let streaming = false;
    let streamingContent = "";
    let sessionTokens = 0;
    let sessionCost = 0;
    let msgIdCounter = 0;
    let currentSessionId = null;
    let serverSessions = [];
    let selectedProvider = "gemini";
    let selectedModel = "gemini-2.5-flash";
    let systemPrompt = "";
    let temperature = 0.7;
    let maxTokens = 4096;
    let providerGroups = [];
    let modelsLoading = true;
    let showClearModal = false;
    const { sendMessage, stopGeneration } = createStreamingChat({
      getModel: () => selectedModel,
      getProvider: () => selectedProvider,
      getSystemPrompt: () => systemPrompt,
      getTemperature: () => temperature,
      getMaxTokens: () => maxTokens,
      getMessages: () => messages,
      setMessages: (msgs) => {
        messages = msgs;
      },
      getStreamingContent: () => streamingContent,
      setStreamingContent: (c) => {
        streamingContent = c;
      },
      setStreaming: (s) => {
        streaming = s;
      },
      addSessionTokens: (t) => {
        sessionTokens += t;
      },
      addSessionCost: (c) => {
        sessionCost += c;
      },
      getMsgId: () => msgIdCounter,
      setMsgId: (id) => {
        msgIdCounter = id;
      },
      scrollToBottom,
      getSessionId: () => currentSessionId
    });
    async function startNewServerSession() {
      try {
        const session = await createSession({
          model: selectedModel,
          provider: selectedProvider,
          system_prompt: systemPrompt
        });
        currentSessionId = session.id;
        serverSessions = [session, ...serverSessions];
        return session.id;
      } catch {
        return "";
      }
    }
    async function handleSend(text) {
      if (streaming) return;
      if (!currentSessionId) {
        await startNewServerSession();
      }
      sendMessage(text);
    }
    function scrollToBottom() {
    }
    function selectModel(provider, modelId) {
      selectedProvider = provider;
      selectedModel = modelId;
    }
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("23dtxz", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Chat / Playground — HYEM.AI Admin</title>`);
        });
        $$renderer4.push(`<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.11.1/styles/github-dark.min.css"/>`);
      });
      $$renderer3.push(`<div class="flex h-full overflow-hidden">`);
      ChatSettings($$renderer3, {
        providerGroups,
        modelsLoading,
        selectedProvider,
        selectedModel,
        temperature,
        maxTokens,
        messages,
        onselectmodel: selectModel
      });
      $$renderer3.push(`<!----> <div class="flex-1 flex flex-col min-w-0 overflow-hidden"><div class="flex items-center justify-between px-4 py-3 border-b border-theme surface-primary flex-shrink-0"><div class="flex items-center gap-2">`);
      {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <h1 class="text-sm font-semibold t-primary">Chat / Playground</h1></div> <div class="flex items-center gap-3">`);
      if (serverSessions.length > 0) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<select class="text-xs surface-secondary border border-theme rounded-lg px-2 py-1.5 t-secondary max-w-[160px]">`);
        $$renderer3.option({ value: "" }, ($$renderer4) => {
          $$renderer4.push(`Sessions...`);
        });
        $$renderer3.push(`<!--[-->`);
        const each_array = ensure_array_like(serverSessions);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let s = each_array[$$index];
          $$renderer3.option({ value: s.id, selected: s.id === currentSessionId }, ($$renderer4) => {
            $$renderer4.push(`${escape_html(s.title.slice(0, 30))} (${escape_html(s.message_count)} msgs)`);
          });
        }
        $$renderer3.push(`<!--]--></select>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> `);
      if (sessionTokens > 0) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<span class="text-xs t-muted">${escape_html(sessionTokens.toLocaleString())} tok `);
        if (sessionCost > 0) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`· <span class="text-emerald-700">$${escape_html(sessionCost.toFixed(4))}</span>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--></span>`);
      } else {
        $$renderer3.push("<!--[-1-->");
      }
      $$renderer3.push(`<!--]--> <button${attr("disabled", messages.length === 0, true)} class="text-xs px-3 py-1.5 rounded-lg border border-theme t-secondary hover:surface-secondary hover:t-primary disabled:opacity-40 disabled:cursor-not-allowed transition">New Chat</button></div></div> <div class="flex-1 overflow-y-auto py-4">`);
      if (messages.length === 0 && !streaming) {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="h-full flex items-center justify-center">`);
        EmptyState($$renderer3, {
          icon: "💬",
          title: "Start a conversation",
          description: "Select a model in the settings panel and type your first message."
        });
        $$renderer3.push(`<!----></div>`);
      } else {
        $$renderer3.push("<!--[-1-->");
        $$renderer3.push(`<!--[-->`);
        const each_array_1 = ensure_array_like(messages);
        for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
          let msg = each_array_1[$$index_1];
          ChatMessage($$renderer3, {
            role: msg.role,
            content: msg.content,
            timestamp: msg.timestamp,
            tokens: msg.tokens,
            costUsd: msg.costUsd,
            model: msg.model
          });
        }
        $$renderer3.push(`<!--]--> `);
        if (streaming) {
          $$renderer3.push("<!--[0-->");
          if (streamingContent) {
            $$renderer3.push("<!--[0-->");
            ChatMessage($$renderer3, {
              role: "assistant",
              content: streamingContent,
              timestamp: /* @__PURE__ */ new Date(),
              model: selectedModel,
              streaming: true
            });
          } else {
            $$renderer3.push("<!--[-1-->");
            $$renderer3.push(`<div class="flex items-center gap-3 px-4 py-3"><div class="w-7 h-7 rounded-full bg-emerald-900/60 text-emerald-400 flex items-center justify-center text-xs font-bold">AI</div> <div class="flex gap-1 items-center"><span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:0ms"></span> <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:150ms"></span> <span class="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style="animation-delay:300ms"></span></div></div>`);
          }
          $$renderer3.push(`<!--]-->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer3.push(`<!--]--></div> `);
      ChatInput($$renderer3, {
        streaming,
        onsubmit: handleSend,
        onstop: stopGeneration,
        get value() {
          return value;
        },
        set value($$value) {
          value = $$value;
          $$settled = false;
        }
      });
      $$renderer3.push(`<!----></div></div> `);
      Modal($$renderer3, {
        title: "Clear conversation?",
        get open() {
          return showClearModal;
        },
        set open($$value) {
          showClearModal = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<p class="text-sm t-secondary mb-5">This will remove all ${escape_html(messages.length)} messages. This cannot be undone.</p> <div class="flex gap-3"><button class="flex-1 py-2 rounded-lg border border-theme t-secondary hover:surface-secondary text-sm transition">Cancel</button> <button class="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 t-primary text-sm font-medium transition">Clear</button></div>`);
        },
        $$slots: { default: true }
      });
      $$renderer3.push(`<!---->`);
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
