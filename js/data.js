/* ============================================================
   REGO RAKYAT — Data Menu
   Ditranskrip dari papan menu asli angkringan "Rego Rakyat"
   Harga dalam Rupiah (k = ribu). Emoji dipakai sbagai ilustrasi.
   ============================================================ */

const BRAND = {
  name: "Rego Rakyat",
  tagline: "Rego Rakyat, Roso Ningrat",
  greeting: "Sugeng Rawuh ing Angkringan",
  sub: "Moro Tresno · Monggo Pinarak",
  wifi: "Free WiFi up to 75 Mbps",
};

const CATEGORIES = [
  { id: "sate",   label: "Sate",           icon: "🍢", note: "Bakar, panas, mantap" },
  { id: "nasi",   label: "Nasi & Mie",     icon: "🍚", note: "Ngganjel weteng" },
  { id: "cemilan",label: "Cemilan",        icon: "🍟", note: "Teman ngobrol" },
  { id: "panas",  label: "Minuman Panas",  icon: "☕", note: "Anget-anget nikmat" },
  { id: "es",     label: "Minuman Es",     icon: "🧋", note: "Seger tenan" },
];

const MENU = [
  /* ---------------- SATE ---------------- */
  { id: "s01", cat: "sate", name: "Sate Usus",       price: 1500, emoji: "🍢", tag: "Favorit", desc: "Usus ayam empuk, bumbu meresap sampai dalam." },
  { id: "s02", cat: "sate", name: "Sate Kulit",      price: 2500, emoji: "🍢", desc: "Kulit ayam bakar, gurih di setiap gigitan." },
  { id: "s03", cat: "sate", name: "Sate Ati Ampela", price: 3000, emoji: "🍢", desc: "Ati ampela pilihan, dibakar pas matangnya." },
  { id: "s04", cat: "sate", name: "Sate Puyuh",      price: 3000, emoji: "🥚", desc: "Telur puyuh bacem, manis gurih menggoda." },
  { id: "s05", cat: "sate", name: "Sate Kepala",     price: 3000, emoji: "🍢", desc: "Kepala ayam bumbu bacem, buat yang doyan." },
  { id: "s06", cat: "sate", name: "Sate Ceker",      price: 3000, emoji: "🍢", desc: "Ceker empuk lengket, cocok jadi cemilan." },
  { id: "s07", cat: "sate", name: "Sate Pentol",     price: 3000, emoji: "🍢", desc: "Pentol kenyal bakar, favorit segala umur." },
  { id: "s08", cat: "sate", name: "Sate Sosis",      price: 1500, emoji: "🌭", desc: "Sosis bakar mini, praktis buat nemenin kopi." },
  { id: "s09", cat: "sate", name: "Sate Scallop",    price: 3000, emoji: "🍢", desc: "Scallop kenyal, dibakar dengan olesan kecap." },
  { id: "s10", cat: "sate", name: "Sate Sayap",      price: 3000, emoji: "🍗", desc: "Sayap ayam bakar, juicy sampai tulang." },
  { id: "s11", cat: "sate", name: "Sate Cecek",      price: 2500, emoji: "🍢", desc: "Cecek (kulit sapi) kenyal, khas angkringan." },
  { id: "s12", cat: "sate", name: "Sate Kerang",     price: 3000, emoji: "🦪", desc: "Kerang bumbu pedas manis, nagih." },

  /* ---------------- NASI & MIE ---------------- */
  { id: "n01", cat: "nasi", name: "Nasi Kucing",     price: 4000,  emoji: "🍚", tag: "Ikonik", desc: "Nasi porsi mungil, sambal teri — ikon angkringan." },
  { id: "n02", cat: "nasi", name: "Nasi Putih",      price: 3000,  emoji: "🍚", desc: "Nasi hangat pulen, teman semua lauk." },
  { id: "n03", cat: "nasi", name: "Mie Instan",      price: 5000,  emoji: "🍜", desc: "Mie rebus/goreng, diracik sesuai selera." },
  { id: "n04", cat: "nasi", name: "Mie Double",      price: 10000, emoji: "🍜", desc: "Dua bungkus mie sekaligus, buat yang laper berat." },
  { id: "n05", cat: "nasi", name: "Mie + Telur",     price: 8000,  emoji: "🍜", tag: "Favorit", desc: "Mie plus telur ceplok, komplet nikmat." },
  { id: "n06", cat: "nasi", name: "Mie + Nasi",      price: 8000,  emoji: "🍜", desc: "Kombinasi karbo sejati, kenyang maksimal." },

  /* ---------------- CEMILAN ---------------- */
  { id: "c01", cat: "cemilan", name: "Sosis Jumbo",    price: 5000, emoji: "🌭", desc: "Sosis ukuran besar, dibakar renyah di luar." },
  { id: "c02", cat: "cemilan", name: "Kentang Goreng", price: 5000, emoji: "🍟", desc: "Kentang goreng gurih, cocok buat ngemil." },
  { id: "c03", cat: "cemilan", name: "Tempe Bacem",    price: 2000, emoji: "🟫", desc: "Tempe bacem manis legit, klasik banget." },
  { id: "c04", cat: "cemilan", name: "Tahu Bacem",     price: 2000, emoji: "🟨", desc: "Tahu bacem empuk, meresap sampai tengah." },

  /* ---------------- MINUMAN PANAS ---------------- */
  { id: "p01", cat: "panas", name: "Wedang Teh",      price: 3000, emoji: "🍵", desc: "Teh tubruk hangat, sederhana tapi pas." },
  { id: "p02", cat: "panas", name: "Teh Jahe",        price: 6000, emoji: "🍵", desc: "Teh dengan jahe segar, anget di badan." },
  { id: "p03", cat: "panas", name: "Teh Tarik",       price: 5000, emoji: "🫖", desc: "Teh susu ditarik, creamy dan wangi." },
  { id: "p04", cat: "panas", name: "Jahe Gepuk",      price: 5000, emoji: "🫚", desc: "Jahe gepuk murni, hangatnya nendang." },
  { id: "p05", cat: "panas", name: "Susu Jahe",       price: 6000, emoji: "🥛", desc: "Susu hangat berpadu jahe, cozy banget." },
  { id: "p06", cat: "panas", name: "Kopi Hitam",      price: 5000, emoji: "☕", desc: "Kopi tubruk pekat, ritual wajib malam." },
  { id: "p07", cat: "panas", name: "Kopi Susu",       price: 6000, emoji: "☕", desc: "Kopi dengan susu, manis pahit seimbang." },
  { id: "p08", cat: "panas", name: "Kopi Joss",       price: 6000, emoji: "☕", tag: "Signature", desc: "Kopi arang membara — legenda khas angkringan." },
  { id: "p09", cat: "panas", name: "Kopi Susu Jahe",  price: 7000, emoji: "☕", desc: "Kopi, susu, jahe — trio penghangat malam." },
  { id: "p10", cat: "panas", name: "Kopi Santen",     price: 6000, emoji: "☕", desc: "Kopi dengan santan, gurih lembut khas Jawa." },
  { id: "p11", cat: "panas", name: "Wedang Uwuh",     price: 5000, emoji: "🍵", tag: "Favorit", desc: "Rempah-rempah rebus, merah menyala & harum." },
  { id: "p12", cat: "panas", name: "Uwuh Susu",       price: 6000, emoji: "🥛", desc: "Wedang uwuh dipadu susu, hangat mewah." },

  /* ---------------- MINUMAN ES ---------------- */
  { id: "e01", cat: "es", name: "Es Teh",         price: 3000, emoji: "🧊", tag: "Favorit", desc: "Es teh manis legendaris, seger paripurna." },
  { id: "e02", cat: "es", name: "Es Teh Tarik",   price: 5000, emoji: "🧋", desc: "Teh tarik dingin, creamy menyegarkan." },
  { id: "e03", cat: "es", name: "Es Susu",        price: 5000, emoji: "🥛", desc: "Susu dingin murni, favorit anak-anak." },
  { id: "e04", cat: "es", name: "Es Dancow",      price: 7000, emoji: "🥛", desc: "Susu Dancow dingin, creamy dan nostalgic." },
  { id: "e05", cat: "es", name: "Es Cocholatos",  price: 6000, emoji: "🍫", desc: "Cokelat dingin manis, bikin happy." },
  { id: "e06", cat: "es", name: "Es Beng Beng",   price: 5000, emoji: "🍫", desc: "Es rasa Beng Beng, cokelat karamel dingin." },
  { id: "e07", cat: "es", name: "Es Milo",        price: 6000, emoji: "🍫", desc: "Milo dingin bertabur, cokelat malty klasik." },
  { id: "e08", cat: "es", name: "Es Good Day",    price: 6000, emoji: "🧃", desc: "Kopi Good Day dingin, praktis dan nikmat." },
  { id: "e09", cat: "es", name: "Es Nutrisari",   price: 4000, emoji: "🧃", desc: "Nutrisari dingin, seger buah-buahan." },
  { id: "e10", cat: "es", name: "Es Joshua",      price: 5000, emoji: "🥤", desc: "Es Joshua warna-warni, manis dan ceria." },
  { id: "e11", cat: "es", name: "Es Pop Ice",     price: 4000, emoji: "🥤", desc: "Pop Ice blender, creamy aneka rasa." },
  { id: "e12", cat: "es", name: "Es Susu Soda",   price: 9000, emoji: "🥤", tag: "Best Value", desc: "Susu + soda, sensasi menyegarkan yang unik." },
  { id: "e13", cat: "es", name: "Es Lemon",       price: 5000, emoji: "🍋", desc: "Lemon peras dingin, asam segar alami." },
  { id: "e14", cat: "es", name: "Es Jeruk",       price: 5000, emoji: "🍊", desc: "Jeruk peras dingin, vitamin C melimpah." },
  { id: "e15", cat: "es", name: "Lemon Tea",      price: 5000, emoji: "🍋", desc: "Teh lemon dingin, segar dan wangi." },
];

// Catatan papan: "Gelas jumbo +1k" — dipakai sebagai opsi upsize minuman.
const JUMBO_UPCHARGE = 1000;
