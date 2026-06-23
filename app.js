/* ===== GROVIA B2B — Router + event wiring ===== */
(function () {
  "use strict";
  var S = window.Store, U = window.UI, A = window.Admin;

  function applyLang() {
    var l = S.lang();
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  }

  // robust route state — never depend solely on hashchange (sandboxed iframes can block it)
  var currentRoute = (location.hash || "#/");
  function route() { return currentRoute.replace(/^#/, ""); }
  function navigate(h) {
    if (!h) return;
    currentRoute = h.charAt(0) === "#" ? h : ("#" + h);
    try { if (location.hash !== currentRoute) location.hash = currentRoute; } catch (e) {}
    render();
  }
  window.GROVIA_NAV = navigate;

  function render() {
   try {
    applyLang();
    U.header(); U.footer();
    var r = route(), path = r.split("?")[0];
    var app = document.getElementById("app"), html = "";
    try { window.scrollTo(0, 0); } catch (e) {}
    if (path === "/" || path === "") html = U.home();
    else if (path === "/catalog") html = U.catalog();
    else if (path === "/cart") html = U.cart();
    else if (path === "/quickorder") html = U.quickOrder();
    else if (path === "/account") html = U.account();
    else if (path === "/orders") html = U.orders();
    else if (path === "/quotes") html = U.quotes();
    else if (path === "/favorites") html = U.favorites();
    else if (path === "/login") html = U.login();
    else if (path === "/admin") html = A.render();
    else html = U.home();
    app.innerHTML = html || "";
    if (path === "/admin") A.afterRender();
   } catch (err) {
    var a = document.getElementById("app");
    if (a) a.innerHTML = '<div style="max-width:680px;margin:60px auto;padding:24px" class="card"><h2 class="h-font text-xl font-bold mb-2">⚠️ Erreur</h2><pre style="white-space:pre-wrap;font-size:12px;color:#b91c1c">' + String(err && err.stack || err) + '</pre></div>';
    if (window.console) console.error("GROVIA render error:", err);
   }
  }

  // re-render on data changes (cart count, etc.) but preserve admin section
  var rerenderTimer;
  S.onChange(function () { clearTimeout(rerenderTimer); rerenderTimer = setTimeout(render, 20); });
  window.addEventListener("hashchange", function () { currentRoute = location.hash || "#/"; render(); });

  // ---------- global click delegation ----------
  document.addEventListener("click", function (e) {
    // 1) drive in-app hash navigation directly (works even if hashchange is blocked)
    var anchor = e.target.closest('a[href^="#"]');

    var el = e.target.closest("[data-act]");
    if (!el) {
      if (anchor) { e.preventDefault(); navigate(anchor.getAttribute("href")); }
      return;
    }
    var act = el.getAttribute("data-act"), id = el.getAttribute("data-id"), ref = el.getAttribute("data-ref");
    switch (act) {
      case "modal-close": case "modal-close-bg":
        if (act === "modal-close-bg" && e.target !== el) return;
        U.closeModal(); break;
      case "theme":
        document.documentElement.classList.toggle("dark"); if (A) A.destroyCharts(); render(); break;
      case "lang": S.setLang(el.getAttribute("data-lang")); break;
      case "logout": S.logout(); navigate("#/"); U.toast("👋", "ok"); break;
      case "reset-demo": S.reset(); navigate("#/"); U.toast("Demo reset", "ok"); break;

      // products / catalog
      case "open-prod": U.openProduct(id); break;
      case "quick-add": var p = S.product(id); S.addToCart(id, p ? p.moq : 1); U.toast(U.t("prod.added"), "ok"); break;
      case "fav": S.toggleFav(parseInt(id)); break;
      case "cat": U.catState.cat = el.getAttribute("data-cat"); U.catState.page = 1; navigate("#/catalog"); break;
      case "instock": break;
      case "page": U.catState.page = parseInt(el.getAttribute("data-page")); render(); break;

      // product modal qty
      case "modal-qty": {
        var inEl = document.getElementById("modalQty"); var v = (parseInt(inEl.value) || 1) + parseInt(el.getAttribute("data-d"));
        var pr = S.product(id); if (v < 1) v = 1; inEl.value = v; break;
      }
      case "add-modal": {
        var q = parseInt((document.getElementById("modalQty") || {}).value) || 1;
        S.addToCart(id, q); U.closeModal(); U.toast(U.t("prod.added"), "ok"); break;
      }

      // cart
      case "cart-qty": { var l2 = S.cart().filter(function (x) { return x.id == id; })[0]; if (l2) S.setCartQty(id, l2.qty + parseInt(el.getAttribute("data-d"))); break; }
      case "cart-rm": S.removeFromCart(parseInt(id)); break;
      case "cart-clear": S.clearCart(); break;
      case "checkout": if (!S.session()) { U.toast(U.t("login.sub"), "err"); navigate("#/login"); } else U.openCheckout(false); break;
      case "checkout-quote": U.openCheckout(true); break;
      case "submit-order": U.submitOrder(el.getAttribute("data-quote") === "1"); break;

      // quick order
      case "qo-add": U.qoAdd(); break;

      // orders / quotes
      case "view-order": U.viewOrder(ref, el.getAttribute("data-quote") === "1"); break;
      case "reorder": { var o = S.orders().filter(function (x) { return x.ref == ref; })[0]; if (o) { o.items.forEach(function (it) { S.addToCart(it.id, it.qty); }); U.toast(U.t("prod.added"), "ok"); navigate("#/cart"); } break; }
      case "convert-quote": { var nc = S.convertQuote(ref); if (nc) U.toast(nc.ref, "ok"); break; }
      case "print": window.print(); break;

      // login
      case "do-login": {
        var f = document.getElementById("loginForm");
        var u = S.login(f.elements.email.value, f.elements.password.value);
        if (u) { U.toast("✓", "ok"); navigate(u.role === "admin" ? "#/admin" : "#/account"); } else U.toast(U.t("login.bad"), "err"); break;
      }
      case "demo-login": { var u2 = S.loginDemo(el.getAttribute("data-role")); if (u2) navigate(u2.role === "admin" ? "#/admin" : "#/account"); break; }

      // ===== admin =====
      case "adm-nav": A.state.section = el.getAttribute("data-sec"); render(); break;
      case "adm-add-prod": A.editProduct(null); break;
      case "adm-edit-prod": A.editProduct(parseInt(id)); break;
      case "adm-save-prod": A.saveProduct(el.getAttribute("data-id") ? parseInt(el.getAttribute("data-id")) : null); break;
      case "adm-del-prod": if (confirm(U.t("adm.confirmdel"))) { S.deleteProduct(parseInt(id)); U.toast(U.t("adm.saved"), "ok"); } break;
      case "adm-set-stock": { var inp = document.querySelector('[data-stockfor="' + id + '"]'); S.updateStock(parseInt(id), inp.value); U.toast(U.t("adm.saved"), "ok"); break; }
      case "adm-edit-cust": A.editCustomer(parseInt(id)); break;
      case "adm-save-cust": A.saveCustomer(parseInt(el.getAttribute("data-id"))); break;
      case "adm-save-settings": A.saveSettings(); break;
      case "adm-export-prod": A.exportProducts(); break;
      case "adm-export-orders": A.exportOrders(); break;
    }
    // 2) if the clicked element is also a hash-link, navigate after its action ran
    if (anchor) { e.preventDefault(); navigate(anchor.getAttribute("href")); }
  });

  // ---------- change events (selects, checkboxes, search) ----------
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.id === "sortSel") { U.catState.sort = el.value; U.catState.page = 1; render(); }
    else if (el.getAttribute("data-act") === "instock") { U.catState.inStock = el.checked; U.catState.page = 1; render(); }
    else if (el.getAttribute("data-act") === "adm-order-status") { S.setOrderStatus(el.getAttribute("data-ref"), el.value); U.toast(U.t("adm.saved"), "ok"); }
    else if (el.id === "admProdCat") { A.state.prodCat = el.value; render(); }
  });

  // ---------- search (debounced) ----------
  var searchTimer;
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "globalSearch" || el.id === "catSearch") {
      clearTimeout(searchTimer);
      var v = el.value, foc = el.id;
      searchTimer = setTimeout(function () {
        U.catState.q = v; U.catState.page = 1;
        if (route().split("?")[0] !== "/catalog") { location.hash = "#/catalog"; }
        else { render(); var n = document.getElementById(foc) || document.getElementById("catSearch") || document.getElementById("globalSearch"); if (n) { n.focus(); n.setSelectionRange(v.length, v.length); } }
      }, 300);
    } else if (el.id === "admProdSearch") {
      clearTimeout(searchTimer);
      var val = el.value;
      searchTimer = setTimeout(function () { A.state.prodSearch = val; render(); var n = document.getElementById("admProdSearch"); if (n) { n.focus(); n.setSelectionRange(val.length, val.length); } }, 300);
    }
  });

  // ---------- modal qty direct input commit ----------
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") U.closeModal(); });

  // boot
  render();
})();
