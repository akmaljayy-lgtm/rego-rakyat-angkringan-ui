# 🍢 Rego Rakyat — Angkringan Ordering UI

Portofolio konsep UI/UX: aplikasi pemesanan untuk angkringan **"Rego Rakyat"**
dengan slogan asli _"Rego Rakyat, Roso Ningrat"_ (harga rakyat, rasa ningrat).

Menu ditranskrip langsung dari papan menu asli (lihat `assets/menu-board.jpg`).

## ✨ Fitur / Flow

1. **Landing** — hero dengan tiket/struk angkringan, slogan, ambient lantern glow.
2. **Menu** — 49 item, 5 kategori (Sate, Nasi & Mie, Cemilan, Minuman Panas, Es),
   pencarian, tab sticky, kartu dengan stepper qty & animasi _fly-to-cart_.
3. **Keranjang** — drawer geser, atur jumlah, subtotal + biaya kemasan.
4. **Checkout** — pilih makan di tempat / bungkus, nama, no. meja, catatan,
   6 metode bayar (QRIS, GoPay, OVO, DANA, ShopeePay, Tunai).
5. **Pembayaran** — layar QRIS (kode di-generate, timer countdown, scanline) atau
   instruksi bayar di kasir. **Semua simulasi** — tidak ada transaksi nyata.
6. **Struk sukses** — nomor pesanan, estimasi, rincian, + konfeti 🎉.

## 🎨 Desain

- Tema malam angkringan: warm amber/ember, dark cozy, glow lampion.
- Tipografi: **Fraunces** (serif "ningrat") + **Plus Jakarta Sans** (UI).
- Mobile-first, responsif ke desktop (grid 1→4 kolom, cart sidebar/bottom-bar).
- Micro-interaction: toast, badge pop, fly-to-cart, confetti, reduced-motion aware.

## ▶️ Menjalankan

Butuh server statis (biar path aset & font aman):

```bash
node serve.js
# buka http://localhost:5173
```

Atau langsung buka `index.html` di browser (perlu internet untuk font Google).

## 📁 Struktur

```
index.html        # markup + seksi (hero, menu, cerita, footer)
css/styles.css    # design system + semua komponen
js/data.js        # data menu (dari papan asli) + brand
js/app.js         # state, cart, checkout, QRIS, konfeti
assets/           # foto papan menu asli
serve.js          # static server kecil untuk preview
```

> Catatan: ini demo portofolio. Pembayaran, QRIS, dan struk bersifat dummy.
