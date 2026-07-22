/* ============================================================
   REGO RAKYAT — App Logic
   Menu render · cart · checkout · QRIS (simulasi) · struk
   ============================================================ */
(() => {
  "use strict";

  /* ---------------- state ---------------- */
  const state = {
    cart: {},                 // id -> qty
    category: "all",
    search: "",
    order: { type: "dinein", name: "", table: "", phone: "", notes: "", pay: "qris" },
    lastOrder: null,
  };

  const PACK_FEE = 2000;      // biaya kemasan utk bungkus

  const PAYMENTS = [
    { id: "qris",      name: "QRIS",       note: "Semua e-wallet & m-banking", logo: "QRIS", bg: "linear-gradient(135deg,#e2562b,#b8253d)", qr: true },
    { id: "gopay",     name: "GoPay",      note: "Saldo GoPay",                logo: "gopay", bg: "#00AA13", qr: true },
    { id: "ovo",       name: "OVO",        note: "Saldo OVO / OVO Points",     logo: "OVO",  bg: "#4C2A86", qr: true },
    { id: "dana",      name: "DANA",       note: "Saldo DANA",                 logo: "DANA", bg: "#118EEA", qr: true },
    { id: "shopeepay", name: "ShopeePay",  note: "Saldo ShopeePay",            logo: "SPay", bg: "#EE4D2D", qr: true },
    { id: "cash",      name: "Tunai",      note: "Bayar langsung di kasir",    logo: "💵",   bg: "linear-gradient(135deg,#f5b53d,#e2562b)", qr: false },
  ];

  /* ---------------- helpers ---------------- */
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
  const item = (id) => MENU.find((m) => m.id === id);
  const cartCount = () => Object.values(state.cart).reduce((a, b) => a + b, 0);
  const subtotal = () =>
    Object.entries(state.cart).reduce((sum, [id, q]) => sum + item(id).price * q, 0);
  const packFee = () => (state.order.type === "bungkus" && cartCount() > 0 ? PACK_FEE : 0);
  const total = () => subtotal() + packFee();

  /* ---------------- els ---------------- */
  const el = {
    header: $("#header"),
    tabs: $("#tabs"),
    grid: $("#menuGrid"),
    empty: $("#menuEmpty"),
    search: $("#search"),
    searchClear: $("#searchClear"),
    cartBtn: $("#cartBtn"),
    cartBadge: $("#cartBadge"),
    cartbar: $("#cartbar"),
    cartbarCount: $("#cartbarCount"),
    cartbarTotal: $("#cartbarTotal"),
    overlay: $("#overlay"),
    drawer: $("#drawer"),
    drawerClose: $("#drawerClose"),
    drawerBody: $("#drawerBody"),
    drawerFoot: $("#drawerFoot"),
    drawerSub: $("#drawerSub"),
    sumSubtotal: $("#sumSubtotal"),
    sumPack: $("#sumPack"),
    sumTotal: $("#sumTotal"),
    checkoutBtn: $("#checkoutBtn"),
    sheet: $("#sheet"),
    sheetPanel: $("#sheetPanel"),
    toastWrap: $("#toastWrap"),
    confetti: $("#confetti"),
  };

  /* ============================================================
     MENU RENDER
     ============================================================ */
  function renderTabs() {
    const counts = {};
    MENU.forEach((m) => (counts[m.cat] = (counts[m.cat] || 0) + 1));
    const all = [{ id: "all", label: "Semua", icon: "🍽️" }, ...CATEGORIES];
    el.tabs.innerHTML = all
      .map((c) => {
        const n = c.id === "all" ? MENU.length : counts[c.id] || 0;
        return `<button class="tab ${c.id === state.category ? "is-active" : ""}" data-cat="${c.id}" role="tab">
          <span class="tab__emoji">${c.icon}</span>${c.label}
          <span class="tab__count">${n}</span>
        </button>`;
      })
      .join("");
  }

  function filtered() {
    const q = state.search.trim().toLowerCase();
    return MENU.filter((m) => {
      const okCat = state.category === "all" || m.cat === state.category;
      const okSearch = !q || m.name.toLowerCase().includes(q) || (m.desc || "").toLowerCase().includes(q);
      return okCat && okSearch;
    });
  }

  function renderMenu() {
    const list = filtered();
    if (!list.length) {
      el.grid.innerHTML = "";
      el.empty.hidden = false;
      el.empty.querySelector("span").textContent = state.search;
      return;
    }
    el.empty.hidden = true;
    el.grid.innerHTML = list
      .map((m, i) => {
        const qty = state.cart[m.id] || 0;
        return `<article class="card ${qty ? "is-active" : ""}" data-id="${m.id}" style="animation-delay:${Math.min(i * 30, 300)}ms">
          <div class="card__thumb">
            ${m.tag ? `<span class="card__tag">${m.tag}</span>` : ""}
            <span class="emoji">${m.emoji}</span>
          </div>
          <h3 class="card__name">${m.name}</h3>
          <p class="card__desc">${m.desc || ""}</p>
          <div class="card__foot">
            <div class="card__price">${rupiah(m.price)}</div>
            ${controlHTML(m.id, qty)}
          </div>
        </article>`;
      })
      .join("");
  }

  function controlHTML(id, qty) {
    if (!qty) return `<button class="add-btn" data-add="${id}" aria-label="Tambah">+</button>`;
    return `<div class="stepper">
      <button data-dec="${id}" aria-label="Kurangi">−</button>
      <span class="qty">${qty}</span>
      <button data-inc="${id}" aria-label="Tambah">+</button>
    </div>`;
  }

  /* refresh just one card's control (avoid full re-render flicker) */
  function refreshCard(id) {
    const card = el.grid.querySelector(`.card[data-id="${id}"]`);
    if (!card) return;
    const qty = state.cart[id] || 0;
    card.classList.toggle("is-active", qty > 0);
    card.querySelector(".card__foot").querySelector(".add-btn, .stepper").outerHTML = controlHTML(id, qty);
  }

  /* ============================================================
     CART OPS
     ============================================================ */
  function addToCart(id, fromEvent) {
    const first = !state.cart[id];
    state.cart[id] = (state.cart[id] || 0) + 1;
    refreshCard(id);
    updateCartUI();
    renderCart();
    if (first && fromEvent) flyToCart(fromEvent, item(id).emoji);
    bumpBadge();
    if (first) toast(item(id).emoji, `<b>${item(id).name}</b> masuk keranjang`);
  }

  function changeQty(id, delta) {
    if (!state.cart[id]) return;
    state.cart[id] += delta;
    if (state.cart[id] <= 0) delete state.cart[id];
    refreshCard(id);
    updateCartUI();
    renderCart();
    bumpBadge();
  }

  function removeItem(id) {
    delete state.cart[id];
    refreshCard(id);
    updateCartUI();
    renderCart();
    bumpBadge();
  }

  function updateCartUI() {
    const c = cartCount();
    el.cartBadge.hidden = c === 0;
    el.cartBadge.textContent = c;
    el.cartbarCount.textContent = c;
    el.cartbarTotal.textContent = rupiah(total());
    el.cartbar.hidden = c === 0;
    requestAnimationFrame(() => el.cartbar.classList.toggle("show", c > 0));

    el.sumSubtotal.textContent = rupiah(subtotal());
    el.sumPack.textContent = packFee() ? rupiah(packFee()) : "Gratis";
    el.sumTotal.textContent = rupiah(total());
    el.drawerFoot.hidden = c === 0;
  }

  function bumpBadge() {
    el.cartBadge.classList.remove("pop");
    void el.cartBadge.offsetWidth;
    el.cartBadge.classList.add("pop");
  }

  /* ============================================================
     CART DRAWER
     ============================================================ */
  function renderCart() {
    const ids = Object.keys(state.cart);
    if (!ids.length) {
      el.drawerBody.innerHTML = `<div class="cart-empty">
        <div class="cart-empty__emoji">🛒</div>
        <h4>Keranjang masih kosong</h4>
        <p>Yuk pilih sate, nasi kucing, atau kopi joss dulu 😋</p>
      </div>`;
      el.drawerSub.textContent = "Meja siap, tinggal pilih";
      return;
    }
    el.drawerSub.textContent = `${cartCount()} item siap dipesan`;
    el.drawerBody.innerHTML = ids
      .map((id) => {
        const m = item(id);
        const q = state.cart[id];
        return `<div class="cart-item" data-cart="${id}">
          <div class="cart-item__thumb">${m.emoji}</div>
          <div>
            <div class="cart-item__name">${m.name}</div>
            <div class="cart-item__price">${rupiah(m.price)} · <b>${rupiah(m.price * q)}</b></div>
          </div>
          <div class="cart-item__right">
            <div class="stepper">
              <button data-dec="${id}" aria-label="Kurangi">−</button>
              <span class="qty">${q}</span>
              <button data-inc="${id}" aria-label="Tambah">+</button>
            </div>
          </div>
        </div>`;
      })
      .join("");
  }

  function openDrawer() {
    el.overlay.hidden = false;
    requestAnimationFrame(() => {
      el.overlay.classList.add("show");
      el.drawer.classList.add("open");
    });
    el.drawer.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeDrawer() {
    el.overlay.classList.remove("show");
    el.drawer.classList.remove("open");
    el.drawer.setAttribute("aria-hidden", "true");
    setTimeout(() => { if (!el.sheet.classList.contains("open")) el.overlay.hidden = true; }, 320);
    document.body.style.overflow = "";
  }

  /* ============================================================
     FLY TO CART
     ============================================================ */
  function flyToCart(ev, emoji) {
    const src = ev.currentTarget.getBoundingClientRect();
    const targetEl = window.innerWidth <= 900 && !el.cartbar.hidden ? el.cartbar : el.cartBtn;
    const tgt = targetEl.getBoundingClientRect();
    const dot = document.createElement("div");
    dot.className = "fly-dot";
    dot.textContent = emoji;
    dot.style.left = src.left + src.width / 2 - 22 + "px";
    dot.style.top = src.top + src.height / 2 - 22 + "px";
    document.body.appendChild(dot);
    const dx = tgt.left + tgt.width / 2 - (src.left + src.width / 2);
    const dy = tgt.top + tgt.height / 2 - (src.top + src.height / 2);
    dot.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 60}px) scale(1.1)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: 0.2 },
      ],
      { duration: 750, easing: "cubic-bezier(.5,-0.2,.5,1)" }
    ).onfinish = () => dot.remove();
  }

  /* ============================================================
     TOAST
     ============================================================ */
  function toast(emoji, html) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = `<span class="toast__emoji">${emoji}</span><span>${html}</span>`;
    el.toastWrap.appendChild(t);
    setTimeout(() => t.remove(), 2650);
  }

  /* ============================================================
     CHECKOUT SHEET
     ============================================================ */
  function openSheet(html) {
    el.sheetPanel.innerHTML = html;
    el.overlay.hidden = false;
    el.sheet.classList.add("open");
    el.sheet.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    el.sheetPanel.scrollTop = 0;
  }
  function closeSheet() {
    el.sheet.classList.remove("open");
    el.sheet.setAttribute("aria-hidden", "true");
    if (!el.drawer.classList.contains("open")) {
      el.overlay.classList.remove("show");
      setTimeout(() => (el.overlay.hidden = true), 300);
      document.body.style.overflow = "";
    }
    stopTimer();
  }

  function startCheckout() {
    closeDrawer();
    setTimeout(renderCheckoutStep, 260);
  }

  function renderCheckoutStep() {
    const o = state.order;
    const payHTML = PAYMENTS.map(
      (p) => `<button class="pay-opt ${o.pay === p.id ? "is-on" : ""}" data-pay="${p.id}">
        <span class="pay-opt__logo" style="background:${p.bg}">${p.logo}</span>
        <span class="pay-opt__info"><b>${p.name}</b><span>${p.note}</span></span>
        <span class="pay-opt__radio"></span>
      </button>`
    ).join("");

    openSheet(`
      <div class="sheet__scroll">
      <div class="sheet__grip"></div>
      <div class="sheet__head">
        <button class="sheet__back" data-close-sheet aria-label="Kembali">‹</button>
        <div class="sheet__title">Checkout<small>Isi detail pesananmu</small></div>
      </div>

      <div class="field">
        <label class="field__label">Cara menikmati</label>
        <div class="seg">
          <button class="seg__opt ${o.type === "dinein" ? "is-on" : ""}" data-type="dinein">
            <span class="seg__emoji">🍽️</span><span class="seg__txt"><b>Makan di tempat</b><span>Monggo pinarak</span></span>
          </button>
          <button class="seg__opt ${o.type === "bungkus" ? "is-on" : ""}" data-type="bungkus">
            <span class="seg__emoji">🥡</span><span class="seg__txt"><b>Bungkus</b><span>+ ${rupiah(PACK_FEE)} kemasan</span></span>
          </button>
        </div>
      </div>

      <div class="field">
        <label class="field__label">Nama <b>*</b></label>
        <input class="input" id="fName" placeholder="Nama buat panggilan pesanan" value="${o.name}" />
      </div>

      <div class="field" id="tableField" ${o.type === "bungkus" ? "hidden" : ""}>
        <label class="field__label">Nomor meja</label>
        <input class="input" id="fTable" inputmode="numeric" placeholder="mis. 07" value="${o.table}" />
      </div>

      <div class="field">
        <label class="field__label">Catatan <span style="color:var(--muted-2)">(opsional)</span></label>
        <textarea class="input" id="fNotes" placeholder="mis. teh nya jangan terlalu manis, sate dibakar agak garing…">${o.notes}</textarea>
      </div>

      <div class="field">
        <label class="field__label">Metode pembayaran</label>
        <div class="pay-list">${payHTML}</div>
      </div>

      <div class="order-review">
        ${Object.entries(state.cart).map(([id, q]) => {
          const m = item(id);
          return `<div class="order-review__row"><span><span class="q">${q}×</span>${m.name}</span><b>${rupiah(m.price * q)}</b></div>`;
        }).join("")}
        <div class="order-review__row"><span>Biaya kemasan</span><b>${packFee() ? rupiah(packFee()) : "Gratis"}</b></div>
      </div>
      </div><!-- /sheet__scroll -->

      <div class="sheet__foot">
        <div class="sheet__total"><span>Total bayar</span><b>${rupiah(total())}</b></div>
        <button class="btn btn--primary btn--block btn--lg" id="payBtn">
          Bayar Sekarang
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </button>
      </div>
    `);
  }

  /* ---------------- payment step ---------------- */
  let timerId = null;
  function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

  function renderPaymentStep() {
    const pay = PAYMENTS.find((p) => p.id === state.order.pay);
    if (!pay.qr) return renderCashStep(pay);

    const orderId = "RR" + Date.now().toString().slice(-8);
    openSheet(`
      <div class="sheet__scroll">
      <div class="sheet__grip"></div>
      <div class="sheet__head">
        <button class="sheet__back" data-back-checkout aria-label="Kembali">‹</button>
        <div class="sheet__title">Pembayaran<small>${pay.name} · scan untuk bayar</small></div>
      </div>
      <div class="qris">
        <div class="qris__brand"><span class="q1">QR</span><span class="q2">IS</span></div>
        <div class="qris__amount">${rupiah(total())}</div>
        <div class="qris__id">Rego Rakyat · Order ${orderId}</div>
        <div class="qris__code">
          <canvas id="qrCanvas" width="290" height="290"></canvas>
          <span class="qris__scanline"></span>
        </div>
        <div class="qris__timer">Selesaikan dalam <b id="qrTimer">05:00</b></div>
        <div class="qris__hint">Buka aplikasi ${pay.name}, scan kode di atas, lalu konfirmasi.</div>
        <button class="btn btn--primary btn--block btn--lg" id="simPayBtn">
          <span>Simulasikan Pembayaran Berhasil</span>
        </button>
      </div>
      </div><!-- /sheet__scroll -->
    `);

    drawFakeQR($("#qrCanvas"), Date.now() % 2147483647);
    startCountdown(300, $("#qrTimer"));
  }

  function renderCashStep(pay) {
    const orderId = "RR" + Date.now().toString().slice(-8);
    openSheet(`
      <div class="sheet__scroll">
      <div class="sheet__grip"></div>
      <div class="sheet__head">
        <button class="sheet__back" data-back-checkout aria-label="Kembali">‹</button>
        <div class="sheet__title">Bayar di Kasir<small>Tunjukkan layar ini ke mas/mbak angkringan</small></div>
      </div>
      <div class="qris">
        <div style="font-size:3.6rem;margin:8px 0 4px">💵</div>
        <div class="qris__amount">${rupiah(total())}</div>
        <div class="qris__id">Rego Rakyat · Order ${orderId}</div>
        <div class="order-review" style="text-align:left;margin-top:18px">
          ${Object.entries(state.cart).map(([id, q]) => {
            const m = item(id);
            return `<div class="order-review__row"><span><span class="q">${q}×</span>${m.name}</span><b>${rupiah(m.price * q)}</b></div>`;
          }).join("")}
        </div>
        <div class="qris__hint">Pesanan akan diproses setelah pembayaran diterima kasir.</div>
        <button class="btn btn--primary btn--block btn--lg" id="simPayBtn">Konfirmasi Pesanan</button>
      </div>
      </div><!-- /sheet__scroll -->
    `);
  }

  function startCountdown(sec, node) {
    stopTimer();
    let left = sec;
    const tick = () => {
      const m = String(Math.floor(left / 60)).padStart(2, "0");
      const s = String(left % 60).padStart(2, "0");
      if (node) node.textContent = `${m}:${s}`;
      if (left-- <= 0) { stopTimer(); toast("⏰", "Waktu habis, coba lagi ya"); }
    };
    tick();
    timerId = setInterval(tick, 1000);
  }

  /* ---------------- process (fake) ---------------- */
  function processPayment(btn) {
    stopTimer();
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span><span style="margin-left:10px">Memproses…</span>`;
    setTimeout(() => {
      const o = state.order;
      state.lastOrder = {
        no: "RR-" + String(Math.floor(1000 + Math.random() * 9000)),
        items: { ...state.cart },
        total: total(),
        pay: PAYMENTS.find((p) => p.id === o.pay).name,
        type: o.type,
        name: o.name || "Sedulur",
        table: o.table,
        eta: 8 + Math.floor(Math.random() * 8),
      };
      renderSuccess();
      launchConfetti();
      // reset cart
      state.cart = {};
      updateCartUI();
      renderCart();
      renderMenu();
    }, 1500);
  }

  function renderSuccess() {
    const r = state.lastOrder;
    const itemsHTML = Object.entries(r.items).map(([id, q]) => {
      const m = item(id);
      return `<div class="order-review__row"><span><span class="q">${q}×</span>${m.name}</span><b>${rupiah(m.price * q)}</b></div>`;
    }).join("");

    openSheet(`
      <div class="sheet__scroll">
      <div class="sheet__grip"></div>
      <div class="success">
        <div class="success__check">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>
        </div>
        <h2>Matur nuwun, ${r.name}! 🙏</h2>
        <p class="success__sub">Pesananmu sedang disiapkan dengan sepenuh hati.</p>

        <div class="order-no"><span>No. Pesanan</span><b>${r.no}</b></div>

        <div class="success__meta">
          <div class="m"><b>${r.type === "bungkus" ? "🥡 Bungkus" : "Meja " + (r.table || "—")}</b><span>${r.type === "bungkus" ? "Dibawa pulang" : "Makan di tempat"}</span></div>
          <div class="sep"></div>
          <div class="m"><b>~${r.eta} menit</b><span>Estimasi siap</span></div>
          <div class="sep"></div>
          <div class="m"><b>${r.pay}</b><span>Lunas</span></div>
        </div>

        <div class="order-review" style="text-align:left">
          ${itemsHTML}
          <div class="order-review__row"><span><b>Total</b></span><b style="color:var(--amber-2)">${rupiah(r.total)}</b></div>
        </div>

        <button class="btn btn--primary btn--block btn--lg" id="doneBtn" style="margin-top:6px">Pesan Lagi</button>
        <button class="btn btn--ghost btn--block" id="closeSuccess" style="margin-top:10px">Tutup</button>
      </div>
      </div><!-- /sheet__scroll -->
    `);
  }

  /* ============================================================
     FAKE QR RENDER
     ============================================================ */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function drawFakeQR(canvas, seed) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const N = 29, size = canvas.width, cell = size / N;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#0d0b0a";
    const rng = mulberry32(seed);
    const g = Array.from({ length: N }, () => Array(N).fill(false));
    const finder = (r, c) => {
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
        const border = i === 0 || i === 6 || j === 0 || j === 6;
        const inner = i >= 2 && i <= 4 && j >= 2 && j <= 4;
        g[r + i][c + j] = border || inner;
      }
    };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    const reserved = (r, c) =>
      (r <= 7 && c <= 7) || (r <= 7 && c >= N - 8) || (r >= N - 8 && c <= 7);
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        if (!reserved(r, c)) g[r][c] = rng() > 0.53;
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++)
        if (g[r][c]) ctx.fillRect(Math.floor(c * cell), Math.floor(r * cell), Math.ceil(cell), Math.ceil(cell));
  }

  /* ============================================================
     CONFETTI
     ============================================================ */
  function launchConfetti() {
    const cv = el.confetti;
    cv.hidden = false;
    const ctx = cv.getContext("2d");
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = W; cv.height = H;
    const colors = ["#f5b53d", "#ffca6a", "#e2562b", "#ff6f3c", "#57c98a", "#f6ecda"];
    const parts = Array.from({ length: 150 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * 120,
      y: H * 0.34,
      vx: (Math.random() - 0.5) * 11,
      vy: Math.random() * -14 - 3,
      g: 0.3 + Math.random() * 0.18,
      s: 5 + Math.random() * 8,
      rot: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.5,
      c: colors[(Math.random() * colors.length) | 0],
      round: Math.random() > 0.5,
    }));
    let start = null;
    function frame(t) {
      if (!start) start = t;
      const elapsed = t - start;
      ctx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vx *= 0.99;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - elapsed / 2600);
        if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.s / 2, 0, 7); ctx.fill(); }
        else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6);
        ctx.restore();
      });
      if (elapsed < 2600) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); cv.hidden = true; }
    }
    requestAnimationFrame(frame);
  }

  /* ============================================================
     EVENTS
     ============================================================ */
  // menu grid (add / stepper) — delegated
  el.grid.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (add) { e.stopPropagation(); addToCart(add.dataset.add, e); }
    else if (inc) { e.stopPropagation(); changeQty(inc.dataset.inc, 1); }
    else if (dec) { e.stopPropagation(); changeQty(dec.dataset.dec, -1); }
  });
  // tapping the card body (not controls) also adds
  el.grid.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    const card = e.target.closest(".card");
    if (card) addToCart(card.dataset.id, { currentTarget: card });
  });

  // tabs
  el.tabs.addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    state.category = tab.dataset.cat;
    renderTabs();
    renderMenu();
  });

  // search
  el.search.addEventListener("input", (e) => {
    state.search = e.target.value;
    el.searchClear.hidden = !state.search;
    renderMenu();
  });
  el.searchClear.addEventListener("click", () => {
    state.search = ""; el.search.value = ""; el.searchClear.hidden = true;
    renderMenu(); el.search.focus();
  });

  // cart open/close
  el.cartBtn.addEventListener("click", openDrawer);
  el.cartbar.addEventListener("click", openDrawer);
  el.drawerClose.addEventListener("click", closeDrawer);
  el.overlay.addEventListener("click", () => {
    if (el.sheet.classList.contains("open")) return; // sheet has its own controls
    closeDrawer();
  });

  // drawer stepper
  el.drawerBody.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (inc) changeQty(inc.dataset.inc, 1);
    else if (dec) changeQty(dec.dataset.dec, -1);
  });

  // checkout
  el.checkoutBtn.addEventListener("click", startCheckout);

  // sheet delegated events
  el.sheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-sheet]")) return closeSheet();
    if (e.target.closest("[data-back-checkout]")) { stopTimer(); return renderCheckoutStep(); }

    const type = e.target.closest("[data-type]");
    if (type) { state.order.type = type.dataset.type; syncTypeUI(); return; }

    const pay = e.target.closest("[data-pay]");
    if (pay) {
      state.order.pay = pay.dataset.pay;
      $$(".pay-opt", el.sheetPanel).forEach((p) => p.classList.toggle("is-on", p.dataset.pay === pay.dataset.pay));
      return;
    }

    if (e.target.closest("#payBtn")) return goToPayment();
    if (e.target.closest("#simPayBtn")) return processPayment(e.target.closest("#simPayBtn"));
    if (e.target.closest("#doneBtn")) { closeSheet(); window.scrollTo({ top: $("#menu").offsetTop - 70, behavior: "smooth" }); return; }
    if (e.target.closest("#closeSuccess")) return closeSheet();
  });

  // keep form inputs in state
  el.sheet.addEventListener("input", (e) => {
    if (e.target.id === "fName") state.order.name = e.target.value;
    if (e.target.id === "fTable") state.order.table = e.target.value;
    if (e.target.id === "fNotes") state.order.notes = e.target.value;
  });

  function syncTypeUI() {
    $$(".seg__opt", el.sheetPanel).forEach((s) => s.classList.toggle("is-on", s.dataset.type === state.order.type));
    const tf = $("#tableField");
    if (tf) tf.hidden = state.order.type === "bungkus";
    const totalNode = $(".sheet__total b");
    if (totalNode) totalNode.textContent = rupiah(total());
    const packRow = $$(".order-review__row", el.sheetPanel).find((r) => r.textContent.includes("Biaya kemasan"));
    if (packRow) packRow.querySelector("b").textContent = packFee() ? rupiah(packFee()) : "Gratis";
  }

  function goToPayment() {
    const name = ($("#fName")?.value || "").trim();
    if (!name) {
      const inp = $("#fName");
      inp.focus();
      inp.style.borderColor = "var(--ember-2)";
      inp.style.boxShadow = "0 0 0 3px rgba(255,111,60,.25)";
      toast("✍️", "Isi nama dulu ya buat panggilan pesanan");
      return;
    }
    state.order.name = name;
    renderPaymentStep();
  }

  // esc closes
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (el.sheet.classList.contains("open")) closeSheet();
    else if (el.drawer.classList.contains("open")) closeDrawer();
  });

  // header shadow on scroll
  const onScroll = () => el.header.classList.toggle("is-scrolled", window.scrollY > 12);
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ============================================================
     INIT
     ============================================================ */
  renderTabs();
  renderMenu();
  renderCart();
  updateCartUI();
  onScroll();
})();
