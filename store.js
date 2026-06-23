/* ===== GROVIA B2B — Data layer (localStorage as DB) ===== */
(function () {
  "use strict";

  // ---- safe storage (sandboxed iframes can throw) ----
  var MEM = {};
  function get(k) { try { var v = localStorage.getItem(k); return v == null ? (k in MEM ? MEM[k] : null) : v; } catch (e) { return k in MEM ? MEM[k] : null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { MEM[k] = v; } }
  function getJSON(k, d) { var v = get(k); if (v == null) return d; try { return JSON.parse(v); } catch (e) { return d; } }
  function setJSON(k, v) { set(k, JSON.stringify(v)); }

  var K = {
    products: "grovia_products_v1", customers: "grovia_customers_v1", orders: "grovia_orders_v1",
    quotes: "grovia_quotes_v1", cart: "grovia_cart_v1", fav: "grovia_fav_v1",
    settings: "grovia_settings_v1", session: "grovia_session_v1", lang: "grovia_lang_v1"
  };

  var SEED = window.GROVIA_DATA || { categories: [], products: [], customers: [], i18n: {} };

  // ---- seed once ----
  function seed() {
    if (!getJSON(K.products)) setJSON(K.products, SEED.products);
    if (!getJSON(K.customers)) setJSON(K.customers, SEED.customers);
    if (!getJSON(K.settings)) setJSON(K.settings, { currency: "DA", vat: 19, company: "GROVIA", lowStock: 15 });
    if (!getJSON(K.orders)) setJSON(K.orders, seedOrders());
    if (!getJSON(K.quotes)) setJSON(K.quotes, []);
    if (!getJSON(K.cart)) setJSON(K.cart, []);
    if (!getJSON(K.fav)) setJSON(K.fav, []);
  }

  // build demo order history for a populated dashboard
  function seedOrders() {
    var prods = SEED.products, custs = SEED.customers, out = [];
    var statuses = ["delivered", "delivered", "delivered", "shipped", "processing", "confirmed", "pending"];
    var now = Date.now(), n = 38;
    for (var i = 0; i < n; i++) {
      var c = custs[Math.floor(Math.random() * custs.length)];
      var nItems = 1 + Math.floor(Math.random() * 4), items = [], sub = 0;
      for (var j = 0; j < nItems; j++) {
        var p = prods[Math.floor(Math.random() * prods.length)];
        var qty = Math.max(p.moq, [1, 5, 10, 12, 24, 50][Math.floor(Math.random() * 6)]);
        var unit = tierPrice(p, qty);
        unit = Math.round(unit * (1 - (c.discount || 0) / 100));
        items.push({ id: p.id, sku: p.sku, name: p.name, qty: qty, unit: unit, total: unit * qty });
        sub += unit * qty;
      }
      var daysAgo = Math.floor(Math.random() * 30);
      var st = statuses[Math.floor(Math.random() * statuses.length)];
      out.push({
        ref: "CMD-" + (1000 + i), date: new Date(now - daysAgo * 864e5).toISOString(),
        customerId: c.id, company: c.company, items: items,
        subtotal: sub, vat: Math.round(sub * 0.2), total: Math.round(sub * 1.2),
        status: st, type: "order", terms: c.terms
      });
    }
    return out.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  }

  // ---- B2B pricing engine ----
  function tierPrice(p, qty) {
    var price = p.price, tiers = (p.tiers || []).slice().sort(function (a, b) { return a.min - b.min; });
    for (var i = 0; i < tiers.length; i++) { if (qty >= tiers[i].min) price = tiers[i].price; }
    return price;
  }
  function customerDiscount() {
    var s = api.session(); if (s && s.customer) return s.customer.discount || 0; return 0;
  }
  // net unit price for current logged-in customer
  function netUnit(p, qty) {
    var u = tierPrice(p, qty); var d = customerDiscount();
    return Math.round(u * (1 - d / 100));
  }

  // ---- backend write-through helpers ----
  function B() { return (window.Backend && window.Backend.enabled()) ? window.Backend : null; }
  function bg(p) { if (p && p.catch) p.catch(function (e) { if (window.console) console.warn("GROVIA sync:", e && e.message); }); }

  // ---- API ----
  var listeners = [];
  function emit() { listeners.forEach(function (f) { try { f(); } catch (e) {} }); }

  var api = {
    K: K, seed: seed, tierPrice: tierPrice, netUnit: netUnit, customerDiscount: customerDiscount,
    categories: function () { return SEED.categories; },
    i18n: SEED.i18n,
    onChange: function (f) { listeners.push(f); },

    // products
    products: function () { return getJSON(K.products, []); },
    product: function (id) { return api.products().filter(function (p) { return p.id == id; })[0]; },
    productBySku: function (sku) { return api.products().filter(function (p) { return (p.sku || "").toUpperCase() === sku.toUpperCase(); })[0]; },
    saveProduct: function (p) {
      var all = api.products();
      if (p.id) { var i = all.findIndex(function (x) { return x.id == p.id; }); if (i >= 0) all[i] = p; else all.push(p); }
      else { p.id = Math.max(0, Math.max.apply(null, all.map(function (x) { return x.id; }))) + 1; all.push(p); }
      setJSON(K.products, all); var b = B(); if (b) bg(b.upsertProduct(p)); emit(); return p;
    },
    deleteProduct: function (id) { setJSON(K.products, api.products().filter(function (p) { return p.id != id; })); var b = B(); if (b) bg(b.deleteProduct(id)); emit(); },
    updateStock: function (id, stock) { var p = api.product(id); if (p) { p.stock = Math.max(0, parseInt(stock) || 0); api.saveProduct(p); } },

    // settings
    settings: function () { return getJSON(K.settings, { currency: "DA", vat: 19, company: "GROVIA", lowStock: 15 }); },
    saveSettings: function (s) { setJSON(K.settings, s); var b = B(); if (b) bg(b.saveSettings(s)); emit(); },

    // customers
    customers: function () { return getJSON(K.customers, []); },
    saveCustomer: function (c) {
      var all = api.customers(); var i = all.findIndex(function (x) { return x.id == c.id; });
      if (i >= 0) all[i] = c; else { c.id = Math.max(0, Math.max.apply(null, all.map(function (x) { return x.id; }))) + 1; all.push(c); }
      setJSON(K.customers, all); var b = B(); if (b) bg(b.upsertCustomer(c)); emit();
    },

    // cart
    cart: function () { return getJSON(K.cart, []); },
    addToCart: function (id, qty) {
      var cart = api.cart(), p = api.product(id); if (!p) return;
      qty = Math.max(1, parseInt(qty) || p.moq || 1);
      var line = cart.filter(function (l) { return l.id == id; })[0];
      if (line) line.qty += qty; else cart.push({ id: id, qty: qty });
      setJSON(K.cart, cart); emit();
    },
    setCartQty: function (id, qty) {
      var cart = api.cart(); qty = parseInt(qty) || 0;
      if (qty <= 0) cart = cart.filter(function (l) { return l.id != id; });
      else { var l = cart.filter(function (x) { return x.id == id; })[0]; if (l) l.qty = qty; }
      setJSON(K.cart, cart); emit();
    },
    removeFromCart: function (id) { setJSON(K.cart, api.cart().filter(function (l) { return l.id != id; })); emit(); },
    clearCart: function () { setJSON(K.cart, []); emit(); },
    cartCount: function () { return api.cart().reduce(function (a, l) { return a + l.qty; }, 0); },
    cartDetail: function () {
      var s = api.settings();
      var lines = api.cart().map(function (l) {
        var p = api.product(l.id); if (!p) return null;
        var unit = netUnit(p, l.qty);
        return { id: l.id, product: p, qty: l.qty, unit: unit, total: unit * l.qty, below: l.qty < (p.moq || 1) };
      }).filter(Boolean);
      var sub = lines.reduce(function (a, l) { return a + l.total; }, 0);
      var vat = Math.round(sub * (s.vat / 100));
      return { lines: lines, subtotal: sub, vat: vat, total: sub + vat };
    },

    // favorites
    favorites: function () { return getJSON(K.fav, []); },
    toggleFav: function (id) {
      var f = api.favorites(); var i = f.indexOf(id);
      if (i >= 0) f.splice(i, 1); else f.push(id); setJSON(K.fav, f); emit();
    },
    isFav: function (id) { return api.favorites().indexOf(id) >= 0; },

    // orders & quotes
    orders: function () { return getJSON(K.orders, []); },
    quotes: function () { return getJSON(K.quotes, []); },
    placeOrder: function (info, asQuote) {
      var d = api.cartDetail(); if (!d.lines.length) return null;
      var s = api.session(); var c = s && s.customer;
      var prefix = asQuote ? "DEV-" : "CMD-";
      var list = asQuote ? api.quotes() : api.orders();
      var ref = prefix + (1000 + api.orders().length + api.quotes().length + 1);
      var rec = {
        ref: ref, date: new Date().toISOString(),
        customerId: c ? c.id : null, company: info.company || (c ? c.company : "—"),
        contact: info.contact, email: info.email, phone: info.phone, address: info.address,
        notes: info.notes, terms: info.terms,
        items: d.lines.map(function (l) { return { id: l.id, sku: l.product.sku, name: l.product.name, qty: l.qty, unit: l.unit, total: l.total }; }),
        subtotal: d.subtotal, vat: d.vat, total: d.total,
        status: asQuote ? "quote" : "pending", type: asQuote ? "quote" : "order"
      };
      // decrement stock on real orders
      if (!asQuote) { rec.items.forEach(function (it) { var p = api.product(it.id); if (p) { p.stock = Math.max(0, p.stock - it.qty); api.saveProduct(p); } }); }
      list.unshift(rec); setJSON(asQuote ? K.quotes : K.orders, list);
      var b = B(); if (b) bg(asQuote ? b.insertQuote(rec) : b.insertOrder(rec));
      api.clearCart(); emit(); return rec;
    },
    setOrderStatus: function (ref, status) {
      var o = api.orders(); var r = o.filter(function (x) { return x.ref == ref; })[0];
      if (r) { r.status = status; setJSON(K.orders, o); var b = B(); if (b) bg(b.updateOrder(r)); emit(); }
    },
    convertQuote: function (ref) {
      var qs = api.quotes(); var q = qs.filter(function (x) { return x.ref == ref; })[0]; if (!q) return;
      qs = qs.filter(function (x) { return x.ref != ref; }); setJSON(K.quotes, qs); var b = B(); if (b) bg(b.deleteQuote(ref));
      q.status = "pending"; q.type = "order"; q.ref = "CMD-" + (1000 + api.orders().length + 1);
      var o = api.orders(); o.unshift(q); setJSON(K.orders, o); if (b) bg(b.insertOrder(q)); emit(); return q;
    },
    myOrders: function () { var s = api.session(); if (!s || !s.customer) return []; return api.orders().filter(function (o) { return o.customerId == s.customer.id; }); },
    myQuotes: function () { var s = api.session(); if (!s || !s.customer) return api.quotes(); return api.quotes().filter(function (o) { return o.customerId == s.customer.id; }); },

    // auth (mock)
    session: function () { return getJSON(K.session, null); },
    login: function (email, pass) {
      email = (email || "").trim().toLowerCase();
      if (email === "admin@grovia.demo" && pass === "admin") { var a = { role: "admin", name: "Admin GROVIA", email: email }; setJSON(K.session, a); emit(); return a; }
      var c = api.customers().filter(function (x) { return (x.email || "").toLowerCase() === email; })[0];
      if (c && (pass === "client" || pass === "demo")) { var s = { role: "client", name: c.contact, email: email, customer: c }; setJSON(K.session, s); emit(); return s; }
      // any email + "client" logs in as first demo customer
      if (pass === "client") { var c0 = api.customers()[0]; var s2 = { role: "client", name: c0.contact, email: c0.email, customer: c0 }; setJSON(K.session, s2); emit(); return s2; }
      return null;
    },
    loginDemo: function (role) {
      if (role === "admin") return api.login("admin@grovia.demo", "admin");
      return api.login("client@grovia.demo", "client");
    },
    logout: function () { try { localStorage.removeItem(K.session); } catch (e) {} delete MEM[K.session]; emit(); },

    // language
    lang: function () { return get(K.lang) || "fr"; },
    setLang: function (l) { set(K.lang, l); emit(); },

    // reset
    reset: function () { Object.keys(K).forEach(function (k) { try { localStorage.removeItem(K[k]); } catch (e) {} delete MEM[K[k]]; }); seed(); emit(); },

    // ---- connect & hydrate from backend (Supabase) ----
    backendStatus: function () { return window.Backend ? (window.Backend.enabled() ? window.Backend.status : "demo") : "demo"; },
    bootstrap: function () {
      var b = B();
      if (!b) { if (window.Backend) window.Backend.status = "demo"; return; }
      b.status = "connecting"; emit();
      b.fetchAll().then(function (data) {
        if (!data.products.length) {
          // first run on an empty database -> push the local seed up
          bg(b.seedProducts(api.products()));
          bg(b.seedCustomers(api.customers()));
          api.orders().forEach(function (o) { bg(b.insertOrder(o)); });
          bg(b.saveSettings(api.settings()));
        } else {
          setJSON(K.products, data.products);
          setJSON(K.customers, data.customers);
          setJSON(K.orders, data.orders);
          setJSON(K.quotes, data.quotes);
          if (data.settings) setJSON(K.settings, data.settings);
        }
        b.status = "live"; emit();
      }).catch(function (e) {
        b.status = "error"; b.lastError = (e && e.message) || String(e);
        if (window.console) console.error("GROVIA backend error:", b.lastError);
        emit();
      });
    }
  };

  seed();
  window.Store = api;
  // hydrate from backend if configured (async; re-renders via onChange when ready)
  try { api.bootstrap(); } catch (e) { if (window.console) console.warn("bootstrap:", e); }
})();
