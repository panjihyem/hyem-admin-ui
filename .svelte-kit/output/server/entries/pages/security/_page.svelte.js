import { i as head, b as ensure_array_like, a as attr_class, e as escape_html, c as attr, d as stringify } from "../../../chunks/index.js";
import "../../../chunks/toast.js";
import { M as Modal } from "../../../chunks/Modal.js";
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    let tab = "users";
    let users = [];
    let roles = [];
    let availableRoles = [];
    let addForm = { username: "", role: "member" };
    let addUserLoading = false;
    const ROLE_COLORS = {
      admin: "bg-red-900/30 text-red-300 border-red-800",
      member: "bg-blue-900/30 text-blue-300 border-blue-800",
      guest: "surface-secondary t-secondary border-theme"
    };
    let showAdd = false;
    let addKeyName = "";
    let addKeyValue = "";
    let addKeyLoading = false;
    let $$settled = true;
    let $$inner_renderer;
    function $$render_inner($$renderer3) {
      head("4rm2pb", $$renderer3, ($$renderer4) => {
        $$renderer4.title(($$renderer5) => {
          $$renderer5.push(`<title>Security — HYEM.AI Admin</title>`);
        });
      });
      $$renderer3.push(`<div class="space-y-6"><div class="flex items-center justify-between"><div><h2 class="text-2xl font-bold">Security</h2> <p class="text-sm t-muted mt-1">Users &amp; RBAC · API key management</p></div></div> <div class="flex gap-1 surface-primary border border-theme rounded-xl p-1 w-fit"><!--[-->`);
      const each_array = ensure_array_like([["users", "👥 Users"], ["keys", "🔑 API Keys"]]);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [key, label] = each_array[$$index];
        $$renderer3.push(`<button${attr_class(`py-2 px-5 rounded-lg text-sm font-medium transition ${tab === key ? "bg-blue-600 t-primary" : "t-secondary hover:t-primary hover:surface-secondary"}`)}>${escape_html(label)}</button>`);
      }
      $$renderer3.push(`<!--]--></div> `);
      {
        $$renderer3.push("<!--[0-->");
        $$renderer3.push(`<div class="surface-primary border border-theme rounded-xl p-5"><h3 class="text-lg font-semibold mb-4">Add or Update User Role</h3> <form class="flex gap-3 items-end flex-wrap"><div class="flex-1 min-w-[180px]"><label class="text-xs t-secondary block mb-1">Telegram username</label> <div class="relative"><span class="absolute left-3 top-1/2 -translate-y-1/2 t-muted">@</span> <input type="text"${attr("value", addForm.username)} placeholder="username" required="" class="w-full surface-secondary border border-theme rounded-lg pl-7 pr-3 py-2 text-sm"/></div></div> <div><label class="text-xs t-secondary block mb-1">Role</label> `);
        $$renderer3.select(
          {
            value: addForm.role,
            class: "surface-secondary border border-theme rounded-lg px-3 py-2 text-sm"
          },
          ($$renderer4) => {
            $$renderer4.push(`<!--[-->`);
            const each_array_1 = ensure_array_like(availableRoles);
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              let r = each_array_1[$$index_1];
              $$renderer4.option({ value: r }, ($$renderer5) => {
                $$renderer5.push(`${escape_html(r)}`);
              });
            }
            $$renderer4.push(`<!--]-->`);
          }
        );
        $$renderer3.push(`</div> <button type="submit"${attr("disabled", addUserLoading, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">${escape_html("Save")}</button></form></div> <div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="px-5 py-3 bg-gray-800/50 border-b border-theme flex items-center justify-between"><h3 class="font-semibold">Active Users</h3> <span class="text-xs t-muted">${escape_html(users.length)} total</span></div> `);
        {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<div class="px-5 py-6 text-sm t-muted">Loading…</div>`);
        }
        $$renderer3.push(`<!--]--></div> `);
        if (roles.length) {
          $$renderer3.push("<!--[0-->");
          $$renderer3.push(`<div class="surface-primary border border-theme rounded-xl overflow-hidden"><div class="px-5 py-3 bg-gray-800/50 border-b border-theme"><h3 class="font-semibold">Role Capabilities</h3></div> <div class="p-5 grid grid-cols-1 md:grid-cols-3 gap-4"><!--[-->`);
          const each_array_4 = ensure_array_like(roles);
          for (let $$index_5 = 0, $$length = each_array_4.length; $$index_5 < $$length; $$index_5++) {
            let role = each_array_4[$$index_5];
            $$renderer3.push(`<div class="bg-gray-800/50 rounded-lg p-4"><div class="flex items-center gap-2 mb-3"><span${attr_class(`text-sm font-semibold border px-2 py-0.5 rounded ${stringify(ROLE_COLORS[role.name] ?? "surface-secondary t-secondary")}`)}>${escape_html(role.name)}</span></div> <ul class="space-y-1"><!--[-->`);
            const each_array_5 = ensure_array_like(role.capabilities);
            for (let $$index_4 = 0, $$length2 = each_array_5.length; $$index_4 < $$length2; $$index_4++) {
              let cap = each_array_5[$$index_4];
              $$renderer3.push(`<li class="text-xs t-secondary flex items-center gap-1.5"><span class="text-green-500">✓</span> ${escape_html(cap)}</li>`);
            }
            $$renderer3.push(`<!--]--></ul></div>`);
          }
          $$renderer3.push(`<!--]--></div></div>`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      }
      $$renderer3.push(`<!--]--></div> `);
      Modal($$renderer3, {
        title: "Add API Key",
        get open() {
          return showAdd;
        },
        set open($$value) {
          showAdd = $$value;
          $$settled = false;
        },
        children: ($$renderer4) => {
          $$renderer4.push(`<p class="text-sm t-muted mb-4">Key name must be UPPERCASE and end with _API_KEY, _TOKEN, _SECRET, or _KEY.</p> <form class="space-y-4"><div><label class="text-sm t-secondary block mb-1">Key Name</label> <input type="text"${attr("value", addKeyName)} required="" placeholder="e.g. GROQ_API_KEY" class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono" pattern="[A-Z][A-Z0-9_]{2,40}"/></div> <div><label class="text-sm t-secondary block mb-1">Key Value</label> <input type="password"${attr("value", addKeyValue)} required="" placeholder="sk-..." class="w-full surface-secondary border border-theme rounded-lg px-3 py-2 text-sm font-mono"/></div> <div class="flex gap-3 pt-2"><button type="submit"${attr("disabled", addKeyLoading, true)} class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 rounded-lg text-sm font-medium transition">${escape_html("Save Key")}</button> <button type="button" class="surface-secondary hover:surface-hover px-4 py-2 rounded-lg text-sm transition">Cancel</button></div></form>`);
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
