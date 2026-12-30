(function () {
  "use strict";
  var S = window.STORE, C = window.CATEGORIES, P = window.PRODUCTS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var main = $("#main"), TBA = '<span class="tba">To be added</span>';
  var KEY = "otc-cart-v1";

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function val(v) { return v ? esc(v) : TBA; }
  function money(n) { return "₦" + Number(n).toLocaleString("en-NG"); }
  function product(id) { return P.find(function (p) { return p.id === id; }); }
  function category(id) { return C.find(function (c) { return c.id === id; }); }
  function off(p) { return p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0; }
  function most(p) { return Math.min(p.stock, p.limit); }

  /* ---------- cart ---------- */
  var cart = load();
  function load() {
    var out = {};
    try {
      var raw = JSON.parse(localStorage.getItem(KEY)) || {};
      P.forEach(function (p) {
        var q = Math.min(Math.floor(Number(raw[p.id])) || 0, most(p));
        if (q > 0) out[p.id] = q;
      });
    } catch (e) { /* storage blocked or corrupt: start empty */ }
    return out;
  }
  function setQty(id, q) {
    var p = product(id);
    if (!p) return;
    q = Math.max(0, Math.min(q, most(p)));
    if (q) cart[id] = q; else delete cart[id];
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* keep in memory */ }
    paintCount();
  }
  function count() { return Object.values(cart).reduce(function (a, b) { return a + b; }, 0); }
  function totals() {
    var sub = Object.keys(cart).reduce(function (a, id) { return a + product(id).price * cart[id]; }, 0);
    var fee = !sub || sub >= S.freeDeliveryFrom ? 0 : S.deliveryFee;
    return { sub: sub, fee: fee, total: sub + fee };
  }
  function paintCount() {
    var n = count();
    document.querySelectorAll("[data-count]").forEach(function (el) {
      el.textContent = n; el.hidden = !n;
    });
    document.querySelectorAll("[data-cartlink]").forEach(function (el) {
      el.setAttribute("aria-label", "Cart, " + n + (n === 1 ? " item" : " items"));
    });
  }
  var timer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("on");
    clearTimeout(timer); timer = setTimeout(function () { t.classList.remove("on"); }, 2600);
  }

  /* ---------- drawings ---------- */
  function art(p) {
    var h = category(p.cat).hue, a = "hsl(" + h + " 55% 42%)", b = "hsl(" + h + " 50% 88%)", w = "#fff";
    var cross = function (x, y) { return '<path d="M' + x + " " + y + 'h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="' + a + '"/>'; };
    var d = {
      box: '<path d="M38 62l12-12h92l-12 12z" fill="' + b + '"/><path d="M130 62l12-12v78l-12 12z" fill="' + a + '" opacity=".75"/><rect x="38" y="62" width="92" height="78" fill="' + w + '"/><rect x="38" y="112" width="92" height="28" fill="' + a + '"/>' + cross(56, 74) + '<path d="M80 80h36M80 90h26" stroke="' + a + '" stroke-width="5" opacity=".4"/>',
      bottle: '<rect x="70" y="28" width="40" height="24" rx="4" fill="' + a + '"/><path d="M74 52h32v8c14 5 20 13 20 26v56a10 10 0 0 1-10 10H64a10 10 0 0 1-10-10V86c0-13 6-21 20-26z" fill="' + w + '"/><rect x="54" y="88" width="72" height="42" fill="' + b + '"/>' + cross(86, 97),
      tube: '<path d="M52 34h76l-12 98H64z" fill="' + w + '"/><path d="M50 26h80v10H50z" fill="' + a + '" opacity=".75"/><path d="M58 82h64l-4 32H62z" fill="' + a + '"/><rect x="70" y="132" width="40" height="22" rx="4" fill="' + a + '"/>' + cross(86, 48),
      device: '<rect x="36" y="44" width="108" height="92" rx="14" fill="' + w + '"/><rect x="50" y="58" width="80" height="44" rx="5" fill="' + b + '"/><path d="M56 82h18l7-14 10 24 7-10h26" fill="none" stroke="' + a + '" stroke-width="4" stroke-linejoin="round"/><circle cx="90" cy="119" r="9" fill="' + a + '"/>'
    };
    return '<svg class="art" viewBox="0 0 180 180" aria-hidden="true" style="background:hsl(' + h + ' 38% 94%)"><ellipse cx="90" cy="153" rx="56" ry="6" fill="#123" opacity=".08"/>' + d[p.art] + "</svg>";
  }
  var ICON = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
    cart: '<path d="M3 4h3l2.4 11h10L21 7H7"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
    home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',
    grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>',
    help: '<path d="M4 4h16v12H10l-6 5z"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l4 4v2h-8z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    pain: '<rect x="2" y="8" width="20" height="8" rx="4"/><path d="M12 8v8"/>',
    cold: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',
    stomach: '<path d="M9 3v5c0 3-5 3-5 8 0 3 2 5 5 5 6 0 11-4 11-10 0-3-2-5-4-5-3 0-3 3-3 3"/>',
    skin: '<path d="M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z"/>',
    firstaid: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
    vitamins: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8"/>',
    devices: '<path d="M2 12h5l3-7 4 14 3-7h5"/>'
  };
  function icon(n) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }

  /* ---------- shared pieces ---------- */
  function price(p) {
    return '<p class="price"><strong>' + money(p.price) + "</strong>" +
      (off(p) ? ' <s><span class="vh">Was </span>' + money(p.was) + '</s> <span class="off">-' + off(p) + "%</span>" : "") + "</p>";
  }
  function control(p, where) {
    var q = cart[p.id] || 0;
    if (!p.stock) return '<button class="btn" disabled>Out of stock</button>';
    if (!q) return '<button class="btn" id="' + where + "-add-" + p.id + '" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to cart">Add to cart</button>';
    return '<div class="step" role="group" aria-label="Quantity of ' + esc(p.name) + '">' +
      '<button id="' + where + "-less-" + p.id + '" data-step="-1" data-id="' + p.id + '" aria-label="Remove one">−</button><output>' + q + "</output>" +
      '<button id="' + where + "-more-" + p.id + '" data-step="1" data-id="' + p.id + '" aria-label="Add one"' + (q >= most(p) ? " disabled" : "") + ">+</button></div>";
  }
  function card(p, where) {
    return '<li class="card"><a href="#/product/' + p.id + '">' + art(p) + "<h3>" + esc(p.name) + "</h3></a>" +
      '<p class="meta">' + esc(p.pack) + "</p>" + price(p) + control(p, where) + "</li>";
  }
  function shelf(title, list, href, where) {
    if (!list.length) return "";
    return '<section class="shelf"><div class="head"><h2>' + esc(title) + "</h2>" +
      (href ? '<a href="' + href + '">See all</a>' : "") + '</div><ul class="grid">' +
      list.map(function (p) { return card(p, where); }).join("") + "</ul></section>";
  }

  /* ---------- pages ---------- */
  /* Compact homepage card: the whole card opens the product. */
  function mini(p) {
    return '<li><a class="minicard" href="#/product/' + p.id + '">' + art(p) +
      (off(p) ? '<span class="badge">-' + off(p) + "%</span>" : "") + "<h3>" + esc(p.name) + "</h3>" +
      "<strong>" + money(p.price) + "</strong>" + (off(p) ? '<s><span class="vh">Was </span>' + money(p.was) + "</s>" : "") +
      '<span class="left">' + (!p.stock ? "Out of stock" : off(p) ? p.stock + " left" : esc(p.pack)) + "</span></a></li>";
  }
  function row(title, list, href, tone) {
    if (!list.length) return "";
    return '<section class="row ' + tone + '"><div class="rowhead"><h2>' + esc(title) + '</h2><a href="' + href + '" aria-label="See all: ' + esc(title) + '">See all ' + icon("right") + '</a></div><div class="roll"><ul data-roll>' +
      list.map(mini).join("") + "</ul>" + arrows("products") + "</div></section>";
  }
  function arrows(what) {
    return '<button class="arrow prev" data-move="-1" aria-label="Previous ' + what + '">' + icon("left") + '</button><button class="arrow next" data-move="1" aria-label="Next ' + what + '">' + icon("right") + "</button>";
  }
  /* Homepage banners: heading, text, button, link, colours, products shown. */
  var SLIDES = [
    ["Everyday health, delivered", "Over-the-counter medicines, first aid and vitamins.", "Shop all products", "#/shop", "#ffe2bd", ["antacid", "paracetamol-500", "clotrimazole"]],
    ["Sneezing season?", "Allergy tablets and saline spray in one place.", "Shop cough, cold & allergy", "#/shop?cat=cold", "#cfe6f7", ["saline-spray", "cetirizine-10", "loratadine-10"]],
    ["Check your health at home", "Thermometers and blood pressure monitors.", "Shop health devices", "#/shop?cat=devices", "#dcdcf8", ["thermometer", "bp-monitor"]]
  ];
  function home() {
    var by = function (id) { return P.filter(function (p) { return p.cat === id; }); };
    var tile = function (href, p, label) { return p ? '<li><a href="' + href + '">' + art(p) + "<span>" + esc(label) + "</span></a></li>" : ""; };
    title("Everyday health, delivered");
    return '<h1 class="vh">' + esc(S.name) + ': over-the-counter medicines and health products</h1><div class="lead"><nav class="cats" aria-label="Categories"><ul>' + C.map(function (c) {
      return '<li><a href="#/shop?cat=' + c.id + '">' + icon(c.id) + esc(c.name) + "</a></li>";
    }).join("") + '<li><a href="#/shop">' + icon("grid") + 'All products</a></li></ul></nav><section class="slider" aria-label="Featured"><ul data-roll>' + SLIDES.map(function (x) {
      return '<li style="background:' + x[4] + '"><div><h2>' + esc(x[0]) + "</h2><p>" + esc(x[1]) + '</p><a class="btn" href="' + x[3] + '">' + esc(x[2]) + '</a></div><div class="pile">' + x[5].map(product).filter(Boolean).map(art).join("") + "</div></li>";
    }).join("") + "</ul>" + arrows("banner") + '<div class="dots" aria-hidden="true">' + SLIDES.map(function (x, i) { return "<i" + (i ? "" : ' class="on"') + "></i>"; }).join("") + '</div></section><aside class="side"><ul><li><a href="#/help">' + icon("help") + "<span><b>Ask a pharmacist</b>Get advice before you buy</span></a></li><li><a href=\"#/help\">" + icon("truck") + "<span><b>Delivery</b>Free from " + money(S.freeDeliveryFrom) + '</span></a></li><li><button data-licence>' + icon("shield") + '<span><b>Pharmacy licence</b>See our details</span></button></li></ul><a class="promo" href="#/shop?cat=vitamins"><b>Vitamins & minerals</b><span>Shop now</span></a></aside></div>' +
      '<ul class="tiles">' + tile("#/shop?deal=1", P.find(off), "Current offers") + C.map(function (c) { return tile("#/shop?cat=" + c.id, by(c.id)[0], c.name); }).join("") + "</ul>" +
      row("Current offers", P.filter(off), "#/shop?deal=1", "red") +
      row("Medicine cabinet basics", P.filter(function (p) { return p.featured; }), "#/shop", "peach") +
      '<div class="duo"><a href="#/shop?cat=firstaid" style="background:#f9d3cf"><span><b>First aid</b>For cuts, grazes and blisters</span>' + art(product("povidone") || P[0]) + '</a><a href="#/shop?cat=stomach" style="background:#cdebdc"><span><b>Stomach & digestion</b>Rehydration salts and antacids</span>' + art(product("antacid") || P[0]) + "</a></div>" +
      row("Under " + money(2000), P.filter(function (p) { return p.price < 2000 && p.stock; }), "#/shop?max=1999", "blue") +
      row("Skin, vitamins and first aid", P.filter(function (p) { return ["skin", "vitamins", "firstaid"].includes(p.cat); }), "#/shop", "peach") +
      '<section class="about"><h2>Shop over-the-counter health products online</h2><p>' + esc(S.name) + " sells medicines you can buy without a prescription, along with first aid, skin care, vitamins and home health devices. Each medicine page lists the active ingredient, strength, pack size and warnings. Always read the label and leaflet, and ask a pharmacist if you are unsure.</p></section>";
  }

  var SORT = {
    featured: ["Featured", function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); }],
    low: ["Price: low to high", function (a, b) { return a.price - b.price; }],
    high: ["Price: high to low", function (a, b) { return b.price - a.price; }],
    name: ["Name: A to Z", function (a, b) { return a.name.localeCompare(b.name); }]
  };
  function shop(q) {
    var f = { q: (q.get("q") || "").trim(), cat: q.get("cat") || "", deal: q.get("deal") === "1", stock: q.get("stock") === "1",
      forms: q.getAll("form"), min: q.get("min") || "", max: q.get("max") || "", sort: SORT[q.get("sort")] ? q.get("sort") : "featured" };
    var words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    var scope = P.filter(function (p) {
      var c = category(p.cat);
      var text = [p.name, p.active, p.use, p.form, c.name].join(" ").toLowerCase();
      return (!f.cat || p.cat === f.cat) && words.every(function (w) { return text.includes(w); });
    });
    var list = scope.filter(function (p) {
      return (!f.deal || off(p)) && (!f.stock || p.stock) && (!f.forms.length || f.forms.includes(p.form)) &&
        (f.min === "" || p.price >= Number(f.min)) && (f.max === "" || p.price <= Number(f.max));
    }).sort(SORT[f.sort][1]);
    var forms = Array.from(new Set(scope.map(function (p) { return p.form; }).concat(f.forms))).sort();
    var name = f.q ? "Results for “" + f.q + "”" : f.cat && category(f.cat) ? category(f.cat).name : f.deal ? "Current offers" : "All products";
    title(name);
    var check = function (id, n, v, on, label) {
      return '<label class="check"><input type="checkbox" id="' + id + '" name="' + n + '" value="' + esc(v) + '"' + (on ? " checked" : "") + "> " + esc(label) + "</label>";
    };
    return crumbs([[name]]) + '<div class="shop"><form id="filters" class="filters">' +
      '<details id="fbox"' + (filtersOpen || innerWidth >= 860 ? " open" : "") + "><summary>Filters</summary>" +
      '<input type="hidden" name="q" value="' + esc(f.q) + '">' +
      '<label class="field" for="f-cat">Category<select id="f-cat" name="cat"><option value="">All categories</option>' + C.map(function (c) {
        return '<option value="' + c.id + '"' + (c.id === f.cat ? " selected" : "") + ">" + esc(c.name) + "</option>";
      }).join("") + "</select></label><fieldset><legend>Price (₦)</legend><div class=\"range\">" +
      '<input id="f-min" name="min" type="number" min="0" inputmode="numeric" placeholder="Min" aria-label="Lowest price" value="' + esc(f.min) + '">' +
      '<input id="f-max" name="max" type="number" min="0" inputmode="numeric" placeholder="Max" aria-label="Highest price" value="' + esc(f.max) + '"></div></fieldset>' +
      "<fieldset><legend>Form</legend>" + forms.map(function (x) { return check("f-form-" + esc(x), "form", x, f.forms.includes(x), x); }).join("") + "</fieldset>" +
      "<fieldset><legend>Availability</legend>" + check("f-stock", "stock", "1", f.stock, "In stock") + check("f-deal", "deal", "1", f.deal, "On offer") + "</fieldset>" +
      '<a class="clear" href="#/shop">Clear all</a></details></form><section class="results"><div class="head"><div><h1>' + esc(name) + '</h1><p class="meta" role="status">' + list.length + (list.length === 1 ? " product" : " products") + "</p></div>" +
      '<label class="sort" for="f-sort">Sort by <select id="f-sort" name="sort" form="filters">' + Object.keys(SORT).map(function (k) {
        return '<option value="' + k + '"' + (k === f.sort ? " selected" : "") + ">" + SORT[k][0] + "</option>";
      }).join("") + "</select></label></div>" +
      (list.length ? '<ul class="grid">' + list.map(function (p) { return card(p, "shop"); }).join("") + "</ul>"
        : '<div class="empty"><h2>No products match</h2><p>Try fewer filters or a different word.</p><a class="btn" href="#/shop">See all products</a></div>') + "</section></div>";
  }
  function crumbs(items) {
    return '<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a>' + items.map(function (i) {
      return " <span aria-hidden=\"true\">/</span> " + (i[1] ? '<a href="' + i[1] + '">' + esc(i[0]) + "</a>" : '<span aria-current="page">' + esc(i[0]) + "</span>");
    }).join("") + "</nav>";
  }

  function detail(id) {
    var p = product(id);
    if (!p) return missing();
    var c = category(p.cat);
    title(p.name);
    var row = function (k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; };
    var facts = p.medicine
      ? row("Active ingredient", val(p.active)) + row("Strength", val(p.strength)) + row("Form", esc(p.form)) + row("Pack size", esc(p.pack)) +
        row("How to take or use it", p.dosage ? esc(p.dosage) : TBA + " from the approved leaflet") + row("NAFDAC number", val(p.nafdac)) + row("Manufacturer", val(p.maker))
      : row("Type", esc(p.form)) + row("Pack size", esc(p.pack)) + row("Manufacturer", val(p.maker));
    return crumbs([[c.name, "#/shop?cat=" + c.id], [p.name]]) + '<article class="detail"><div class="pic">' + art(p) + '</div><div class="info"><h1>' + esc(p.name) + '</h1><p class="meta">' + esc(p.pack) + "</p>" + price(p) + "<p>" + esc(p.use) + "</p>" +
      '<p class="stock ' + (p.stock ? "" : "none") + '">' + (p.stock ? (p.stock <= 6 ? "Only " + p.stock + " left" : "In stock") : "Out of stock") + (p.stock ? ". Up to " + most(p) + " per order." : "") + "</p>" + control(p, "detail") + '</div><aside class="deliver"><h2>Delivery</h2><p>' + money(S.deliveryFee) + ", or free from " + money(S.freeDeliveryFrom) + '.</p><h2>Questions?</h2><p><a href="#/help">Ask a pharmacist</a> before you buy.</p></aside></article>' +
      '<div class="facts"><section><h2>' + (p.medicine ? "Medicine facts" : "Product facts") + "</h2><dl>" + facts + '</dl></section><section class="warn"><h2>Before you use it</h2><ul>' + p.warnings.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + (p.medicine ? "<li>Always read the label and leaflet. See a doctor or pharmacist if symptoms continue.</li><li>Keep out of the reach of children.</li>" : "") + "</ul></section></div>" +
      shelf("More in " + c.name, P.filter(function (x) { return x.cat === p.cat && x !== p; }).slice(0, 5), "#/shop?cat=" + c.id, "more");
  }

  function summary() {
    var t = totals();
    return "<dl class=\"sum\"><div><dt>Subtotal</dt><dd>" + money(t.sub) + "</dd></div><div><dt>Delivery</dt><dd>" + (t.fee ? money(t.fee) : "Free") + '</dd></div><div class="total"><dt>Total</dt><dd>' + money(t.total) + "</dd></div></dl>";
  }
  function emptyCart() { return '<div class="empty"><h1>Your cart is empty</h1><p>Products you add will show here.</p><a class="btn" href="#/shop">Shop all products</a></div>'; }
  function cartPage() {
    title("Cart");
    var ids = Object.keys(cart);
    if (!ids.length) return emptyCart();
    var left = S.freeDeliveryFrom - totals().sub;
    return '<h1 class="page">Cart (' + count() + ')</h1><div class="cart"><ul class="lines">' + ids.map(function (id) {
      var p = product(id);
      return '<li><a class="thumb" href="#/product/' + id + '" tabindex="-1" aria-hidden="true">' + art(p) + '</a><div><h2><a href="#/product/' + id + '">' + esc(p.name) + '</a></h2><p class="meta">' + esc(p.pack) + ", " + money(p.price) + ' each</p><button class="link" data-remove="' + id + '" aria-label="Remove ' + esc(p.name) + '">Remove</button></div><div class="end"><strong>' + money(p.price * cart[id]) + "</strong>" + control(p, "cart") + (cart[id] >= most(p) ? '<p class="meta">Most you can order</p>' : "") + "</div></li>";
    }).join("") + '</ul><aside class="box"><h2>Order summary</h2>' + summary() + (left > 0 ? '<p class="meta">Add ' + money(left) + " more for free delivery.</p>" : "") + '<a class="btn" href="#/checkout">Go to checkout</a></aside></div>';
  }
  function checkout() {
    title("Checkout");
    if (!count()) return emptyCart();
    var field = function (id, label, attr) { return '<label class="field" for="' + id + '">' + label + '<input id="' + id + '" name="' + id + '" required ' + attr + "></label>"; };
    return '<h1 class="page">Checkout</h1><div class="cart"><form id="checkout" class="box"><h2>Delivery details</h2>' +
      field("name", "Full name", 'autocomplete="name"') + field("phone", "Phone number", 'type="tel" autocomplete="tel" pattern="(\\+?234|0)[789][01][0-9]{8}" title="A Nigerian mobile number, such as 08012345678"') +
      field("address", "Delivery address", 'autocomplete="street-address"') + field("city", "City and state", 'autocomplete="address-level2"') +
      '<label class="field" for="note">Allergies or other medicines you take (optional)<textarea id="note" name="note" rows="3"></textarea></label>' +
      '<label class="check"><input type="checkbox" id="read" required> I will read the label and leaflet before using these products.</label>' +
      '<button class="btn">Review order</button><p class="meta">This preview has no payment or order system. Your details are not saved or sent.</p></form><aside class="box"><h2>Order summary</h2><ul class="mini">' + Object.keys(cart).map(function (id) {
        return "<li><span>" + cart[id] + " × " + esc(product(id).name) + "</span><span>" + money(product(id).price * cart[id]) + "</span></li>";
      }).join("") + "</ul>" + summary() + "</aside></div>";
  }
  function help() {
    title("Help");
    return '<div class="prose"><h1>Ask a pharmacist</h1><p>Before you call, have the names of any other medicines you take, any allergies, and the age of the person who needs treatment.</p><dl class="contact"><div><dt>Phone</dt><dd>' + (S.phone ? '<a href="tel:' + esc(S.phone) + '">' + esc(S.phone) + "</a>" : TBA) + "</dd></div><div><dt>Email</dt><dd>" + (S.email ? '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>" : TBA) + "</dd></div></dl><h2>When to get urgent care</h2><p>Do not wait for a reply if someone has trouble breathing, chest pain, a seizure, swelling of the face or throat, or may have taken too much medicine. Go to the nearest hospital.</p><h2>Delivery</h2><p>Delivery is " + money(S.deliveryFee) + ", or free from " + money(S.freeDeliveryFrom) + '.</p><h2>Returns and complaints</h2><p>' + val(S.returns) + "</p></div>";
  }
  function missing() { title("Not found"); return '<div class="empty"><h1>Page not found</h1><p>This product or page is not available.</p><a class="btn" href="#/shop">See all products</a></div>'; }
  function title(t) { document.title = t + " | " + S.name; }

  /* ---------- frame ---------- */
  function frame() {
    if (S.demo) $("#notice").innerHTML = "<p>Preview: products, prices and stock are samples.</p>";
    var link = function (href, ic, label, isCart) {
      return '<a href="' + href + '"' + (isCart ? " data-cartlink" : "") + ">" + icon(ic) + "<span>" + label + "</span>" + (isCart ? "<b data-count hidden></b>" : "") + "</a>";
    };
    $("#header").innerHTML = '<a class="strip" href="#/shop?deal=1"><b>Current offers</b><span>Save on everyday health products</span><em>Shop now</em></a><div class="bar"><a class="logo" href="#/">' + icon("firstaid") + esc(S.name) + '</a><form id="search" role="search"><label class="vh" for="q">Search products</label><input id="q" name="q" type="search" placeholder="Search products or ingredients" autocomplete="off"><button class="btn">' + icon("search") + '<span>Search</span></button></form><nav aria-label="Main">' + link("#/shop", "grid", "Shop") + link("#/help", "help", "Help") + link("#/cart", "cart", "Cart", true) + "</nav></div>";
    $("#tabbar").innerHTML = link("#/", "home", "Home") + link("#/shop", "grid", "Shop") + link("#/help", "help", "Help") + link("#/cart", "cart", "Cart", true);
    var r = S.pharmacist;
    $("#footer").innerHTML = '<div class="foot"><section><h2>' + esc(S.name) + "</h2><p>" + val(S.address) + "</p><p>Phone: " + val(S.phone) + "<br>Email: " + val(S.email) + '</p></section><section><h2>Shop</h2><ul>' + C.map(function (c) { return '<li><a href="#/shop?cat=' + c.id + '">' + esc(c.name) + "</a></li>"; }).join("") + '</ul></section><section id="licence" tabindex="-1"><h2>Pharmacy licence</h2><dl><div><dt>PCN licence number</dt><dd>' + val(S.pcnLicence) + "</dd></div><div><dt>PCN registration number</dt><dd>" + val(S.pcnRegistration) + "</dd></div><div><dt>Superintendent pharmacist</dt><dd>" + val(r.name) + "</dd></div><div><dt>Pharmacist registration</dt><dd>" + val(r.registration) + "</dd></div><div><dt>Pharmacist licence status</dt><dd>" + val(r.licenceStatus) + "</dd></div><div><dt>Authorised PCN logo</dt><dd>" + (S.pcnLogo ? '<img src="' + esc(S.pcnLogo) + '" alt="Pharmacy Council of Nigeria">' : TBA) + "</dd></div></dl></section></div>";
  }

  /* ---------- routing ---------- */
  var filtersOpen = false, last = null;
  function render() {
    var raw = location.hash.replace(/^#/, "") || "/", cut = raw.indexOf("?");
    var path = cut < 0 ? raw : raw.slice(0, cut), q = new URLSearchParams(cut < 0 ? "" : raw.slice(cut + 1));
    var focus = document.activeElement && document.activeElement.id, m = path.match(/^\/product\/([\w-]+)$/);
    main.innerHTML = path === "/" ? home() : path === "/shop" ? shop(q) : m ? detail(m[1]) : path === "/cart" ? cartPage() : path === "/checkout" ? checkout() : path === "/help" ? help() : missing();
    $("#q").value = path === "/shop" ? q.get("q") || "" : "";
    document.querySelectorAll("#header nav a, #tabbar a").forEach(function (a) {
      if (a.getAttribute("href") === "#" + path) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    paintCount(); fitRows();
    if (last !== null && last !== path) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
    else refocus(focus);
    last = path;
  }
  function refocus(id) {
    var el = id && document.getElementById(id);
    if (!el || el.disabled) return false;
    el.focus({ preventScroll: true });
    return true;
  }

  /* Banner and product rows: arrows scroll the list and wrap at the ends. */
  function move(b) {
    var ul = b.parentNode.querySelector("[data-roll]"), d = Number(b.dataset.move), end = ul.scrollWidth - ul.clientWidth;
    var to = d > 0 && ul.scrollLeft >= end - 4 ? 0 : d < 0 && ul.scrollLeft <= 4 ? end : ul.scrollLeft + d * ul.clientWidth;
    ul.scrollTo({ left: to, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function fitRows() {
    document.querySelectorAll(".roll").forEach(function (r) {
      var ul = r.firstElementChild; r.classList.toggle("fits", ul.scrollWidth <= ul.clientWidth + 4);
    });
  }
  addEventListener("resize", fitRows);
  document.addEventListener("scroll", function (e) {
    var dots = e.target.closest && e.target.closest(".slider");
    if (!dots) return;
    var at = Math.round(e.target.scrollLeft / e.target.clientWidth);
    dots.querySelectorAll(".dots i").forEach(function (i, n) { i.classList.toggle("on", n === at); });
  }, true);
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, #skip");
    if (!b) return;
    if (b.dataset.move) { move(b); return; }
    if ("licence" in b.dataset) { var l = $("#licence"); l.scrollIntoView(); l.focus({ preventScroll: true }); return; }
    if (b.id === "skip") { e.preventDefault(); main.focus(); return; }
    var id = b.dataset.add || b.dataset.id || b.dataset.remove;
    if (!id) return;
    var p = product(id), where = b.id.split("-")[0];
    if (b.dataset.add) { setQty(id, 1); toast("Added to cart"); }
    else if (b.dataset.remove) { setQty(id, 0); toast(p.name + " removed"); }
    else { setQty(id, (cart[id] || 0) + Number(b.dataset.step)); toast(cart[id] ? "Quantity: " + cart[id] : p.name + " removed"); }
    render();
    if (b.dataset.remove || (where === "cart" && !cart[id])) main.focus({ preventScroll: true });
    else if (b.dataset.add) refocus(where + "-more-" + id) || refocus(where + "-less-" + id);
    else if (!cart[id]) refocus(where + "-add-" + id);
    else if (document.activeElement === document.body) refocus(where + "-less-" + id);
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "search") {
      var q = $("#q").value.trim();
      location.hash = "#/shop" + (q ? "?" + new URLSearchParams({ q: q }) : "");
    } else if (e.target.id === "filters") applyFilters();
    else if (e.target.id === "checkout") {
      main.innerHTML = '<div class="empty"><h1>Order details look complete</h1><p>No order was placed and no payment was taken. Connect a payment provider and order system to accept orders.</p><a class="btn" href="#/cart">Back to cart</a></div>';
      scrollTo(0, 0); main.focus({ preventScroll: true });
    }
  });
  function applyFilters() {
    var box = $("#fbox"); filtersOpen = box.open;
    var out = new URLSearchParams();
    new FormData($("#filters")).forEach(function (v, k) { if (v !== "" && !(k === "sort" && v === "featured")) out.append(k, v); });
    var s = out.toString();
    location.hash = "#/shop" + (s ? "?" + s : "");
  }
  document.addEventListener("change", function (e) { if (e.target.form && e.target.form.id === "filters") applyFilters(); });
  addEventListener("hashchange", render);
  frame(); render();
})();
