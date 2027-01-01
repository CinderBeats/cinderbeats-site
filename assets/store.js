/* CinderBeats store preview. Cart stays in the browser. Checkout never charges. */
(function () {
  var KEY = "cb_support_cart_v1";
  var PROMO_KEY = "cb_support_promo_v1";
  var SIZES = ["S", "M", "L", "XL", "2XL", "3XL"];
  var UP = { S: 0, M: 0, L: 0, XL: 0, "2XL": 200, "3XL": 400 };
  var TEES = {
    vanilla: {
      id: "vanilla",
      kind: "tee",
      name: "Vanilla Goes... — $20 Support Tee",
      short: "Vanilla Goes...",
      price: 2000,
      img: "img/merch/vanilla-goes-front.webp",
      zoom: "img/merch/vanilla-goes-lg.webp",
      desc: "Front-only black support tee featuring Cinder's \"Vanilla Goes... with everything baby\" design and official CinderBeats logo."
    },
    low: {
      id: "low",
      kind: "tee",
      name: "Keep It on the Low — $20 Support Tee",
      short: "Keep It on the Low",
      price: 2000,
      img: "img/merch/keep-it-on-the-low-front.webp",
      zoom: "img/merch/keep-it-on-the-low-lg.webp",
      desc: "Front-only black support tee with italic \"KEEP IT ON THE\", official CinderBeats logo, and the campfire flame music-note \"Low\" design."
    },
    dm: {
      id: "dm",
      kind: "tee",
      name: "Drop in my DM — $20 Support Tee",
      short: "Drop in my DM",
      price: 2000,
      img: "img/merch/drop-in-my-dm-front.webp",
      zoom: "img/merch/drop-in-my-dm-lg.webp",
      desc: "Front-only black support tee with italic \"Drop in my DM\", sleek tilted smartphone design with Cinder's campfire Twitch message and scannable Discord QR code."
    },
    logo: {
      id: "logo",
      kind: "tee",
      name: "CinderBeats Logo Tee — $20 Support Tee",
      short: "CinderBeats Logo Tee",
      price: 2000,
      img: "img/merch/cinderbeats-logo-front.webp",
      zoom: "img/merch/cinderbeats-logo-lg.webp",
      desc: "Front-only black support tee featuring the official CinderBeats flame-dot logo with ember glow, a heartbeat pulse heart divider, Twitch.tv/CinderBeats, and \"Music on All Platforms\"."
    },
    swing: {
      id: "swing",
      kind: "tee",
      name: "I Swing / My Own Way Tee — $20 Support Tee",
      short: "I Swing / My Own Way",
      price: 2000,
      img: "img/merch/i-swing-front.webp",
      zoom: "img/merch/i-swing-lg.webp",
      desc: "Front-only black support tee featuring Cinder on a swing with \"I Swing / My Own Way\", the official CinderBeats logo, and \"Music Available on All Platforms\"."
    }
  };
  var BUNDLES = {
    pack3: {
      id: "pack3",
      kind: "bundle",
      name: "3-Tee Support Pack",
      price: 5499,
      save: "Save $5",
      shirts: 3,
      choose: 3,
      defaults: ["vanilla", "low", "dm"],
      img: "img/merch/bundle-3-tee.webp",
      zoom: "img/merch/bundle-3-tee.webp",
      desc: "Pick any three $20 Support Tees, including the CinderBeats Logo Tee, for $54.99 instead of $60.00. Choose a size for each shirt. 2XL adds $2 and 3XL adds $4 per shirt."
    },
    duo: {
      id: "duo",
      kind: "bundle",
      name: "2-Tee Support Duo",
      price: 3799,
      save: "Save $2",
      shirts: 2,
      choose: 2,
      img: "img/merch/bundle-2-tee.webp",
      zoom: "img/merch/bundle-2-tee.webp",
      desc: "Pick any two $20 Support Tees for $37.99 instead of $40.00. Choose a size for each shirt. 2XL adds $2 and 3XL adds $4 per shirt."
    }
  };
  var ALL = Object.assign({}, TEES, BUNDLES);

  var view = "featured";
  var clothingOpen = true;
  var current = null;
  var draft = null;
  var cart = loadCart();
  var promo = loadPromo();

  var main = document.getElementById("store-main");
  var side = document.getElementById("store-side");
  var drawer = document.getElementById("cart-drawer");
  var overlay = document.querySelector(".cart-overlay");
  var bag = document.querySelector(".cart-btn");
  var linesEl = drawer.querySelector(".cd-lines");
  var emptyEl = drawer.querySelector(".cd-empty");
  var footEl = drawer.querySelector(".cd-foot");
  var countEl = bag.querySelector(".cart-count");
  var toast = document.querySelector(".cart-toast");
  var pv = document.getElementById("product-view");
  var pvOverlay = document.getElementById("pd-overlay");
  var opener = null;
  var toastT;

  function money(c) { return "$" + (c / 100).toFixed(2); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function loadCart() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(c) ? c.filter(validLine) : [];
    } catch (e) { return []; }
  }
  function validLine(l) {
    return l && ALL[l.id] && l.qty > 0 && Array.isArray(l.sizes) && l.sizes.length;
  }
  function saveCart() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} }
  function loadPromo() {
    try { return localStorage.getItem(PROMO_KEY) === "CAMPFIRE10" ? "CAMPFIRE10" : ""; } catch (e) { return ""; }
  }
  function savePromo() { try { if (promo) localStorage.setItem(PROMO_KEY, promo); else localStorage.removeItem(PROMO_KEY); } catch (e) {} }

  function lineUnit(l) {
    var p = ALL[l.id];
    var extra = l.sizes.reduce(function (n, s) { return n + (UP[s] || 0); }, 0);
    return p.price + extra;
  }
  function lineShirts(l) { return (ALL[l.id].shirts || 1) * l.qty; }
  function totals() {
    var sub = cart.reduce(function (n, l) { return n + lineUnit(l) * l.qty; }, 0);
    var shirts = cart.reduce(function (n, l) { return n + lineShirts(l); }, 0);
    var discount = promo === "CAMPFIRE10" ? Math.round(sub * 0.1) : 0;
    var ship = shirts === 0 ? 0 : 495 + 220 * (shirts - 1);
    return { sub: sub, discount: discount, ship: ship, shirts: shirts, total: sub - discount + ship };
  }
  function count() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }

  function setHash(h) {
    if (location.hash !== h) history.replaceState(null, "", h);
  }

  function sideHtml() {
    var clothingActive = view === "clothing" || view === "support" || view === "hoodies";
    return '<button type="button" class="btn btn-out side-toggle" id="side-toggle" aria-expanded="' + (side.classList.contains("open") ? "true" : "false") + '">Shop categories</button>' +
      '<div class="side-body">' +
      '<div class="side-label">Shop</div>' +
      '<button type="button" class="side-btn' + (view === "featured" ? " active" : "") + '" data-view="featured">Featured Packages / Bundles</button>' +
      '<button type="button" class="side-group" data-clothing-toggle aria-expanded="' + (clothingOpen ? "true" : "false") + '"><span>Clothing</span><span class="chev" aria-hidden="true">›</span></button>' +
      '<div class="side-nest' + (clothingOpen ? " open" : "") + '">' +
      '<button type="button" class="side-sub' + (view === "support" ? " active" : "") + '" data-view="support">Support Tees ($20)</button>' +
      '<button type="button" class="side-sub' + (view === "hoodies" ? " active" : "") + '" data-view="hoodies">Hoodies &amp; Crop Tops<span class="soon">Coming Soon</span></button>' +
      "</div>" +
      '<button type="button" class="side-btn' + (view === "stuffies" ? " active" : "") + '" data-view="stuffies">Stuffies &amp; Cuddables<span class="soon">Coming Soon</span></button>' +
      '<button type="button" class="side-btn' + (view === "hats" ? " active" : "") + '" data-view="hats">Hats<span class="soon">Coming Soon</span></button>' +
      '<button type="button" class="side-btn' + (view === "all" ? " active" : "") + '" data-view="all">All Products</button>' +
      "</div>";
  }

  function card(p) {
    var price = p.kind === "bundle" ? money(p.price) : "$20.00";
    var extra = p.kind === "bundle" ? '<span class="p-save">' + esc(p.save) + "</span>" : '<span class="p-tag">Front only · S–3XL</span>';
    return '<button type="button" class="pcard" data-open="' + p.id + '">' +
      '<img src="' + p.img + '" alt="' + esc(p.name) + '" width="700" height="525" loading="lazy">' +
      '<span class="p-body"><span class="p-tag">' + (p.kind === "bundle" ? "Bundle" : "$20 Support Tees") + "</span>" +
      "<h3>" + esc(p.name) + "</h3>" +
      '<span class="p-price">' + price + "</span>" + extra +
      "</span></button>";
  }

  function renderMain() {
    var html = "";
    if (view === "featured") {
      html = "<h2>Featured packages</h2><p class=\"store-lead\">Support-tee bundles, plus five one-sided tees.</p>" +
        '<div class="product-grid">' + card(BUNDLES.pack3) + card(BUNDLES.duo) + "</div>" +
        '<div class="quick-links"><button type="button" class="btn btn-out" data-view="support">Shop $20 Support Tees</button></div>' +
        '<h2 style="margin-top:28px">$20 Support Tees</h2><div class="product-grid">' +
        Object.keys(TEES).map(function (id) { return card(TEES[id]); }).join("") + "</div>";
    } else if (view === "support" || view === "clothing") {
      html = "<h2>Support Tees ($20)</h2><p class=\"store-lead\">One-sided black tees. $20.00 for S–XL, $22.00 for 2XL, $24.00 for 3XL.</p>" +
        '<div class="product-grid">' + Object.keys(TEES).map(function (id) { return card(TEES[id]); }).join("") + "</div>";
    } else if (view === "all") {
      html = "<h2>All products</h2><p class=\"store-lead\">Approved support tees and featured packages.</p>" +
        '<div class="product-grid">' + card(BUNDLES.pack3) + card(BUNDLES.duo) + Object.keys(TEES).map(function (id) { return card(TEES[id]); }).join("") + "</div>";
    } else {
      var title = view === "hoodies" ? "Hoodies & Crop Tops" : view === "stuffies" ? "Stuffies & Cuddables" : "Hats";
      html = '<div class="coming-panel"><h2>' + title + '</h2><p>Coming soon.</p><div class="quick-links" style="justify-content:center"><button type="button" class="btn btn-out" data-view="support">See Support Tees</button></div></div>';
    }
    main.innerHTML = html;
    side.innerHTML = sideHtml();
  }

  function sizeButtons(name, selected) {
    return '<div class="sizes" data-size-group="' + name + '">' + SIZES.map(function (s) {
      var label = s + (UP[s] ? " · " + money(2000 + UP[s]) : "");
      if (s === "2XL") label = "2XL · +$2";
      if (s === "3XL") label = "3XL · +$4";
      return '<button type="button" class="size-btn" data-size="' + s + '" aria-pressed="' + (selected === s ? "true" : "false") + '">' + label + "</button>";
    }).join("") + "</div>";
  }

  function designOptions(selected) {
    return Object.keys(TEES).map(function (id) {
      return '<option value="' + id + '"' + (id === selected ? " selected" : "") + ">" + esc(TEES[id].short) + "</option>";
    }).join("");
  }

  function draftPrice() {
    var p = ALL[current];
    var extra = draft.sizes.reduce(function (n, s) { return n + (UP[s] || 0); }, 0);
    return p.price + extra;
  }

  function renderProduct() {
    var p = ALL[current];
    var picks = "";
    if (p.kind === "tee") {
      picks = '<div class="field"><div class="flabel">Size</div>' + sizeButtons("0", draft.sizes[0]) + "</div>";
    } else if (p.fixed) {
      picks = '<div class="bundle-picks">' + p.fixed.map(function (id, i) {
        return '<div class="field"><div class="flabel">' + esc(TEES[id].short) + " size</div>" + sizeButtons(String(i), draft.sizes[i]) + "</div>";
      }).join("") + "</div>";
    } else {
      picks = '<div class="bundle-picks">' + draft.sizes.map(function (_, i) {
        return '<div class="field"><label for="pick-' + i + '">Shirt ' + (i + 1) + '</label><select id="pick-' + i + '" data-pick="' + i + '">' + designOptions(draft.designs[i]) + "</select></div>" +
          '<div class="field"><div class="flabel">Shirt ' + (i + 1) + " size</div>" + sizeButtons(String(i), draft.sizes[i]) + "</div>";
      }).join("") + "</div>";
    }
    pv.querySelector(".pv-card").innerHTML =
      '<button type="button" class="pv-close" aria-label="Close product">&times;</button>' +
      '<div class="pv-grid"><div><button type="button" class="pv-photo" aria-label="Zoom product photo"><img src="' + p.zoom + '" alt="' + esc(p.name) + '"></button>' +
      '<p class="pv-help">Click the photo to zoom. Click again to reset.</p></div>' +
      '<div class="pv-info"><div class="eyebrow">' + (p.kind === "bundle" ? "Featured package" : "Clothing · Support Tees") + "</div>" +
      "<h2>" + esc(p.name) + "</h2>" +
      '<div class="pv-price" id="pv-price">' + money(draftPrice()) + (p.save ? " · " + esc(p.save) : "") + "</div>" +
      '<p class="pv-desc">' + esc(p.desc) + "</p>" +
      picks +
      '<div class="field"><div class="flabel">Quantity</div><div class="qty-row"><button type="button" data-q="-1" aria-label="Decrease quantity">−</button><span id="pv-qty">' + draft.qty + '</span><button type="button" data-q="1" aria-label="Increase quantity">+</button></div></div>' +
      '<button type="button" class="btn btn-fill pv-add">Add to Cart</button>' +
      '<p class="cd-note">Preview only. Live checkout is not on yet.</p>' +
      "</div></div>";
  }

  function openProduct(id) {
    if (!ALL[id]) return;
    current = id;
    var p = ALL[id];
    if (p.kind === "tee") draft = { sizes: ["M"], qty: 1, designs: [id] };
    else if (p.fixed) draft = { sizes: p.fixed.map(function () { return "M"; }), qty: 1, designs: p.fixed.slice() };
    else {
      var defaults = (p.defaults || ["vanilla", "low"]).slice();
      draft = { sizes: defaults.map(function () { return "M"; }), qty: 1, designs: defaults };
    }
    renderProduct();
    pv.hidden = false;
    pvOverlay.hidden = false;
    document.body.classList.add("cart-open");
    setHash("#product=" + id);
    pv.querySelector(".pv-close").focus();
  }
  function closeProduct() {
    pv.hidden = true;
    pvOverlay.hidden = true;
    if (drawer.hidden) document.body.classList.remove("cart-open");
    current = null;
    setHash("#" + view);
  }

  function lineDetail(l) {
    var p = ALL[l.id];
    if (p.kind === "tee") return "Size " + l.sizes[0];
    var designs = l.designs || p.fixed || p.defaults || [];
    return designs.map(function (id, i) { return TEES[id].short + " · " + l.sizes[i]; }).join("; ");
  }

  function renderCart() {
    var n = count();
    countEl.textContent = String(n);
    bag.classList.toggle("has-items", n > 0);
    bag.setAttribute("aria-label", "Open cart, " + n + (n === 1 ? " item" : " items"));
    linesEl.innerHTML = cart.map(function (l, i) {
      var p = ALL[l.id];
      return '<li class="cd-line" data-i="' + i + '"><img src="' + p.img + '" alt="">' +
        '<div class="cd-info"><b>' + esc(p.name) + "</b><span>" + esc(lineDetail(l)) + "</span><span>" + money(lineUnit(l)) + " each</span>" +
        '<div class="cd-qty"><button type="button" class="q-dec" aria-label="Decrease quantity">−</button><span>' + l.qty + '</span><button type="button" class="q-inc" aria-label="Increase quantity">+</button><button type="button" class="q-rm">Remove</button></div></div>' +
        "<b class=\"cd-lt\">" + money(lineUnit(l) * l.qty) + "</b></li>";
    }).join("");
    emptyEl.hidden = n > 0;
    footEl.hidden = n === 0;
    var t = totals();
    drawer.querySelector(".cd-subtotal").textContent = money(t.sub);
    var dRow = drawer.querySelector(".cd-discount-row");
    dRow.hidden = !t.discount;
    drawer.querySelector(".cd-discount").textContent = "−" + money(t.discount);
    drawer.querySelector(".cd-ship").textContent = money(t.ship);
    drawer.querySelector(".cd-total").textContent = money(t.total);
    drawer.querySelector(".promo-msg").textContent = promo ? "CAMPFIRE10 applied: 10% off the subtotal." : "";
  }

  function addDraft() {
    var keySizes = draft.sizes.join("|");
    var keyDesigns = (draft.designs || []).join("|");
    var existing = cart.filter(function (l) {
      return l.id === current && l.sizes.join("|") === keySizes && (l.designs || []).join("|") === keyDesigns;
    })[0];
    if (existing) existing.qty = Math.min(10, existing.qty + draft.qty);
    else cart.push({ id: current, sizes: draft.sizes.slice(), designs: (draft.designs || []).slice(), qty: draft.qty });
    saveCart();
    renderCart();
    toast.textContent = ALL[current].name + " added to cart.";
    toast.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove("show"); }, 2400);
  }

  function openCart() {
    opener = document.activeElement;
    drawer.hidden = false;
    overlay.hidden = false;
    requestAnimationFrame(function () { drawer.classList.add("open"); overlay.classList.add("open"); });
    bag.setAttribute("aria-expanded", "true");
    document.body.classList.add("cart-open");
    drawer.querySelector(".cd-close").focus();
  }
  function closeCart() {
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    bag.setAttribute("aria-expanded", "false");
    setTimeout(function () { drawer.hidden = true; overlay.hidden = true; }, 250);
    if (pv.hidden) document.body.classList.remove("cart-open");
    (opener && opener.focus ? opener : bag).focus();
  }

  function applyView(next) {
    view = next;
    if (next === "clothing" || next === "support" || next === "hoodies") clothingOpen = true;
    renderMain();
    if (pv.hidden) setHash("#" + view);
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, .pv-photo");
    if (!t) return;
    if (t.id === "side-toggle") {
      side.classList.toggle("open");
      t.setAttribute("aria-expanded", side.classList.contains("open") ? "true" : "false");
      return;
    }
    if (t.hasAttribute("data-clothing-toggle")) {
      clothingOpen = !clothingOpen;
      if (clothingOpen && view !== "support" && view !== "hoodies") applyView("clothing");
      else renderMain();
      return;
    }
    if (t.hasAttribute("data-view")) {
      applyView(t.getAttribute("data-view"));
      side.classList.remove("open");
      return;
    }
    if (t.hasAttribute("data-open")) { openProduct(t.getAttribute("data-open")); return; }
    if (t.classList.contains("pv-close") || t === pvOverlay) { closeProduct(); return; }
    if (t.classList.contains("pv-photo")) { t.classList.toggle("zoomed"); return; }
    if (t.classList.contains("size-btn") && draft) {
      var group = t.parentNode.getAttribute("data-size-group");
      draft.sizes[Number(group)] = t.getAttribute("data-size");
      Array.prototype.forEach.call(t.parentNode.querySelectorAll(".size-btn"), function (b) {
        b.setAttribute("aria-pressed", b === t ? "true" : "false");
      });
      var priceEl = document.getElementById("pv-price");
      var p = ALL[current];
      priceEl.textContent = money(draftPrice()) + (p.save ? " · " + p.save : "");
      return;
    }
    if (t.hasAttribute("data-q") && draft) {
      draft.qty = Math.max(1, Math.min(10, draft.qty + Number(t.getAttribute("data-q"))));
      document.getElementById("pv-qty").textContent = String(draft.qty);
      return;
    }
    if (t.classList.contains("pv-add")) { addDraft(); return; }
  });

  pv.addEventListener("change", function (e) {
    if (!draft || !e.target.hasAttribute("data-pick")) return;
    draft.designs[Number(e.target.getAttribute("data-pick"))] = e.target.value;
  });
  pvOverlay.addEventListener("click", closeProduct);

  bag.addEventListener("click", openCart);
  drawer.querySelector(".cd-close").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  linesEl.addEventListener("click", function (e) {
    var li = e.target.closest(".cd-line");
    if (!li) return;
    var i = Number(li.getAttribute("data-i"));
    var l = cart[i];
    if (!l) return;
    if (e.target.classList.contains("q-inc")) l.qty = Math.min(10, l.qty + 1);
    else if (e.target.classList.contains("q-dec")) l.qty -= 1;
    else if (e.target.classList.contains("q-rm")) l.qty = 0;
    else return;
    if (l.qty <= 0) cart.splice(i, 1);
    saveCart();
    renderCart();
  });
  drawer.querySelector(".promo-apply").addEventListener("click", function () {
    var val = drawer.querySelector(".promo-input").value.trim().toUpperCase();
    var msg = drawer.querySelector(".promo-msg");
    if (val === "CAMPFIRE10") { promo = "CAMPFIRE10"; savePromo(); renderCart(); }
    else { promo = ""; savePromo(); renderCart(); msg.textContent = val ? "That code is not valid." : "Enter a promo code."; }
  });
  drawer.querySelector(".cd-checkout").addEventListener("click", function () {
    var note = drawer.querySelector(".checkout-notice");
    note.hidden = false;
    note.textContent = "Live checkout turns on as soon as we connect Fourthwall or Square—your cart and pricing are ready to test!";
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!pv.hidden) closeProduct();
    else if (!drawer.hidden) closeCart();
  });

  function fromHash() {
    var h = (location.hash || "#featured").slice(1);
    if (h.indexOf("product=") === 0) {
      var id = h.slice(8);
      if (ALL[id]) { openProduct(id); return; }
    }
    var allowed = { featured: 1, support: 1, clothing: 1, hoodies: 1, stuffies: 1, hats: 1, all: 1 };
    view = allowed[h] ? h : "featured";
    renderMain();
  }
  window.addEventListener("hashchange", fromHash);
  renderCart();
  fromHash();
})();
