/* ===== GROVIA B2B — Supabase backend adapter =====
 * Write-through layer: the UI stays synchronous (reads from an in-memory/local
 * cache); every mutation is mirrored to Supabase in the background, and on boot
 * the cache is hydrated from Supabase so all devices share the same data.
 */
(function () {
  "use strict";
  var C = window.GROVIA_CONFIG || {};
  var URL = (C.SUPABASE_URL || "").replace(/\/+$/, "");
  var KEY = C.SUPABASE_ANON_KEY || "";
  var ON = !!(URL && KEY);

  function headers(extra) {
    var h = { "apikey": KEY, "Authorization": "Bearer " + KEY, "Content-Type": "application/json" };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function req(method, path, body, extraHeaders) {
    return fetch(URL + "/rest/v1/" + path, {
      method: method, headers: headers(extraHeaders),
      body: body == null ? undefined : JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error(method + " " + path + " → " + r.status + " " + t); });
      return r.status === 204 ? null : r.json();
    });
  }

  var Backend = {
    enabled: function () { return ON; },
    status: "demo", // demo | connecting | live | error
    lastError: null,

    // ---- bulk read on boot ----
    fetchAll: function () {
      return Promise.all([
        req("GET", "products?select=doc&order=id.asc"),
        req("GET", "customers?select=doc&order=id.asc"),
        req("GET", "orders?select=doc&order=created_at.desc"),
        req("GET", "quotes?select=doc&order=created_at.desc"),
        req("GET", "settings?select=doc&id=eq.1")
      ]).then(function (res) {
        return {
          products: res[0].map(function (x) { return x.doc; }),
          customers: res[1].map(function (x) { return x.doc; }),
          orders: res[2].map(function (x) { return x.doc; }),
          quotes: res[3].map(function (x) { return x.doc; }),
          settings: res[4][0] ? res[4][0].doc : null
        };
      });
    },

    // ---- write-through (fire-and-forget; errors surface to console) ----
    upsertProduct: function (p) { return req("POST", "products?on_conflict=id", [{ id: p.id, sku: p.sku, doc: p }], { Prefer: "resolution=merge-duplicates,return=minimal" }); },
    deleteProduct: function (id) { return req("DELETE", "products?id=eq." + id, null, { Prefer: "return=minimal" }); },
    seedProducts: function (arr) { return req("POST", "products?on_conflict=id", arr.map(function (p) { return { id: p.id, sku: p.sku, doc: p }; }), { Prefer: "resolution=merge-duplicates,return=minimal" }); },

    upsertCustomer: function (c) { return req("POST", "customers?on_conflict=id", [{ id: c.id, doc: c }], { Prefer: "resolution=merge-duplicates,return=minimal" }); },
    seedCustomers: function (arr) { return req("POST", "customers?on_conflict=id", arr.map(function (c) { return { id: c.id, doc: c }; }), { Prefer: "resolution=merge-duplicates,return=minimal" }); },

    insertOrder: function (o) { return req("POST", "orders?on_conflict=ref", [{ ref: o.ref, doc: o }], { Prefer: "resolution=merge-duplicates,return=minimal" }); },
    updateOrder: function (o) { return req("PATCH", "orders?ref=eq." + encodeURIComponent(o.ref), { doc: o }, { Prefer: "return=minimal" }); },
    insertQuote: function (q) { return req("POST", "quotes?on_conflict=ref", [{ ref: q.ref, doc: q }], { Prefer: "resolution=merge-duplicates,return=minimal" }); },
    deleteQuote: function (ref) { return req("DELETE", "quotes?ref=eq." + encodeURIComponent(ref), null, { Prefer: "return=minimal" }); },

    saveSettings: function (s) { return req("POST", "settings?on_conflict=id", [{ id: 1, doc: s }], { Prefer: "resolution=merge-duplicates,return=minimal" }); }
  };

  window.Backend = Backend;
})();
