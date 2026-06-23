/* ===== GROVIA B2B — UI helpers + client storefront views ===== */
(function () {
  "use strict";
  var S = window.Store;

  // ---------- i18n / formatting ----------
  function lang() { return S.lang(); }
  function dir() { return lang() === "ar" ? "rtl" : "ltr"; }
  function t(k) { var L = S.i18n[lang()] || {}; return (k in L) ? L[k] : (S.i18n.fr[k] || k); }
  function tn(obj) { if (!obj) return ""; return obj[lang()] || obj.fr || obj.en || ""; }
  function curr() { return S.settings().currency || "DH"; }
  function money(n) {
    n = Math.round(n || 0);
    var s = n.toLocaleString(lang() === "ar" ? "fr-DZ" : (lang() === "en" ? "en-US" : "fr-FR"));
    return lang() === "ar" ? (s + " " + curr()) : (s + " " + curr());
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---------- icons (lucide-style) ----------
  var IC = {
    cart: 'M6 6h15l-1.5 9h-12zM6 6 5 3H2M9 20a1 1 0 100 2 1 1 0 000-2M18 20a1 1 0 100 2 1 1 0 000-2',
    search: 'M11 19a8 8 0 100-16 8 8 0 000 16M21 21l-4.3-4.3',
    user: 'M20 21a8 8 0 10-16 0M12 11a4 4 0 100-8 4 4 0 000 8',
    heart: 'M20.8 5.6a5.5 5.5 0 00-7.8 0L12 6.6l-1-1a5.5 5.5 0 10-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 000-7.8z',
    box: 'M21 8 12 3 3 8m18 0v8l-9 5-9-5V8m18 0-9 5m0 0L3 8m9 5v9',
    grid: 'M3 3h8v8H3zM13 3h8v8h-8zM13 13h8v8h-8zM3 13h8v8H3z',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    chart: 'M3 3v18h18M7 14l4-4 4 4 5-6',
    users: 'M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8M22 21v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.7',
    tag: 'M20.6 13.4 12 22l-9-9V3h10zM7.5 7.5h.01',
    settings: 'M12 15a3 3 0 100-6 3 3 0 000 6M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 007 19.4a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003.5 15H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 7a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009 3.5V3a2 2 0 114 0v.1A1.6 1.6 0 0015 4.6a1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1A1.6 1.6 0 0021 9.4V11a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z',
    truck: 'M1 3h15v13H1zM16 8h4l3 3v5h-7M5.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3M18.5 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3',
    shield: 'M12 2 4 5v6c0 5 3.4 8.5 8 10 4.6-1.5 8-5 8-10V5z',
    coins: 'M8 14a6 6 0 100-12 6 6 0 000 12M16 22a6 6 0 100-12 6 6 0 000 12M8 8h.01',
    package: 'M16 16v-3M21 8 12 3 3 8m18 0v8l-9 5-9-5V8m18 0-9 5m0 0L3 8',
    plus: 'M12 5v14M5 12h14', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',
    trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', x: 'M18 6 6 18M6 6l12 12',
    check: 'M20 6 9 17l-5-5', chevR: 'M9 18l6-6-6-6', chevL: 'M15 18l-6-6 6-6',
    moon: 'M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z', sun: 'M12 17a5 5 0 100-10 5 5 0 000 10M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
    globe: 'M12 22a10 10 0 100-20 10 10 0 000 20M2 12h20M12 2a15 15 0 010 20 15 15 0 010-20',
    file: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M9 13h6M9 17h6', alert: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L14.4 3.9a2 2 0 00-3.4 0z',
    droplets: 'M7 16.3A4 4 0 116 9.5C7 8 8.5 5.5 8.5 5.5S10 8 11 9.5a4 4 0 01-4 6.8zM12.5 19a3.5 3.5 0 003-5.3S13.5 11 13 10c-.5 1-2.5 3.7-2.5 3.7A3.5 3.5 0 0012.5 19z',
    wrench: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.7 2.7-2.4-2.4z', shower: 'M4 4 2.5 8M12 2a3 3 0 013 3v3M5 12h.01M9 13h.01M13 14h.01M7 16h.01M11 17h.01M17 12h.01',
    grip: 'M5 9h14M5 15h14M9 5v14M15 5v14', merge: 'M6 3v12M18 9a3 3 0 01-3 3H6M15 6l3 3-3 3', circle: 'M12 22a10 10 0 100-20 10 10 0 000 20',
    logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9', clock: 'M12 22a10 10 0 100-20 10 10 0 000 20M12 6v6l4 2',
    star: 'M12 2l3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4L5.8 21l1.2-7-5-4.8 7-.9z', menu: 'M3 12h18M3 6h18M3 18h18'
  };
  function icon(n, cls) {
    var fill = (n === "star" || n === "heart-f") ? 'currentColor' : 'none';
    var name = n === "heart-f" ? "heart" : n;
    return '<svg class="' + (cls || "w-5 h-5") + '" viewBox="0 0 24 24" fill="' + fill + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      (IC[name] || "").split("M").filter(Boolean).map(function (p) { return '<path d="M' + p + '"/>'; }).join("") + '</svg>';
  }

  // ---------- toast & modal ----------
  function toast(msg, kind) {
    var root = document.getElementById("toast-root");
    var d = document.createElement("div"); d.className = "toast " + (kind || "");
    d.innerHTML = icon(kind === "err" ? "alert" : "check", "w-4 h-4") + "<span>" + esc(msg) + "</span>";
    root.appendChild(d); setTimeout(function () { d.style.opacity = "0"; setTimeout(function () { d.remove(); }, 300); }, 2600);
  }
  function modal(html) {
    var r = document.getElementById("modal-root");
    r.innerHTML = '<div class="modal-bg" data-act="modal-close-bg"><div class="modal-card" dir="' + dir() + '">' + html + '</div></div>';
    document.body.style.overflow = "hidden";
  }
  function closeModal() { document.getElementById("modal-root").innerHTML = ""; document.body.style.overflow = ""; }

  // ---------- HEADER ----------
  function header() {
    var s = S.session(), cnt = S.cartCount(), L = lang();
    var navItems = [["#/catalog", "nav.catalog"], ["#/quickorder", "nav.quickorder"]];
    if (s && s.role === "client") navItems.push(["#/orders", "nav.orders"], ["#/quotes", "nav.quotes"], ["#/favorites", "nav.favorites"]);
    var route = location.hash || "#/";
    var nav = navItems.map(function (n) {
      var act = route.indexOf(n[0].slice(1)) === 0 ? "active" : "";
      return '<a class="nav-link ' + act + '" href="' + n[0] + '">' + esc(t(n[1])) + '</a>';
    }).join("");

    var langBtns = ["fr", "en", "ar"].map(function (l) {
      return '<button data-act="lang" data-lang="' + l + '" class="px-2 py-1 rounded text-xs font-semibold ' +
        (l === L ? 'bg-white/25 text-white' : 'text-white/70 hover:text-white') + '">' + l.toUpperCase() + '</button>';
    }).join("");

    var bs = S.backendStatus();
    var bsMap = { live: ["#34d399", "Live"], connecting: ["#fbbf24", "…"], error: ["#f87171", "Offline"], demo: ["#cbd5e1", "Demo"] };
    var bi = bsMap[bs] || bsMap.demo;
    var statusBadge = '<span class="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/80 me-1" title="' + (bs === "error" ? "Backend error — see console" : (bs === "live" ? "Connected to live database" : (bs === "demo" ? "Local demo mode (browser only)" : "Connecting…"))) + '">' +
      '<span style="width:7px;height:7px;border-radius:99px;display:inline-block;background:' + bi[0] + '"></span>' + bi[1] + '</span>';

    var userArea = s
      ? '<div class="flex items-center gap-2">' +
          (s.role === "admin"
            ? '<a href="#/admin" class="btn btn-sm btn-outline !border-white !text-white hover:!bg-white/15">' + icon("settings", "w-4 h-4") + '<span class="hidden sm:inline">' + esc(t("nav.admin")) + '</span></a>'
            : '<a href="#/account" class="nav-link !text-white/90 hidden sm:flex items-center gap-1">' + icon("user", "w-4 h-4") + esc(s.customer ? s.customer.company : s.name) + '</a>') +
          '<button data-act="logout" class="btn btn-sm btn-ghost !text-white/80 hover:!bg-white/10" title="' + esc(t("nav.logout")) + '">' + icon("logout", "w-4 h-4") + '</button>' +
        '</div>'
      : '<a href="#/login" class="btn btn-sm btn-ghost !text-white hover:!bg-white/15">' + icon("user", "w-4 h-4") + '<span class="hidden sm:inline">' + esc(t("nav.login")) + '</span></a>';

    document.getElementById("app-header").innerHTML =
      // top strip
      '<div class="hero-grad text-white">' +
        '<div class="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between text-xs">' +
          '<span class="hidden sm:flex items-center gap-2 text-white/90">' + icon("shield", "w-3.5 h-3.5") + esc(t("brand.tagline")) + '</span>' +
          '<div class="flex items-center gap-1.5 ms-auto">' + statusBadge + langBtns +
            '<button data-act="theme" class="ms-1 p-1.5 rounded text-white/80 hover:bg-white/10" title="Theme">' + icon("moon", "w-4 h-4") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      // main bar
      '<div class="bg-white/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-100 dark:border-gray-800">' +
        '<div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4">' +
          '<a href="#/" class="flex items-center gap-2.5 shrink-0">' +
            '<span class="grid place-items-center w-9 h-9 rounded-xl text-white" style="background:var(--teal)">' + icon("droplets", "w-5 h-5") + '</span>' +
            '<span class="brand-word text-xl" style="color:var(--teal-dark)">GROVIA</span>' +
            '<span class="hidden md:inline chip chip-teal ms-1">B2B</span>' +
          '</a>' +
          '<nav class="hidden lg:flex items-center gap-6 ms-4">' + nav + '</nav>' +
          '<div class="flex-1 hidden md:block max-w-md mx-auto">' +
            '<div class="relative">' +
              '<span class="absolute inset-y-0 start-3 grid place-items-center text-gray-400">' + icon("search", "w-4 h-4") + '</span>' +
              '<input id="globalSearch" class="inp ps-9" placeholder="' + esc(t("filter.search")) + '" value="">' +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 ms-auto">' +
            userArea +
            '<a href="#/cart" class="relative btn btn-sm btn-primary">' + icon("cart", "w-4 h-4") +
              '<span class="hidden sm:inline">' + esc(t("nav.cart")) + '</span>' +
              (cnt ? '<span class="absolute -top-2 -end-2 min-w-[20px] h-5 px-1 grid place-items-center rounded-full bg-amber-400 text-[11px] font-bold text-gray-900">' + cnt + '</span>' : '') +
            '</a>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  // ---------- FOOTER ----------
  function footer() {
    document.getElementById("app-footer").innerHTML =
      '<footer class="bg-gray-900 text-gray-300 mt-16 no-print">' +
        '<div class="max-w-7xl mx-auto px-6 py-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">' +
          '<div><div class="brand-word text-2xl text-white mb-3">GROVIA</div>' +
            '<p class="text-sm text-gray-400 leading-relaxed">' + esc(t("home.sub")) + '</p></div>' +
          '<div><div class="text-white font-semibold text-sm mb-3">' + esc(t("home.cats")) + '</div>' +
            '<ul class="space-y-2 text-sm">' + S.categories().map(function (c) { return '<li><a class="foot-l" href="#/catalog?cat=' + c.id + '">' + esc(tn(c.name)) + '</a></li>'; }).join("") + '</ul></div>' +
          '<div><div class="text-white font-semibold text-sm mb-3">B2B</div>' +
            '<ul class="space-y-2 text-sm"><li><a class="foot-l" href="#/quickorder">' + esc(t("nav.quickorder")) + '</a></li>' +
            '<li><a class="foot-l" href="#/login">' + esc(t("nav.login")) + '</a></li>' +
            '<li><a class="foot-l" href="#/cart">' + esc(t("home.cta2")) + '</a></li></ul></div>' +
          '<div><div class="text-white font-semibold text-sm mb-3">Contact</div>' +
            '<ul class="space-y-2 text-sm text-gray-400"><li>contact@grovia.dz</li><li>+213 21-000000</li><li>Alger, Algérie</li></ul>' +
            '<button data-act="reset-demo" class="mt-4 text-xs text-gray-500 hover:text-gray-300 underline">Reset demo data</button></div>' +
        '</div>' +
        '<div class="border-t border-white/10 py-4 text-center text-xs text-gray-500">© ' + new Date().getFullYear() + ' GROVIA — Plateforme B2B. Tous droits réservés.</div>' +
      '</footer>';
  }

  // ---------- product helpers ----------
  function stockChip(p) {
    if (p.stock <= 0) return '<span class="chip chip-gray">' + icon("clock", "w-3 h-3") + t("prod.outstock") + '</span>';
    if (p.stock <= S.settings().lowStock) return '<span class="chip chip-amber">' + t("prod.lowstock") + ' · ' + p.stock + '</span>';
    return '<span class="chip chip-green">' + t("prod.stock") + ' · ' + p.stock + '</span>';
  }
  function ratingStars(r) {
    var full = Math.round(r); var out = "";
    for (var i = 0; i < 5; i++) out += '<span style="color:' + (i < full ? "#f5a623" : "#d1d5db") + '">' + icon("star", "w-3.5 h-3.5") + '</span>';
    return '<span class="inline-flex items-center">' + out + '</span>';
  }
  function productCard(p) {
    var fav = S.isFav(p.id);
    return '<div class="prod-card card overflow-hidden flex flex-col">' +
      '<div class="relative">' +
        '<img src="' + p.img + '" alt="' + esc(tn(p.name)) + '" class="prod-img cursor-pointer" data-act="open-prod" data-id="' + p.id + '" loading="lazy">' +
        (p.featured ? '<span class="absolute top-2 start-2 chip chip-teal">★</span>' : '') +
        '<button data-act="fav" data-id="' + p.id + '" class="absolute top-2 end-2 w-8 h-8 grid place-items-center rounded-full bg-white/90 dark:bg-gray-900/90 ' + (fav ? 'text-red-500' : 'text-gray-400') + ' hover:text-red-500 shadow">' + icon(fav ? "heart-f" : "heart", "w-4 h-4") + '</button>' +
      '</div>' +
      '<div class="p-3.5 flex flex-col flex-1">' +
        '<div class="flex items-center justify-between mb-1">' +
          '<span class="text-[11px] font-mono text-gray-400">' + esc(p.sku) + '</span>' + ratingStars(p.rating) +
        '</div>' +
        '<h3 class="font-semibold text-sm leading-snug line-clamp-2 cursor-pointer hover:text-[var(--teal)] mb-1.5" data-act="open-prod" data-id="' + p.id + '">' + esc(tn(p.name)) + '</h3>' +
        '<div class="mt-auto pt-2">' +
          '<div class="flex items-end justify-between mb-2">' +
            '<div><div class="text-[11px] text-gray-400">' + t("prod.from") + '</div>' +
              '<div class="text-lg font-bold" style="color:var(--teal-dark)">' + money(S.netUnit(p, Math.max(p.moq, 100))) + '</div></div>' +
            '<div class="text-end">' + stockChip(p) + '<div class="text-[11px] text-gray-400 mt-1">' + t("prod.moq") + ': ' + p.moq + '</div></div>' +
          '</div>' +
          '<div class="flex gap-2">' +
            '<button data-act="quick-add" data-id="' + p.id + '" class="btn btn-sm btn-primary flex-1" ' + (p.stock <= 0 ? '' : '') + '>' + icon("cart", "w-4 h-4") + t("prod.add") + '</button>' +
            '<button data-act="open-prod" data-id="' + p.id + '" class="btn btn-sm btn-outline">' + t("prod.details") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  // ---------- VIEW: HOME ----------
  function home() {
    var cats = S.categories();
    var featured = S.products().filter(function (p) { return p.featured; }).slice(0, 8);
    return '' +
    '<section class="hero-grad text-white">' +
      '<div class="max-w-7xl mx-auto px-6 py-16 sm:py-24 grid lg:grid-cols-2 gap-10 items-center">' +
        '<div>' +
          '<span class="chip glass !text-white mb-5">' + icon("shield", "w-3.5 h-3.5") + esc(t("brand.tagline")) + '</span>' +
          '<h1 class="h-font text-4xl sm:text-5xl font-extrabold leading-tight mb-4">' + esc(t("home.hero1")) + '<br><span class="text-amber-300">' + esc(t("home.hero2")) + '</span></h1>' +
          '<p class="text-white/90 text-lg max-w-lg mb-7">' + esc(t("home.sub")) + '</p>' +
          '<div class="flex flex-wrap gap-3">' +
            '<a href="#/catalog" class="btn btn-primary !bg-white !text-[var(--teal-dark)] hover:!bg-amber-300">' + esc(t("home.cta")) + ' ' + icon("chevR", "w-4 h-4 flip") + '</a>' +
            '<a href="#/quickorder" class="btn btn-outline !border-white !text-white hover:!bg-white/15">' + esc(t("home.cta2")) + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="hidden lg:block relative">' +
          '<img src="images/hero-bathroom.jpg" class="rounded-2xl shadow-2xl w-full object-cover h-[380px]">' +
          '<div class="absolute -bottom-5 -start-5 glass rounded-xl p-4 text-white"><div class="text-3xl font-extrabold">100+</div><div class="text-xs text-white/80">' + esc(t("filter.results")) + '</div></div>' +
        '</div>' +
      '</div>' +
    '</section>' +
    // feature bar
    '<section class="bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800">' +
      '<div class="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">' +
        [["coins", "home.feat1t", "home.feat1s"], ["shield", "home.feat2t", "home.feat2s"], ["truck", "home.feat3t", "home.feat3s"], ["file", "home.feat4t", "home.feat4s"]].map(function (f) {
          return '<div class="flex items-start gap-3"><span class="shrink-0 w-11 h-11 grid place-items-center rounded-xl text-white" style="background:var(--teal)">' + icon(f[0], "w-5 h-5") + '</span>' +
            '<div><div class="font-semibold text-sm">' + esc(t(f[1])) + '</div><div class="text-xs text-gray-500">' + esc(t(f[2])) + '</div></div></div>';
        }).join("") +
      '</div>' +
    '</section>' +
    // categories
    '<section class="max-w-7xl mx-auto px-6 py-14">' +
      '<h2 class="h-font text-2xl font-bold mb-1">' + esc(t("home.cats")) + '</h2>' +
      '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">' +
        cats.map(function (c) {
          var n = S.products().filter(function (p) { return p.category === c.id; }).length;
          return '<a href="#/catalog?cat=' + c.id + '" class="prod-card card overflow-hidden group">' +
            '<div class="relative h-40"><img src="' + c.img + '" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">' +
            '<div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>' +
            '<div class="absolute bottom-0 p-4 text-white"><div class="font-bold text-lg">' + esc(tn(c.name)) + '</div><div class="text-xs text-white/80">' + n + ' ' + t("filter.results") + '</div></div></div></a>';
        }).join("") +
      '</div>' +
    '</section>' +
    // featured
    '<section class="bg-white dark:bg-gray-900/40 py-14"><div class="max-w-7xl mx-auto px-6">' +
      '<div class="flex items-center justify-between mb-6"><h2 class="h-font text-2xl font-bold">' + esc(t("home.featured")) + '</h2>' +
      '<a href="#/catalog" class="nav-link">' + esc(t("home.viewall")) + ' ' + icon("chevR", "w-4 h-4 flip inline") + '</a></div>' +
      '<div class="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">' + featured.map(productCard).join("") + '</div>' +
    '</div></section>';
  }

  // ---------- VIEW: CATALOG ----------
  var catState = { cat: "all", q: "", sort: "featured", inStock: false, page: 1, per: 12 };
  function parseQuery() {
    var h = location.hash.split("?")[1] || ""; var p = new URLSearchParams(h);
    if (p.get("cat")) catState.cat = p.get("cat");
    if (p.get("q")) catState.q = p.get("q");
  }
  function filtered() {
    var L = lang();
    var arr = S.products().filter(function (p) {
      if (catState.cat !== "all" && p.category !== catState.cat) return false;
      if (catState.inStock && p.stock <= 0) return false;
      if (catState.q) {
        var hay = (tn(p.name) + " " + p.sku + " " + tn(p.desc)).toLowerCase();
        if (hay.indexOf(catState.q.toLowerCase()) < 0) return false;
      }
      return true;
    });
    arr.sort(function (a, b) {
      switch (catState.sort) {
        case "priceasc": return S.netUnit(a, 100) - S.netUnit(b, 100);
        case "pricedesc": return S.netUnit(b, 100) - S.netUnit(a, 100);
        case "name": return tn(a.name).localeCompare(tn(b.name));
        case "stock": return b.stock - a.stock;
        default: return (b.featured - a.featured) || (b.rating - a.rating);
      }
    });
    return arr;
  }
  function catalog() {
    parseQuery();
    var all = filtered();
    var pages = Math.max(1, Math.ceil(all.length / catState.per));
    if (catState.page > pages) catState.page = 1;
    var pageItems = all.slice((catState.page - 1) * catState.per, catState.page * catState.per);
    var cats = [{ id: "all", name: { fr: t("cat.all"), en: t("cat.all"), ar: t("cat.all") } }].concat(S.categories());

    var sortOpts = [["featured", "sort.featured"], ["priceasc", "sort.priceasc"], ["pricedesc", "sort.pricedesc"], ["name", "sort.name"], ["stock", "sort.stock"]];
    return '<div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">' +
      // toolbar
      '<div class="flex flex-col lg:flex-row gap-3 lg:items-center mb-6">' +
        '<div class="relative flex-1 md:hidden"><span class="absolute inset-y-0 start-3 grid place-items-center text-gray-400">' + icon("search", "w-4 h-4") + '</span>' +
          '<input id="catSearch" class="inp ps-9" placeholder="' + esc(t("filter.search")) + '" value="' + esc(catState.q) + '"></div>' +
        '<div class="flex gap-2 items-center overflow-x-auto pb-1 flex-1">' +
          cats.map(function (c) {
            return '<button data-act="cat" data-cat="' + c.id + '" class="chip ' + (catState.cat === c.id ? 'chip-teal' : 'chip-gray') + ' whitespace-nowrap !px-3 !py-1.5">' + esc(tn(c.name)) + '</button>';
          }).join("") +
        '</div>' +
        '<div class="flex items-center gap-2 shrink-0">' +
          '<label class="flex items-center gap-1.5 text-xs font-medium"><input type="checkbox" data-act="instock" ' + (catState.inStock ? "checked" : "") + '> ' + esc(t("filter.instock")) + '</label>' +
          '<select id="sortSel" class="inp !py-1.5 !w-auto text-sm">' + sortOpts.map(function (o) { return '<option value="' + o[0] + '" ' + (catState.sort === o[0] ? "selected" : "") + '>' + esc(t(o[1])) + '</option>'; }).join("") + '</select>' +
        '</div>' +
      '</div>' +
      '<div class="text-sm text-gray-500 mb-4">' + all.length + ' ' + t("filter.results") + '</div>' +
      '<div class="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-4">' + pageItems.map(productCard).join("") + '</div>' +
      (pages > 1 ? '<div class="flex justify-center items-center gap-1.5 mt-8">' +
        Array.from({ length: pages }, function (_, i) {
          return '<button data-act="page" data-page="' + (i + 1) + '" class="w-9 h-9 rounded-lg text-sm font-semibold ' + (catState.page === i + 1 ? 'bg-[var(--teal)] text-white' : 'card hover:bg-gray-50 dark:hover:bg-gray-800') + '">' + (i + 1) + '</button>';
        }).join("") + '</div>' : '') +
    '</div>';
  }

  // ---------- product modal ----------
  function openProduct(id) {
    var p = S.product(id); if (!p) return;
    var qty = Math.max(p.moq, 1);
    var tiers = p.tiers.slice().sort(function (a, b) { return a.min - b.min; });
    var d = S.customerDiscount();
    var tierRows = tiers.map(function (tr, i) {
      var max = tiers[i + 1] ? (tiers[i + 1].min - 1) : "+";
      var net = Math.round(tr.price * (1 - d / 100));
      return '<tr><td class="font-medium">' + tr.min + (max === "+" ? "+" : "–" + max) + ' ' + p.unit + '</td>' +
        '<td class="text-end font-bold" style="color:var(--teal-dark)">' + money(net) + '</td>' +
        '<td class="text-end text-xs text-green-600">' + (i > 0 ? "-" + Math.round((1 - tr.price / tiers[0].price) * 100) + "%" : "—") + '</td></tr>';
    }).join("");
    modal(
      '<div class="relative">' +
        '<button data-act="modal-close" class="absolute top-3 end-3 z-10 w-9 h-9 grid place-items-center rounded-full bg-white/90 dark:bg-gray-800 shadow">' + icon("x", "w-4 h-4") + '</button>' +
        '<div class="grid md:grid-cols-2">' +
          '<img src="' + p.img + '" class="w-full h-64 md:h-full object-cover md:rounded-s-[1.1rem]">' +
          '<div class="p-6">' +
            '<div class="flex items-center gap-2 mb-2">' + stockChip(p) + '<span class="text-xs font-mono text-gray-400">' + esc(p.sku) + '</span></div>' +
            '<h2 class="h-font text-xl font-bold mb-1">' + esc(tn(p.name)) + '</h2>' +
            '<div class="flex items-center gap-2 mb-3">' + ratingStars(p.rating) + '<span class="text-xs text-gray-400">(' + p.reviews + ')</span></div>' +
            '<p class="text-sm text-gray-500 mb-4">' + esc(tn(p.desc)) + '</p>' +
            '<div class="grid grid-cols-2 gap-2 text-xs mb-4">' +
              specRow("prod.material", tn(p.material)) + specRow("prod.finish", tn(p.finish)) +
              specRow("prod.warranty", p.warranty + " " + t("prod.years")) + specRow("prod.weight", p.weight + " kg") +
            '</div>' +
            '<div class="card !bg-gray-50 dark:!bg-gray-900 p-3 mb-4">' +
              '<div class="text-xs font-semibold mb-2">' + t("prod.tiers") + (d ? ' · <span class="text-green-600">-' + d + '% ' + t("acc.discount").toLowerCase() + '</span>' : '') + '</div>' +
              '<table class="w-full text-sm"><tbody>' + tierRows + '</tbody></table>' +
            '</div>' +
            '<div class="flex items-center gap-2">' +
              '<div class="flex items-center card rounded-lg overflow-hidden">' +
                '<button data-act="modal-qty" data-id="' + id + '" data-d="-1" class="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">−</button>' +
                '<input id="modalQty" value="' + qty + '" class="w-14 text-center bg-transparent font-semibold outline-none" data-id="' + id + '">' +
                '<button data-act="modal-qty" data-id="' + id + '" data-d="1" class="px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800">+</button>' +
              '</div>' +
              '<button data-act="add-modal" data-id="' + id + '" class="btn btn-primary flex-1">' + icon("cart", "w-4 h-4") + t("prod.addcart") + '</button>' +
            '</div>' +
            '<div class="text-xs text-gray-400 mt-2">' + t("prod.moq") + ': ' + p.moq + ' ' + p.unit + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }
  function specRow(k, v) { return '<div class="flex justify-between border-b border-gray-100 dark:border-gray-800 py-1"><span class="text-gray-400">' + t(k) + '</span><span class="font-medium">' + esc(v) + '</span></div>'; }

  // ---------- expose ----------
  window.UI = {
    t: t, tn: tn, lang: lang, dir: dir, money: money, esc: esc, icon: icon, curr: curr,
    toast: toast, modal: modal, closeModal: closeModal,
    header: header, footer: footer, productCard: productCard, stockChip: stockChip, ratingStars: ratingStars,
    home: home, catalog: catalog, openProduct: openProduct, catState: catState
  };
})();

/* ===== GROVIA B2B — client views part 2 ===== */
(function () {
  "use strict";
  var S = window.Store, U = window.UI;
  var t = U.t, tn = U.tn, money = U.money, esc = U.esc, icon = U.icon, dir = U.dir;

  function pageTitle(txt, sub) {
    return '<div class="mb-6"><h1 class="h-font text-2xl font-bold">' + esc(txt) + '</h1>' + (sub ? '<p class="text-gray-500 text-sm mt-1">' + esc(sub) + '</p>' : '') + '</div>';
  }
  function statusChip(st) {
    return '<span class="chip st-' + st + '">' + esc(t("status." + st)) + '</span>';
  }

  // ---------- CART ----------
  function cart() {
    var d = S.cartDetail();
    if (!d.lines.length) {
      return wrap('<div class="text-center py-20">' + icon("cart", "w-14 h-14 mx-auto text-gray-300 mb-4") +
        '<h2 class="text-xl font-bold mb-1">' + t("cart.empty") + '</h2><p class="text-gray-500 mb-6">' + t("cart.empty.sub") + '</p>' +
        '<a href="#/catalog" class="btn btn-primary">' + t("cart.continue") + '</a></div>');
    }
    var rows = d.lines.map(function (l) {
      var p = l.product;
      return '<tr>' +
        '<td><div class="flex items-center gap-3"><img src="' + p.img + '" class="w-14 h-14 rounded-lg object-cover">' +
          '<div><div class="font-semibold text-sm line-clamp-2">' + esc(tn(p.name)) + '</div><div class="text-xs font-mono text-gray-400">' + esc(p.sku) + '</div>' +
          (l.below ? '<span class="chip chip-amber mt-1">' + t("cart.below") + ' (' + p.moq + ')</span>' : '') + '</div></div></td>' +
        '<td class="text-end whitespace-nowrap">' + money(l.unit) + '</td>' +
        '<td class="text-center"><div class="inline-flex items-center card rounded-lg overflow-hidden">' +
          '<button data-act="cart-qty" data-id="' + l.id + '" data-d="-1" class="px-2.5 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">−</button>' +
          '<input class="w-12 text-center bg-transparent font-semibold outline-none" value="' + l.qty + '" data-act="cart-set" data-id="' + l.id + '">' +
          '<button data-act="cart-qty" data-id="' + l.id + '" data-d="1" class="px-2.5 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">+</button></div></td>' +
        '<td class="text-end font-bold whitespace-nowrap" style="color:var(--teal-dark)">' + money(l.total) + '</td>' +
        '<td class="text-end"><button data-act="cart-rm" data-id="' + l.id + '" class="text-gray-400 hover:text-red-500">' + icon("trash", "w-4 h-4") + '</button></td>' +
      '</tr>';
    }).join("");
    return wrap(
      pageTitle(t("cart.title"), d.lines.length + " " + t("cart.items")) +
      '<div class="grid lg:grid-cols-3 gap-6">' +
        '<div class="lg:col-span-2 card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl">' +
          '<thead><tr><th>' + t("cart.product") + '</th><th class="text-end">' + t("cart.unit") + '</th><th class="text-center">' + t("cart.qty") + '</th><th class="text-end">' + t("cart.total") + '</th><th></th></tr></thead>' +
          '<tbody>' + rows + '</tbody></table></div>' +
          '<div class="p-3"><button data-act="cart-clear" class="btn btn-sm btn-ghost text-red-500">' + icon("trash", "w-4 h-4") + t("cart.clear") + '</button></div></div>' +
        '<div class="card p-5 h-fit sticky top-28">' +
          '<div class="space-y-2 text-sm">' +
            sumRow(t("cart.subtotal"), money(d.subtotal)) +
            sumRow(t("cart.vat"), money(d.vat)) +
            '<div class="border-t border-gray-100 dark:border-gray-800 pt-2 flex justify-between text-lg font-bold"><span>' + t("cart.grand") + '</span><span style="color:var(--teal-dark)">' + money(d.total) + '</span></div>' +
          '</div>' +
          '<button data-act="checkout" class="btn btn-primary w-full mt-4">' + icon("check", "w-4 h-4") + t("cart.checkout") + '</button>' +
          '<button data-act="checkout-quote" class="btn btn-outline w-full mt-2">' + icon("file", "w-4 h-4") + t("cart.quote") + '</button>' +
          '<a href="#/catalog" class="btn btn-ghost w-full mt-2">' + t("cart.continue") + '</a>' +
        '</div>' +
      '</div>'
    );
  }
  function sumRow(a, b) { return '<div class="flex justify-between text-gray-600 dark:text-gray-300"><span>' + esc(a) + '</span><span class="font-semibold">' + esc(b) + '</span></div>'; }
  function wrap(inner) { return '<div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">' + inner + '</div>'; }

  // ---------- CHECKOUT modal ----------
  function openCheckout(asQuote) {
    var d = S.cartDetail(); if (!d.lines.length) { U.toast(t("cart.empty"), "err"); return; }
    var s = S.session(), c = s && s.customer;
    function v(x) { return c ? esc(c[x] || "") : ""; }
    U.modal(
      '<div class="p-6">' +
        '<div class="flex items-center justify-between mb-4"><h2 class="h-font text-xl font-bold">' + (asQuote ? t("cart.quote") : t("co.title")) + '</h2>' +
        '<button data-act="modal-close" class="w-8 h-8 grid place-items-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">' + icon("x", "w-4 h-4") + '</button></div>' +
        '<form id="coForm" class="grid sm:grid-cols-2 gap-3">' +
          field("company", t("co.company"), v("company"), true) +
          field("contact", t("co.contact"), c ? esc(c.contact) : "", true) +
          field("email", t("co.email"), c ? esc(c.email) : "", true) +
          field("phone", t("co.phone"), v("phone")) +
          '<div class="sm:col-span-2"><label class="lbl">' + t("co.address") + '</label><input name="address" class="inp" value="' + (c ? esc(c.city + ", Algérie") : "") + '"></div>' +
          '<div><label class="lbl">' + t("co.payterms") + '</label><input name="terms" class="inp" value="' + v("terms") + '"></div>' +
          '<div><label class="lbl">' + t("co.notes") + '</label><input name="notes" class="inp"></div>' +
        '</form>' +
        '<div class="card !bg-gray-50 dark:!bg-gray-900 p-3 mt-4 text-sm space-y-1">' +
          sumRow(t("cart.subtotal"), money(d.subtotal)) + sumRow(t("cart.vat"), money(d.vat)) +
          '<div class="flex justify-between font-bold border-t border-gray-200 dark:border-gray-700 pt-1"><span>' + t("cart.grand") + '</span><span style="color:var(--teal-dark)">' + money(d.total) + '</span></div></div>' +
        '<button data-act="submit-order" data-quote="' + (asQuote ? 1 : 0) + '" class="btn btn-primary w-full mt-4">' + (asQuote ? t("co.placequote") : t("co.place")) + '</button>' +
      '</div>'
    );
  }
  function field(name, label, val, req) { return '<div><label class="lbl">' + esc(label) + (req ? ' *' : '') + '</label><input name="' + name + '" class="inp" value="' + (val || "") + '" ' + (req ? "required" : "") + '></div>'; }

  function submitOrder(asQuote) {
    var f = document.getElementById("coForm");
    var info = {};["company", "contact", "email", "phone", "address", "terms", "notes"].forEach(function (k) { info[k] = (f.elements[k] || {}).value || ""; });
    if (!info.company || !info.contact || !info.email) { U.toast(t("login.bad"), "err"); return; }
    var rec = S.placeOrder(info, asQuote);
    U.closeModal();
    if (!rec) { U.toast(t("cart.empty"), "err"); return; }
    U.modal('<div class="p-8 text-center">' +
      '<div class="w-16 h-16 mx-auto rounded-full grid place-items-center text-white mb-4" style="background:var(--teal)">' + icon("check", "w-8 h-8") + '</div>' +
      '<h2 class="h-font text-xl font-bold mb-1">' + (asQuote ? t("co.qsuccess") : t("co.success")) + '</h2>' +
      '<p class="text-gray-500 mb-1">' + t("co.ref") + ': <span class="font-mono font-bold">' + rec.ref + '</span></p>' +
      '<p class="text-lg font-bold mb-5" style="color:var(--teal-dark)">' + money(rec.total) + '</p>' +
      '<div class="flex gap-2 justify-center"><button data-act="modal-close" class="btn btn-outline">' + t("common.close") + '</button>' +
      '<a href="' + (asQuote ? "#/quotes" : "#/orders") + '" data-act="modal-close" class="btn btn-primary">' + (asQuote ? t("quotes.title") : t("orders.title")) + '</a></div></div>');
  }

  // ---------- QUICK ORDER ----------
  function quickOrder() {
    return wrap(
      pageTitle(t("qo.title"), t("qo.sub")) +
      '<div class="grid lg:grid-cols-2 gap-6 items-start">' +
        '<div class="card p-5"><textarea id="qoText" rows="8" class="inp font-mono text-sm" placeholder="' + esc(t("qo.placeholder")) + '"></textarea>' +
          '<button data-act="qo-add" class="btn btn-primary w-full mt-3">' + icon("cart", "w-4 h-4") + t("qo.add") + '</button></div>' +
        '<div class="card p-5"><div class="text-sm font-semibold mb-3">SKU</div>' +
          '<div class="space-y-1.5 max-h-72 overflow-y-auto text-sm font-mono text-gray-500">' +
            S.products().slice(0, 60).map(function (p) { return '<div class="flex justify-between"><span>' + p.sku + '</span><span class="text-gray-400 truncate ms-2">' + esc(tn(p.name)).slice(0, 28) + '</span></div>'; }).join("") +
          '</div></div>' +
      '</div>'
    );
  }
  function qoAdd() {
    var txt = (document.getElementById("qoText") || {}).value || "";
    var lines = txt.split("\n"), added = 0, missing = [];
    lines.forEach(function (ln) {
      ln = ln.trim(); if (!ln) return;
      var parts = ln.split(/[,;\t ]+/); var sku = parts[0], qty = parseInt(parts[1]) || 1;
      var p = S.productBySku(sku);
      if (p) { S.addToCart(p.id, qty); added++; } else missing.push(sku);
    });
    if (added) U.toast(added + " → " + t("nav.cart"), "ok");
    if (missing.length) U.toast(t("qo.notfound") + ": " + missing.join(", "), "err");
    if (added) (window.GROVIA_NAV||function(h){location.hash=h;})("#/cart");
  }

  // ---------- ACCOUNT ----------
  function account() {
    var s = S.session();
    if (!s) { setTimeout(function(){ (window.GROVIA_NAV||function(h){location.hash=h;})("#/login"); },0); return ""; }
    var c = s.customer;
    var myOrders = S.myOrders();
    var spent = myOrders.filter(function (o) { return o.status !== "cancelled"; }).reduce(function (a, o) { return a + o.total; }, 0);
    if (!c) return wrap(pageTitle(t("acc.title")) + '<p class="text-gray-500">Admin.</p>');
    return wrap(
      pageTitle(t("acc.title")) +
      '<div class="grid md:grid-cols-3 gap-5">' +
        '<div class="card p-6"><div class="flex items-center gap-3 mb-4"><span class="w-12 h-12 rounded-full grid place-items-center text-white text-lg font-bold" style="background:var(--teal)">' + esc((c.company || "G")[0]) + '</span>' +
          '<div><div class="font-bold">' + esc(c.company) + '</div><div class="text-xs text-gray-500">' + esc(c.contact) + '</div></div></div>' +
          '<div class="space-y-2 text-sm">' + kv(t("acc.tier"), '<span class="chip chip-teal">' + esc(c.tier) + '</span>') +
            kv(t("acc.discount"), '<b>' + c.discount + '%</b>') + kv(t("acc.terms"), esc(c.terms)) +
            kv(t("co.email"), esc(c.email)) + kv(t("co.phone"), esc(c.phone)) + '</div></div>' +
        '<div class="card p-6 grid place-items-center text-center"><div class="text-4xl font-extrabold" style="color:var(--teal-dark)">' + myOrders.length + '</div><div class="text-sm text-gray-500 mt-1">' + t("acc.orders") + '</div></div>' +
        '<div class="card p-6 grid place-items-center text-center"><div class="text-3xl font-extrabold" style="color:var(--teal-dark)">' + money(spent) + '</div><div class="text-sm text-gray-500 mt-1">' + t("acc.spent") + '</div></div>' +
      '</div>' +
      '<div class="mt-6">' + ordersTable(myOrders.slice(0, 5), false) + '</div>'
    );
  }
  function kv(k, v) { return '<div class="flex justify-between"><span class="text-gray-400">' + esc(k) + '</span><span>' + v + '</span></div>'; }

  // ---------- ORDERS / QUOTES ----------
  function ordersTable(list, isQuote) {
    if (!list.length) return '<div class="card p-10 text-center text-gray-500">' + (isQuote ? t("quotes.none") : t("orders.none")) + '</div>';
    return '<div class="card p-1 sm:p-2"><div class="table-wrapper"><table class="tbl"><thead><tr>' +
      '<th>' + t("orders.ref") + '</th><th>' + t("orders.date") + '</th><th>' + t("orders.items") + '</th><th class="text-end">' + t("orders.total") + '</th><th>' + t("orders.status") + '</th><th class="text-end">' + t("adm.actions") + '</th>' +
      '</tr></thead><tbody>' + list.map(function (o) {
        return '<tr><td class="font-mono font-semibold">' + o.ref + '</td>' +
          '<td class="whitespace-nowrap text-gray-500">' + new Date(o.date).toLocaleDateString() + '</td>' +
          '<td>' + o.items.length + '</td>' +
          '<td class="text-end font-bold whitespace-nowrap" style="color:var(--teal-dark)">' + money(o.total) + '</td>' +
          '<td>' + statusChip(o.status) + '</td>' +
          '<td class="text-end whitespace-nowrap"><button data-act="view-order" data-ref="' + o.ref + '" data-quote="' + (isQuote ? 1 : 0) + '" class="btn btn-sm btn-ghost">' + icon("search", "w-4 h-4") + '</button>' +
          (isQuote ? '<button data-act="convert-quote" data-ref="' + o.ref + '" class="btn btn-sm btn-outline">' + t("quotes.convert") + '</button>'
            : '<button data-act="reorder" data-ref="' + o.ref + '" class="btn btn-sm btn-outline">' + t("orders.reorder") + '</button>') + '</td></tr>';
      }).join("") + '</tbody></table></div></div>';
  }
  function orders() { var s = S.session(); if (!s) { setTimeout(function(){ (window.GROVIA_NAV||function(h){location.hash=h;})("#/login"); },0); return ""; } return wrap(pageTitle(t("orders.title")) + ordersTable(S.myOrders(), false)); }
  function quotes() { var s = S.session(); if (!s) { setTimeout(function(){ (window.GROVIA_NAV||function(h){location.hash=h;})("#/login"); },0); return ""; } return wrap(pageTitle(t("quotes.title")) + ordersTable(S.myQuotes(), true)); }

  function viewOrder(ref, isQuote) {
    var list = isQuote ? S.quotes() : S.orders();
    var o = list.filter(function (x) { return x.ref == ref; })[0]; if (!o) return;
    var rows = o.items.map(function (it) {
      return '<tr><td class="font-mono text-xs">' + esc(it.sku) + '</td><td>' + esc(tn(it.name)) + '</td><td class="text-center">' + it.qty + '</td><td class="text-end">' + money(it.unit) + '</td><td class="text-end font-semibold">' + money(it.total) + '</td></tr>';
    }).join("");
    U.modal('<div class="p-6" id="printArea">' +
      '<div class="flex items-start justify-between mb-4"><div><div class="brand-word text-2xl" style="color:var(--teal-dark)">GROVIA</div>' +
        '<div class="text-xs text-gray-500">' + esc(o.company) + ' · ' + new Date(o.date).toLocaleDateString() + '</div></div>' +
        '<div class="text-end"><div class="font-mono font-bold text-lg">' + o.ref + '</div>' + statusChip(o.status) + '</div></div>' +
      '<div class="table-wrapper"><table class="tbl"><thead><tr><th>SKU</th><th>' + t("cart.product") + '</th><th class="text-center">' + t("cart.qty") + '</th><th class="text-end">' + t("cart.unit") + '</th><th class="text-end">' + t("cart.total") + '</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>' +
      '<div class="flex justify-end mt-4"><div class="w-56 text-sm space-y-1">' +
        sumRow(t("cart.subtotal"), money(o.subtotal)) + sumRow(t("cart.vat"), money(o.vat)) +
        '<div class="flex justify-between font-bold border-t border-gray-200 dark:border-gray-700 pt-1"><span>' + t("cart.grand") + '</span><span style="color:var(--teal-dark)">' + money(o.total) + '</span></div></div></div>' +
      '<div class="flex gap-2 justify-end mt-5 no-print"><button data-act="modal-close" class="btn btn-outline">' + t("common.close") + '</button>' +
        '<button data-act="print" class="btn btn-primary">' + icon("file", "w-4 h-4") + t("orders.print") + '</button></div>' +
      '</div>');
  }

  // ---------- FAVORITES ----------
  function favorites() {
    var favs = S.favorites().map(function (id) { return S.product(id); }).filter(Boolean);
    if (!favs.length) return wrap(pageTitle(t("fav.title")) + '<div class="card p-10 text-center text-gray-500">' + t("fav.none") + '</div>');
    return wrap(pageTitle(t("fav.title")) + '<div class="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">' + favs.map(U.productCard).join("") + '</div>');
  }

  // ---------- LOGIN ----------
  function login() {
    return '<div class="min-h-[70vh] grid place-items-center px-4 py-12">' +
      '<div class="card p-8 w-full max-w-md">' +
        '<div class="text-center mb-6"><div class="brand-word text-3xl mb-1" style="color:var(--teal-dark)">GROVIA</div>' +
          '<h1 class="h-font text-xl font-bold">' + t("login.title") + '</h1><p class="text-sm text-gray-500">' + t("login.sub") + '</p></div>' +
        '<form id="loginForm" class="space-y-3">' +
          '<div><label class="lbl">' + t("login.email") + '</label><input name="email" class="inp" placeholder="client@grovia.demo"></div>' +
          '<div><label class="lbl">' + t("login.pass") + '</label><input name="password" type="password" class="inp" placeholder="client"></div>' +
          '<button data-act="do-login" class="btn btn-primary w-full">' + t("login.btn") + '</button>' +
        '</form>' +
        '<div class="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800"><div class="text-xs text-gray-400 mb-2 text-center">' + t("login.demo") + '</div>' +
          '<div class="grid grid-cols-2 gap-2">' +
            '<button data-act="demo-login" data-role="client" class="btn btn-sm btn-outline">' + icon("user", "w-4 h-4") + t("login.asclient") + '</button>' +
            '<button data-act="demo-login" data-role="admin" class="btn btn-sm btn-outline">' + icon("settings", "w-4 h-4") + t("login.asadmin") + '</button>' +
          '</div>' +
          '<div class="text-[11px] text-gray-400 mt-3 text-center leading-relaxed">client@grovia.demo / client<br>admin@grovia.demo / admin</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  Object.assign(window.UI, {
    cart: cart, openCheckout: openCheckout, submitOrder: submitOrder, quickOrder: quickOrder, qoAdd: qoAdd,
    account: account, orders: orders, quotes: quotes, viewOrder: viewOrder, favorites: favorites, login: login,
    ordersTable: ordersTable, statusChip: statusChip, pageTitle: pageTitle, wrap: wrap, sumRow: sumRow
  });
})();
