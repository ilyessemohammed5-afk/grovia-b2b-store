/* ===== GROVIA B2B — Internal (Admin) interface ===== */
(function () {
  "use strict";
  var S = window.Store, U = window.UI;
  var t, tn, money, esc, icon, dir;
  function bind() { t = U.t; tn = U.tn; money = U.money; esc = U.esc; icon = U.icon; dir = U.dir; }

  var ADM = { section: "dash", prodSearch: "", prodCat: "all", custEdit: null };
  var charts = [];
  function destroyCharts() { charts.forEach(function (c) { try { c.destroy(); } catch (e) {} }); charts = []; }

  // ---------- shell ----------
  function shell(inner) {
    var items = [["dash", "chart"], ["products", "box"], ["inventory", "package"], ["orders", "cart"], ["quotes", "file"], ["customers", "users"], ["categories", "tag"], ["settings", "settings"]];
    var side = items.map(function (it) {
      var act = ADM.section === it[0] ? "active" : "";
      return '<a class="side-link ' + act + '" data-act="adm-nav" data-sec="' + it[0] + '">' + icon(it[1], "w-4 h-4 shrink-0") + '<span>' + esc(t("adm." + it[0])) + '</span></a>';
    }).join("");
    return '<div class="max-w-[1500px] mx-auto px-3 sm:px-5 py-5 grid lg:grid-cols-[230px_1fr] gap-5">' +
      '<aside class="lg:sticky lg:top-24 h-fit">' +
        '<div class="card p-3"><div class="flex items-center gap-2 px-2 pb-3 mb-2 border-b border-gray-100 dark:border-gray-800">' +
          icon("settings", "w-5 h-5 text-[var(--teal)]") + '<span class="font-bold text-sm">' + esc(t("adm.title")) + '</span></div>' +
          '<nav class="flex lg:flex-col gap-1 overflow-x-auto">' + side + '</nav>' +
          '<a href="#/" class="side-link mt-2 border-t border-gray-100 dark:border-gray-800 pt-3">' + icon("chevL", "w-4 h-4 flip") + t("adm.backstore") + '</a>' +
        '</div>' +
      '</aside>' +
      '<section class="min-w-0">' + inner + '</section>' +
    '</div>';
  }

  // ---------- DASHBOARD ----------
  function dash() {
    var orders = S.orders(), prods = S.products(), custs = S.customers(), quotes = S.quotes();
    var valid = orders.filter(function (o) { return o.status !== "cancelled"; });
    var revenue = valid.reduce(function (a, o) { return a + o.total; }, 0);
    var pending = orders.filter(function (o) { return o.status === "pending"; }).length;
    var low = prods.filter(function (p) { return p.stock <= S.settings().lowStock; }).length;
    var avg = valid.length ? Math.round(revenue / valid.length) : 0;
    var kpis = [
      ["adm.kpi.revenue", money(revenue), "coins", "teal"],
      ["adm.kpi.orders", orders.length, "cart", "blue"],
      ["adm.kpi.pending", pending, "clock", "amber"],
      ["adm.kpi.lowstock", low, "alert", "red"],
      ["adm.kpi.products", prods.length, "box", "teal"],
      ["adm.kpi.customers", custs.length, "users", "blue"],
      ["adm.kpi.avg", money(avg), "chart", "teal"],
      ["adm.kpi.quotes", quotes.length, "file", "amber"]
    ];
    var lowList = prods.filter(function (p) { return p.stock <= S.settings().lowStock; }).sort(function (a, b) { return a.stock - b.stock; }).slice(0, 6);
    return shell(
      '<h1 class="h-font text-2xl font-bold mb-5">' + t("adm.dash") + '</h1>' +
      '<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">' +
        kpis.map(function (k) {
          return '<div class="card p-4"><div class="flex items-center justify-between mb-2"><span class="text-xs text-gray-400">' + esc(t(k[0])) + '</span>' +
            '<span class="chip chip-' + k[3] + '">' + icon(k[2], "w-3.5 h-3.5") + '</span></div>' +
            '<div class="text-xl font-extrabold" style="color:var(--teal-dark)">' + k[1] + '</div></div>';
        }).join("") +
      '</div>' +
      '<div class="grid lg:grid-cols-3 gap-4 mb-5">' +
        '<div class="card p-4 lg:col-span-2"><div class="font-semibold text-sm mb-3">' + t("adm.revtrend") + '</div><canvas id="cRev" height="110"></canvas></div>' +
        '<div class="card p-4"><div class="font-semibold text-sm mb-3">' + t("adm.salesbycat") + '</div><canvas id="cCat" height="110"></canvas></div>' +
      '</div>' +
      '<div class="grid lg:grid-cols-2 gap-4">' +
        '<div class="card p-4"><div class="font-semibold text-sm mb-3">' + t("adm.recentorders") + '</div>' +
          '<div class="table-wrapper"><table class="tbl"><tbody>' +
          orders.slice(0, 6).map(function (o) { return '<tr><td class="font-mono text-xs">' + o.ref + '</td><td class="text-xs">' + esc(o.company) + '</td><td>' + U.statusChip(o.status) + '</td><td class="text-end font-semibold">' + money(o.total) + '</td></tr>'; }).join("") +
          '</tbody></table></div></div>' +
        '<div class="card p-4"><div class="font-semibold text-sm mb-3 flex items-center gap-2 text-red-500">' + icon("alert", "w-4 h-4") + t("adm.lowstockalert") + '</div>' +
          (lowList.length ? '<div class="space-y-2">' + lowList.map(function (p) {
            return '<div class="flex items-center justify-between text-sm"><span class="truncate me-2">' + esc(tn(p.name)) + '</span>' +
              '<span class="chip ' + (p.stock <= 0 ? 'chip-red' : 'chip-amber') + '">' + p.stock + '</span></div>';
          }).join("") + '</div>' : '<p class="text-sm text-gray-400">OK</p>') + '</div>' +
      '</div>'
    );
  }

  function drawDashCharts() {
    if (!window.Chart) return;
    destroyCharts();
    ["cRev", "cCat"].forEach(function (cid) { var ex = Chart.getChart && Chart.getChart(cid); if (ex) ex.destroy(); });
    var dark = document.documentElement.classList.contains("dark");
    var grid = dark ? "rgba(255,255,255,.08)" : "rgba(0,0,0,.06)", tick = dark ? "#94a3b8" : "#64748b";
    Chart.defaults.color = tick; Chart.defaults.font.family = "Inter,sans-serif";
    // revenue 30d
    var days = [], rev = []; var orders = S.orders();
    for (var i = 29; i >= 0; i--) {
      var d = new Date(Date.now() - i * 864e5); days.push(d.getDate() + "/" + (d.getMonth() + 1));
      var sum = orders.filter(function (o) { return o.status !== "cancelled" && new Date(o.date).toDateString() === d.toDateString(); }).reduce(function (a, o) { return a + o.total; }, 0);
      rev.push(sum);
    }
    var c1 = document.getElementById("cRev");
    if (c1) charts.push(new Chart(c1, { type: "line", data: { labels: days, datasets: [{ data: rev, borderColor: "#009780", backgroundColor: "rgba(0,151,128,.12)", fill: true, tension: .35, pointRadius: 0, borderWidth: 2 }] }, options: opts(grid, true) }));
    // by category
    var cats = S.categories(); var labels = [], vals = [];
    cats.forEach(function (c) {
      var v = 0; S.orders().forEach(function (o) { if (o.status === "cancelled") return; o.items.forEach(function (it) { var p = S.product(it.id); if (p && p.category === c.id) v += it.total; }); });
      labels.push(tn(c.name)); vals.push(v);
    });
    var c2 = document.getElementById("cCat");
    if (c2) charts.push(new Chart(c2, { type: "doughnut", data: { labels: labels, datasets: [{ data: vals, backgroundColor: ["#009780", "#5ec8b8", "#00786a", "#f5a623", "#3b82f6", "#a855f7"], borderWidth: 0 }] }, options: { plugins: { legend: { position: "bottom", labels: { boxWidth: 10, font: { size: 10 } } } }, cutout: "62%" } }));
  }
  function opts(grid, money_) {
    return { plugins: { legend: { display: false } }, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 8, font: { size: 9 } } }, y: { grid: { color: grid }, ticks: { font: { size: 9 } } } } };
  }

  // ---------- PRODUCTS ----------
  function products() {
    var cats = [{ id: "all", name: { fr: t("cat.all") } }].concat(S.categories());
    var list = S.products().filter(function (p) {
      if (ADM.prodCat !== "all" && p.category !== ADM.prodCat) return false;
      if (ADM.prodSearch) { var h = (tn(p.name) + " " + p.sku).toLowerCase(); if (h.indexOf(ADM.prodSearch.toLowerCase()) < 0) return false; }
      return true;
    });
    return shell(
      '<div class="flex flex-wrap items-center gap-3 mb-4"><h1 class="h-font text-2xl font-bold me-auto">' + t("adm.products") + '</h1>' +
        '<button data-act="adm-export-prod" class="btn btn-sm btn-outline">' + icon("file", "w-4 h-4") + t("adm.export") + '</button>' +
        '<button data-act="adm-add-prod" class="btn btn-sm btn-primary">' + t("adm.addproduct") + '</button></div>' +
      '<div class="flex flex-wrap gap-2 mb-4">' +
        '<input id="admProdSearch" class="inp !w-auto flex-1 min-w-[180px]" placeholder="' + esc(t("adm.search")) + '" value="' + esc(ADM.prodSearch) + '">' +
        '<select id="admProdCat" class="inp !w-auto">' + cats.map(function (c) { return '<option value="' + c.id + '" ' + (ADM.prodCat === c.id ? "selected" : "") + '>' + esc(tn(c.name)) + '</option>'; }).join("") + '</select>' +
      '</div>' +
      '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
        '<th>' + t("adm.name") + '</th><th>' + t("prod.sku") + '</th><th>' + t("adm.cat") + '</th><th class="text-end">' + t("adm.price") + '</th><th class="text-center">' + t("adm.stock") + '</th><th class="text-end">' + t("adm.actions") + '</th>' +
      '</tr></thead><tbody>' + list.map(function (p) {
        var cat = S.categories().filter(function (c) { return c.id === p.category; })[0];
        return '<tr><td><div class="flex items-center gap-2"><img src="' + p.img + '" class="w-9 h-9 rounded object-cover"><span class="font-medium text-sm line-clamp-2 max-w-[220px]">' + esc(tn(p.name)) + '</span></div></td>' +
          '<td class="font-mono text-xs">' + esc(p.sku) + '</td><td class="text-xs">' + esc(cat ? tn(cat.name) : "") + '</td>' +
          '<td class="text-end font-semibold">' + money(p.price) + '</td>' +
          '<td class="text-center"><span class="chip ' + (p.stock <= 0 ? 'chip-red' : (p.stock <= S.settings().lowStock ? 'chip-amber' : 'chip-green')) + '">' + p.stock + '</span></td>' +
          '<td class="text-end whitespace-nowrap"><button data-act="adm-edit-prod" data-id="' + p.id + '" class="btn btn-sm btn-ghost">' + icon("edit", "w-4 h-4") + '</button>' +
          '<button data-act="adm-del-prod" data-id="' + p.id + '" class="btn btn-sm btn-ghost text-red-500">' + icon("trash", "w-4 h-4") + '</button></td></tr>';
      }).join("") + '</tbody></table></div></div>'
    );
  }
  function editProduct(id) {
    var p = id ? Object.assign({}, S.product(id)) : { name: { fr: "", en: "", ar: "" }, desc: { fr: "", en: "", ar: "" }, category: S.categories()[0].id, price: 0, stock: 0, moq: 1, unit: "pcs", warranty: 2, weight: 1, rating: 4.5, reviews: 0, img: "images/prod-douchette.jpg", tiers: [], featured: false, finish: { fr: "Chromé" }, material: { fr: "Inox 304" } };
    var cats = S.categories();
    U.modal('<div class="p-6"><div class="flex items-center justify-between mb-4"><h2 class="h-font text-xl font-bold">' + (id ? t("adm.edit") : t("adm.addproduct")) + '</h2>' +
      '<button data-act="modal-close" class="w-8 h-8 grid place-items-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">' + icon("x", "w-4 h-4") + '</button></div>' +
      '<form id="prodForm" class="grid sm:grid-cols-2 gap-3">' +
        inp("name_fr", t("adm.name") + " (FR)", p.name.fr, "sm:col-span-2") +
        inp("name_en", "Name (EN)", p.name.en || "") + inp("name_ar", "الاسم (AR)", p.name.ar || "") +
        '<div><label class="lbl">' + t("adm.cat") + '</label><select name="category" class="inp">' + cats.map(function (c) { return '<option value="' + c.id + '" ' + (p.category === c.id ? "selected" : "") + '>' + esc(tn(c.name)) + '</option>'; }).join("") + '</select></div>' +
        inp("sku", t("prod.sku"), p.sku || "") +
        inp("price", t("adm.price") + " (" + U.curr() + ")", p.price, "", "number") + inp("stock", t("adm.stock"), p.stock, "", "number") +
        inp("moq", t("prod.moq"), p.moq, "", "number") + inp("warranty", t("prod.warranty"), p.warranty, "", "number") +
        inp("finish_fr", t("prod.finish"), p.finish ? p.finish.fr : "") + inp("material_fr", t("prod.material"), p.material ? p.material.fr : "") +
        '<div class="sm:col-span-2"><label class="lbl">' + t("adm.name") + ' — desc (FR)</label><textarea name="desc_fr" class="inp" rows="2">' + esc(p.desc ? p.desc.fr : "") + '</textarea></div>' +
        '<label class="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="featured" ' + (p.featured ? "checked" : "") + '> ' + t("home.featured") + '</label>' +
      '</form>' +
      '<div class="flex gap-2 justify-end mt-4"><button data-act="modal-close" class="btn btn-outline">' + t("adm.cancel") + '</button>' +
      '<button data-act="adm-save-prod" data-id="' + (id || "") + '" class="btn btn-primary">' + t("adm.save") + '</button></div></div>');
  }
  function inp(name, label, val, cls, type) { return '<div class="' + (cls || "") + '"><label class="lbl">' + esc(label) + '</label><input name="' + name + '" type="' + (type || "text") + '" class="inp" value="' + esc(val) + '"></div>'; }
  function saveProduct(id) {
    var f = document.getElementById("prodForm"); var g = function (n) { return (f.elements[n] || {}).value || ""; };
    var p = id ? Object.assign({}, S.product(id)) : {};
    p.name = { fr: g("name_fr"), en: g("name_en") || g("name_fr"), ar: g("name_ar") || g("name_fr") };
    p.desc = { fr: g("desc_fr"), en: g("desc_fr"), ar: g("desc_fr") };
    p.finish = { fr: g("finish_fr"), en: g("finish_fr"), ar: g("finish_fr") };
    p.material = { fr: g("material_fr"), en: g("material_fr"), ar: g("material_fr") };
    p.category = g("category"); p.sku = g("sku") || ("GRV-" + Date.now().toString().slice(-6));
    p.price = parseFloat(g("price")) || 0; p.stock = parseInt(g("stock")) || 0;
    p.moq = parseInt(g("moq")) || 1; p.warranty = parseInt(g("warranty")) || 2;
    p.featured = !!f.elements.featured.checked;
    if (!p.tiers || !p.tiers.length) { p.tiers = [{ min: p.moq, price: p.price }, { min: p.moq + 9, price: Math.round(p.price * .93) }, { min: p.moq + 49, price: Math.round(p.price * .87) }, { min: p.moq + 99, price: Math.round(p.price * .8) }]; }
    if (!p.img) p.img = "images/prod-douchette.jpg"; if (!p.unit) p.unit = "pcs"; if (!p.rating) p.rating = 4.5; if (!p.reviews) p.reviews = 0; if (!p.weight) p.weight = 1;
    S.saveProduct(p); U.closeModal(); U.toast(t("adm.saved"), "ok");
  }

  // ---------- INVENTORY ----------
  function inventory() {
    var list = S.products().slice().sort(function (a, b) { return a.stock - b.stock; });
    return shell('<h1 class="h-font text-2xl font-bold mb-4">' + t("adm.inventory") + '</h1>' +
      '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
      '<th>' + t("adm.name") + '</th><th>' + t("prod.sku") + '</th><th class="text-center">' + t("adm.stock") + '</th><th class="text-center">' + t("adm.status") + '</th><th class="text-end">' + t("adm.updstock") + '</th>' +
      '</tr></thead><tbody>' + list.map(function (p) {
        var st = p.stock <= 0 ? "chip-red" : (p.stock <= S.settings().lowStock ? "chip-amber" : "chip-green");
        var lbl = p.stock <= 0 ? t("prod.outstock") : (p.stock <= S.settings().lowStock ? t("prod.lowstock") : t("prod.stock"));
        return '<tr><td class="font-medium text-sm max-w-[260px] line-clamp-1">' + esc(tn(p.name)) + '</td><td class="font-mono text-xs">' + esc(p.sku) + '</td>' +
          '<td class="text-center font-bold">' + p.stock + '</td><td class="text-center"><span class="chip ' + st + '">' + esc(lbl) + '</span></td>' +
          '<td class="text-end"><div class="inline-flex items-center gap-1"><input class="inp !w-20 !py-1 text-center" value="' + p.stock + '" data-stockfor="' + p.id + '">' +
          '<button data-act="adm-set-stock" data-id="' + p.id + '" class="btn btn-sm btn-primary">' + icon("check", "w-4 h-4") + '</button></div></td></tr>';
      }).join("") + '</tbody></table></div></div>');
  }

  // ---------- ORDERS mgmt ----------
  function ordersMgmt() {
    var orders = S.orders();
    var statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
    return shell('<div class="flex items-center gap-3 mb-4"><h1 class="h-font text-2xl font-bold me-auto">' + t("adm.ordersmgmt") + '</h1>' +
      '<button data-act="adm-export-orders" class="btn btn-sm btn-outline">' + icon("file", "w-4 h-4") + t("adm.export") + '</button></div>' +
      '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
      '<th>' + t("orders.ref") + '</th><th>' + t("adm.customer") + '</th><th>' + t("orders.date") + '</th><th class="text-end">' + t("orders.total") + '</th><th>' + t("orders.status") + '</th><th class="text-end">' + t("adm.actions") + '</th>' +
      '</tr></thead><tbody>' + orders.map(function (o) {
        return '<tr><td class="font-mono text-xs font-semibold">' + o.ref + '</td><td class="text-sm">' + esc(o.company) + '</td>' +
          '<td class="text-xs text-gray-500 whitespace-nowrap">' + new Date(o.date).toLocaleDateString() + '</td>' +
          '<td class="text-end font-semibold">' + money(o.total) + '</td>' +
          '<td><select data-act="adm-order-status" data-ref="' + o.ref + '" class="inp !py-1 !w-auto text-xs st-' + o.status + '">' +
            statuses.map(function (s) { return '<option value="' + s + '" ' + (o.status === s ? "selected" : "") + '>' + esc(t("status." + s)) + '</option>'; }).join("") + '</select></td>' +
          '<td class="text-end"><button data-act="view-order" data-ref="' + o.ref + '" data-quote="0" class="btn btn-sm btn-ghost">' + icon("search", "w-4 h-4") + '</button></td></tr>';
      }).join("") + '</tbody></table></div></div>');
  }

  // ---------- QUOTES mgmt ----------
  function quotesMgmt() {
    var qs = S.quotes();
    return shell('<h1 class="h-font text-2xl font-bold mb-4">' + t("adm.quotes") + '</h1>' +
      (qs.length ? '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
        '<th>' + t("orders.ref") + '</th><th>' + t("adm.customer") + '</th><th>' + t("orders.date") + '</th><th class="text-end">' + t("orders.total") + '</th><th class="text-end">' + t("adm.actions") + '</th></tr></thead><tbody>' +
        qs.map(function (o) {
          return '<tr><td class="font-mono text-xs font-semibold">' + o.ref + '</td><td class="text-sm">' + esc(o.company) + '</td>' +
            '<td class="text-xs text-gray-500">' + new Date(o.date).toLocaleDateString() + '</td><td class="text-end font-semibold">' + money(o.total) + '</td>' +
            '<td class="text-end whitespace-nowrap"><button data-act="view-order" data-ref="' + o.ref + '" data-quote="1" class="btn btn-sm btn-ghost">' + icon("search", "w-4 h-4") + '</button>' +
            '<button data-act="convert-quote" data-ref="' + o.ref + '" class="btn btn-sm btn-primary">' + t("quotes.convert") + '</button></td></tr>';
        }).join("") + '</tbody></table></div></div>' : '<div class="card p-10 text-center text-gray-500">' + t("quotes.none") + '</div>'));
  }

  // ---------- CUSTOMERS ----------
  function customers() {
    var list = S.customers();
    return shell('<h1 class="h-font text-2xl font-bold mb-4">' + t("adm.custmgmt") + '</h1>' +
      '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
      '<th>' + t("co.company") + '</th><th>' + t("co.contact") + '</th><th>' + t("adm.tier") + '</th><th class="text-center">' + t("acc.discount") + '</th><th>' + t("acc.terms") + '</th><th class="text-end">' + t("adm.totalspent") + '</th><th></th>' +
      '</tr></thead><tbody>' + list.map(function (c) {
        var spent = S.orders().filter(function (o) { return o.customerId == c.id && o.status !== "cancelled"; }).reduce(function (a, o) { return a + o.total; }, 0);
        var tcls = { Standard: "chip-gray", Silver: "chip-blue", Gold: "chip-amber", Platinum: "chip-teal" }[c.tier] || "chip-gray";
        return '<tr><td><div class="font-semibold text-sm">' + esc(c.company) + '</div><div class="text-xs text-gray-400">' + esc(c.city) + '</div></td>' +
          '<td class="text-sm">' + esc(c.contact) + '<div class="text-xs text-gray-400">' + esc(c.email) + '</div></td>' +
          '<td><span class="chip ' + tcls + '">' + esc(c.tier) + '</span></td>' +
          '<td class="text-center font-semibold">' + c.discount + '%</td><td class="text-sm">' + esc(c.terms) + '</td>' +
          '<td class="text-end font-semibold">' + money(spent) + '</td>' +
          '<td class="text-end"><button data-act="adm-edit-cust" data-id="' + c.id + '" class="btn btn-sm btn-ghost">' + icon("edit", "w-4 h-4") + '</button></td></tr>';
      }).join("") + '</tbody></table></div></div>');
  }
  function editCustomer(id) {
    var c = S.customers().filter(function (x) { return x.id == id; })[0]; if (!c) return;
    var tiers = ["Standard", "Silver", "Gold", "Platinum"];
    U.modal('<div class="p-6"><div class="flex items-center justify-between mb-4"><h2 class="h-font text-xl font-bold">' + esc(c.company) + '</h2>' +
      '<button data-act="modal-close" class="w-8 h-8 grid place-items-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">' + icon("x", "w-4 h-4") + '</button></div>' +
      '<form id="custForm" class="grid sm:grid-cols-2 gap-3">' +
        inp("company", t("co.company"), c.company, "sm:col-span-2") + inp("contact", t("co.contact"), c.contact) + inp("email", t("co.email"), c.email) +
        inp("phone", t("co.phone"), c.phone) + inp("city", "Ville", c.city) +
        '<div><label class="lbl">' + t("adm.tier") + '</label><select name="tier" class="inp">' + tiers.map(function (x) { return '<option ' + (c.tier === x ? "selected" : "") + '>' + x + '</option>'; }).join("") + '</select></div>' +
        inp("discount", t("acc.discount") + " %", c.discount, "", "number") + inp("terms", t("acc.terms"), c.terms) +
        inp("credit", t("adm.creditlimit"), c.credit, "", "number") +
      '</form><div class="flex gap-2 justify-end mt-4"><button data-act="modal-close" class="btn btn-outline">' + t("adm.cancel") + '</button>' +
      '<button data-act="adm-save-cust" data-id="' + id + '" class="btn btn-primary">' + t("adm.save") + '</button></div></div>');
  }
  function saveCustomer(id) {
    var f = document.getElementById("custForm"); var c = Object.assign({}, S.customers().filter(function (x) { return x.id == id; })[0]);
    ["company", "contact", "email", "phone", "city", "tier", "terms"].forEach(function (k) { c[k] = f.elements[k].value; });
    c.discount = parseInt(f.elements.discount.value) || 0; c.credit = parseInt(f.elements.credit.value) || 0;
    S.saveCustomer(c); U.closeModal(); U.toast(t("adm.saved"), "ok");
  }

  // ---------- CATEGORIES ----------
  function categories() {
    return shell('<h1 class="h-font text-2xl font-bold mb-4">' + t("adm.categories") + '</h1>' +
      '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">' + S.categories().map(function (c) {
        var n = S.products().filter(function (p) { return p.category === c.id; }).length;
        var rev = 0; S.orders().forEach(function (o) { o.items.forEach(function (it) { var p = S.product(it.id); if (p && p.category === c.id && o.status !== "cancelled") rev += it.total; }); });
        return '<div class="card overflow-hidden"><img src="' + c.img + '" class="w-full h-28 object-cover">' +
          '<div class="p-4"><div class="font-bold">' + esc(tn(c.name)) + '</div>' +
          '<div class="flex justify-between mt-2 text-sm"><span class="text-gray-500">' + n + ' ' + t("filter.results") + '</span><span class="font-semibold" style="color:var(--teal-dark)">' + money(rev) + '</span></div></div></div>';
      }).join("") + '</div>');
  }

  // ---------- SETTINGS ----------
  function settings() {
    var s = S.settings();
    return shell('<h1 class="h-font text-2xl font-bold mb-4">' + t("adm.settings") + '</h1>' +
      '<div class="card p-6 max-w-lg"><form id="setForm" class="space-y-3">' +
        inp("company", t("adm.settings.company"), s.company) +
        '<div class="grid grid-cols-3 gap-3">' + inp("currency", t("adm.settings.curr"), s.currency) + inp("vat", t("adm.settings.vat"), s.vat, "", "number") + inp("lowStock", t("prod.lowstock"), s.lowStock, "", "number") + '</div>' +
      '</form><button data-act="adm-save-settings" class="btn btn-primary mt-4">' + t("adm.save") + '</button></div>');
  }
  function saveSettings() {
    var f = document.getElementById("setForm");
    S.saveSettings({ company: f.elements.company.value, currency: f.elements.currency.value || "DA", vat: parseFloat(f.elements.vat.value) || 20, lowStock: parseInt(f.elements.lowStock.value) || 15 });
    U.toast(t("adm.saved"), "ok");
  }

  // ---------- CSV export ----------
  function exportCSV(filename, rows) {
    var csv = rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n");
    var blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  }
  function exportProducts() {
    var rows = [["SKU", "Name", "Category", "Price", "Stock", "MOQ", "Warranty"]];
    S.products().forEach(function (p) { rows.push([p.sku, tn(p.name), p.category, p.price, p.stock, p.moq, p.warranty]); });
    exportCSV("grovia_products.csv", rows); U.toast("CSV", "ok");
  }
  function exportOrders() {
    var rows = [["Ref", "Company", "Date", "Items", "Subtotal", "VAT", "Total", "Status"]];
    S.orders().forEach(function (o) { rows.push([o.ref, o.company, new Date(o.date).toLocaleDateString(), o.items.length, o.subtotal, o.vat, o.total, o.status]); });
    exportCSV("grovia_orders.csv", rows); U.toast("CSV", "ok");
  }

  // ---------- render router ----------
  function render() {
    bind(); destroyCharts();
    var s = S.session();
    if (!s || s.role !== "admin") { location.hash = "#/login"; return ""; }
    var html;
    switch (ADM.section) {
      case "products": html = products(); break;
      case "inventory": html = inventory(); break;
      case "orders": html = ordersMgmt(); break;
      case "quotes": html = quotesMgmt(); break;
      case "customers": html = customers(); break;
      case "categories": html = categories(); break;
      case "settings": html = settings(); break;
      default: html = dash();
    }
    return html;
  }
  function afterRender() { if (ADM.section === "dash") setTimeout(drawDashCharts, 30); }

  window.Admin = {
    state: ADM, render: render, afterRender: afterRender, editProduct: editProduct, saveProduct: saveProduct,
    editCustomer: editCustomer, saveCustomer: saveCustomer, saveSettings: saveSettings,
    exportProducts: exportProducts, exportOrders: exportOrders, destroyCharts: destroyCharts
  };
})();
