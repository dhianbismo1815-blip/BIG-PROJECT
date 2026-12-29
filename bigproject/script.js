/* ===== LOGIKA APLIKASI (JavaScript murni, tanpa PHP) =====
   Alur: render() membaca #hash di URL, lalu menampilkan halaman yang sesuai.
   Variabel U = pengguna yang sedang login (null = belum login). */
let U = null,
  q = "",
  msg = "";
const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
/* Data diambil dari data.php (harus dimuat sebelum script.js). */
if (!window.DATA) {
  throw new Error('data.php belum termuat. Buka lewat server PHP dan cek urutan <script>.');
}
let KLS = window.DATA.kelas;
const D = window.DATA.data;
let flt = KLS[0] || "";

/* DAFTAR MENU SIDEBAR: [kode halaman, teks menu]. Tambah baris di sini untuk halaman baru. */
const NAV = [
  ["dashboard", "Beranda"],
  ["siswa", "Data siswa"],
  ["guru", "Data guru"],
  ["kelas", "Data kelas"],
  ["mapel", "Mata pelajaran"],
  ["jadwal", "Jadwal pelajaran"],
  ["absensi", "Absensi"],
  ["nilai", "Nilai"],
  ["pengumuman", "Pengumuman"],
  ["profil", "Profil"],
];
const fin = (s) => Math.round(s.t * 0.3 + s.u * 0.3 + s.a * 0.4);
const pred = (n) => (n >= 85 ? "A" : n >= 75 ? "B" : n >= 65 ? "C" : "D");
const opt = (a, v) =>
  a.map((x) => `<option${x == v ? " selected" : ""}>${esc(x)}</option>`).join("");
const toast = (t) => {
  const e = $("#toast");
  e.textContent = t;
  e.style.display = "block";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.style.display = "none"), 2200);
};
const head = (t, s) => `<h1>${t}</h1><p class="mu" style="margin:0 0 1.25rem">${s}</p>`;
const trashBtn = (action, id, label = "Hapus") =>
  `<button type="button" class="btn ghost icon-del" data-a="${action}" data-id="${esc(id)}" title="${esc(label)}" aria-label="${esc(label)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg></button>`;

/* ===== 10 LAYOUT HALAMAN UTAMA =====
   Setiap fungsi di bawah mengembalikan HTML satu halaman. */
const P = {
  /* LAYOUT 1 - BERANDA (dashboard)
   Kartu statistik (jumlah siswa, guru, kelas, persentase hadir), grafik batang rata-rata nilai per kelas, dan pengumuman terbaru. */
  dashboard() {
    const S = D.siswa,
      hd = S.filter((s) => s.h == "H").length;
    const bars = KLS.map((k) => {
      const l = S.filter((s) => s.k == k),
        r = l.length ? Math.round(l.reduce((a, s) => a + fin(s), 0) / l.length) : 0;
      return `<div style="margin-bottom:.8rem"><div class="row" style="justify-content:space-between;margin:0 0 .2rem"><span>${k}</span><b>${r}</b></div><div class="bar"><i style="width:${r}%"></i></div></div>`;
    }).join("");
    return (
      head("Selamat datang, " + esc(U.name), "Ringkasan kegiatan akademik hari ini.") +
      `<div class="grid"><div class="card stat"><span class="mu">Siswa</span><b>${S.length}</b></div><div class="card stat"><span class="mu">Guru</span><b>${D.guru.length}</b></div><div class="card stat"><span class="mu">Kelas</span><b>${KLS.length}</b></div><div class="card stat"><span class="mu">Hadir hari ini</span><b>${S.length ? Math.round((hd / S.length) * 100) : 0}%</b></div></div>
 <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"><div class="card"><h2>Rata-rata nilai akhir per kelas</h2>${bars}</div><div class="card"><h2>Pengumuman terbaru</h2>${D.info
   .slice(0, 3)
   .map(
     (i) =>
       `<p style="margin:0 0 .8rem"><b>${esc(i.t)}</b><br><span class="mu">${esc(i.d)}</span></p>`,
   )
   .join("")}</div></div>`
    );
  },
  /* LAYOUT 2 - DATA SISWA
   Form tambah siswa, kolom pencarian (nama/NIS/kelas), dan tabel dengan tombol hapus. */
  siswa() {
    const L = D.siswa.filter((s) => (s.n + s.nis + s.k).toLowerCase().includes(q.toLowerCase()));
    return (
      head("Data siswa", "Tambah, cari, dan hapus data siswa.") +
      `<form class="card row" data-f="addSiswa"><input name="n" placeholder="Nama lengkap" required><input name="nis" placeholder="NIS" required><select name="k">${opt(KLS)}</select><button class="btn">Tambah siswa</button></form>
 <div class="card"><div class="row"><input id="q" placeholder="Cari nama, NIS, atau kelas" value="${esc(q)}"></div><div class="tw"><table><tr><th>NIS</th><th>Nama</th><th>Kelas</th><th></th></tr>${L.map((s) => `<tr><td>${esc(s.nis)}</td><td>${esc(s.n)}</td><td><span class="tag">${esc(s.k)}</span></td><td style="text-align:right">${trashBtn("delSiswa", s.id, "Hapus siswa")}</td></tr>`).join("") || '<tr><td colspan="4" class="mu">Tidak ada siswa yang cocok. Ubah kata kunci pencarian.</td></tr>'}</table></div></div>`
    );
  },
  /* LAYOUT 3 - DATA GURU
   Form tambah guru dan tampilan kartu berisi nama, mata pelajaran, serta wali kelas. */
  guru() {
    return (
      head("Data guru", "Pengajar dan wali kelas.") +
      `<form class="card row" data-f="addGuru"><input name="n" placeholder="Nama guru" required><input name="m" placeholder="Mata pelajaran" required><button class="btn">Tambah guru</button></form>
 <div class="grid">${D.guru.map((g) => `<div class="card"><div class="card-head"><b>${esc(g.n)}</b>${trashBtn("delGuru", g.id, "Hapus guru")}</div><span class="mu">${esc(g.m)}</span><p style="margin:.6rem 0 0">Wali kelas: <span class="tag">${esc(g.wali)}</span></p></div>`).join("") || '<div class="card mu">Belum ada data guru.</div>'}</div>`
    );
  },
  /* LAYOUT 4 - DATA KELAS
   Satu kartu per kelas: jumlah siswa dihitung otomatis dari data siswa, plus nama wali kelas. */
  kelas() {
    return (
      head("Data kelas", "Jumlah siswa dan wali kelas tiap kelas.") +
      `<div class="grid">${KLS.map((k, i) => `<div class="card"><div class="card-head"><h2>${esc(k)}</h2>${trashBtn("delKelas", k, "Hapus kelas")}</div><b style="font-size:1.8rem">${D.siswa.filter((s) => s.k == k).length}</b> <span class="mu">siswa</span><p class="mu" style="margin:.5rem 0 0">Wali: ${esc(D.guru[i] ? D.guru[i].n : "-")}</p></div>`).join("") || '<div class="card mu">Belum ada data kelas.</div>'}</div>`
    );
  },
  /* LAYOUT 5 - MATA PELAJARAN
   Form tambah mapel (pilih guru pengampu) dan tabel mapel beserta jam per minggu. */
  mapel() {
    return (
      head("Mata pelajaran", "Daftar mata pelajaran dan pengampunya.") +
      `<form class="card row" data-f="addMapel"><input name="n" placeholder="Nama mata pelajaran" required><select name="g">${D.guru.map((g, i) => `<option value="${i}">${esc(g.n)}</option>`).join("") || '<option value="-1">-</option>'}</select><button class="btn">Tambah mapel</button></form>
 <div class="card tw"><table><tr><th>Mata pelajaran</th><th>Guru pengampu</th><th>Jam/minggu</th><th></th></tr>${D.mapel.map((m) => `<tr><td>${esc(m.n)}</td><td>${esc(D.guru[m.g] ? D.guru[m.g].n : "-")}</td><td>${m.jam}</td><td style="text-align:right">${trashBtn("delMapel", m.id, "Hapus mapel")}</td></tr>`).join("") || '<tr><td colspan="4" class="mu">Belum ada mata pelajaran.</td></tr>'}</table></div>`
    );
  },
  /* LAYOUT 6 - JADWAL PELAJARAN
   Tabel jam x hari (Senin-Jumat). Pilih kelas lewat dropdown, isi jadwal diputar otomatis dari daftar mapel. */
  jadwal() {
    const H = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"],
      J = ["07:00", "08:30", "10:30", "12:30"],
      ki = Math.max(0, KLS.indexOf(flt)),
      M = D.mapel;
    return (
      head("Jadwal pelajaran", "Pilih kelas untuk melihat jadwal mingguan.") +
      `<div class="row"><select id="flt" style="flex:0 0 160px">${opt(KLS, flt)}</select></div><div class="card tw">${M.length ? `<table class="tt"><tr><th>Jam</th>${H.map((h) => `<th>${h}</th>`).join("")}</tr>${J.map(
        (j, r) =>
          `<tr><th>${j}</th>${H.map((h, d) => {
            const m = M[(d * 4 + r + ki) % M.length];
            const g = D.guru[m.g];
            return `<td><b>${esc(m.n)}</b><br><span class="mu">${esc(g ? g.n.split(",")[0] : "-")}</span></td>`;
          }).join("")}</tr>`,
      ).join("")}</table>` : '<p class="mu">Belum ada mata pelajaran untuk dijadwalkan.</p>'}</div>`
    );
  },
  /* LAYOUT 7 - ABSENSI HARIAN
   Pilih kelas, lalu tandai tiap siswa: H hadir, S sakit, I izin, A alpa. Ringkasan jumlah tampil di atas tabel. */
  absensi() {
    const L = D.siswa.filter((s) => s.k == flt),
      c = (x) => L.filter((s) => s.h == x).length;
    return (
      head("Absensi harian", "Tandai kehadiran: H hadir, S sakit, I izin, A alpa.") +
      `<div class="row"><select id="flt" style="flex:0 0 160px">${opt(KLS, flt)}</select><span class="mu">Hadir ${c("H")} · Sakit ${c("S")} · Izin ${c("I")} · Alpa ${c("A")}</span></div>
 <div class="card tw"><table><tr><th>Nama</th><th>Status</th></tr>${L.map((s) => `<tr><td>${esc(s.n)}</td><td class="seg">${["H", "S", "I", "A"].map((x) => `<button class="${x}${s.h == x ? " on" : ""}" data-a="abs" data-id="${s.id}" data-v="${x}">${x}</button>`).join("")}</td></tr>`).join("") || '<tr><td colspan="2" class="mu">Belum ada siswa di kelas ini.</td></tr>'}</table></div>
 <button class="btn" data-a="simpan">Simpan absensi</button>`
    );
  },
  /* LAYOUT 8 - NILAI SISWA
   Input tugas, UTS, UAS (0-100). Nilai akhir dan predikat (A-D) langsung dihitung saat mengetik. */
  nilai() {
    const L = D.siswa.filter((s) => s.k == flt),
      f = (s, k) =>
        `<input type="number" min="0" max="100" value="${s[k]}" data-n="${s.id}" data-k="${k}" aria-label="${k}">`;
    return (
      head("Nilai siswa", "Nilai akhir = tugas 30% + UTS 30% + UAS 40%.") +
      `<div class="row"><select id="flt" style="flex:0 0 160px">${opt(KLS, flt)}</select></div><div class="card tw"><table><tr><th>Nama</th><th>Tugas</th><th>UTS</th><th>UAS</th><th>Akhir</th><th>Predikat</th></tr>${L.map((s) => `<tr id="r${s.id}"><td>${esc(s.n)}</td><td>${f(s, "t")}</td><td>${f(s, "u")}</td><td>${f(s, "a")}</td><td class="fa"><b>${fin(s)}</b></td><td class="fp"><span class="tag">${pred(fin(s))}</span></td></tr>`).join("") || '<tr><td colspan="6" class="mu">Belum ada siswa di kelas ini.</td></tr>'}</table></div>`
    );
  },
  /* LAYOUT 9 - PENGUMUMAN
   Form terbitkan pengumuman (judul + isi) dan daftar pengumuman dengan tombol hapus. */
  pengumuman() {
    return (
      head("Pengumuman", "Informasi untuk siswa, guru, dan orang tua.") +
      `<form class="card" data-f="addInfo"><div class="row"><input name="t" placeholder="Judul pengumuman" required></div><div class="row"><input name="b" placeholder="Isi pengumuman" required><button class="btn">Terbitkan</button></div></form>
 ${D.info.map((i) => `<div class="card"><div class="card-head"><b>${esc(i.t)}</b><div class="row" style="margin:0;gap:.4rem"><span class="mu">${esc(i.d)}</span>${trashBtn("delInfo", i.id, "Hapus pengumuman")}</div></div><p style="margin:.4rem 0 0">${esc(i.b)}</p></div>`).join("") || '<div class="card mu">Belum ada pengumuman. Tulis yang pertama di atas.</div>'}`
    );
  },
  /* LAYOUT 10 - PROFIL
   Kartu data akun dan form ganti kata sandi (cek sandi lama, minimal 6 karakter). */
  profil() {
    return (
      head("Profil", "Data akun dan keamanan.") +
      `<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))"><div class="card"><h2>Akun</h2><p style="margin:0">Nama: <b>${esc(U.name)}</b></p><p style="margin:.3rem 0">Nama pengguna: <b>${esc(U.user)}</b></p><p style="margin:0">Peran: <span class="tag">Administrator</span></p></div>
 <form class="card" data-f="pass"><h2>Ganti kata sandi</h2>${msg ? `<div class="msg ${msg[0]}">${msg[1]}</div>` : ""}<div class="row"><input type="password" name="old" placeholder="Kata sandi lama" required></div><div class="row"><input type="password" name="new" placeholder="Kata sandi baru (min. 6 karakter)" required></div><button class="btn">Simpan kata sandi</button></form></div>`
    );
  },
};

/* ===== HALAMAN SEBELUM LOGIN ===== */
const AUTH = {
  /* HALAMAN LOGIN: form nama pengguna + kata sandi, tautan ke lupa kata sandi. */
  login: () =>
    `<div class="auth"><form class="box" data-f="login"><h1>SIAKAD</h1><p class="mu" style="margin:0 0 1.2rem">SMA Nusantara. Masuk untuk melanjutkan.</p>${msg ? `<div class="msg er">${msg}</div>` : ""}<label>Nama pengguna<input name="u" autocomplete="username" required></label><label>Kata sandi<input type="password" name="p" autocomplete="current-password" required></label><button class="btn">Masuk</button><p style="text-align:center;margin:1rem 0 0"><a href="#lupa" style="color:var(--primary);font-weight:700">Lupa kata sandi?</a></p><p class="mu" style="text-align:center;font-size:.82rem;margin:.8rem 0 0">Contoh akun: admin / admin123</p></form></div>`,
  /* HALAMAN LUPA KATA SANDI: input email, lalu tampil pesan bahwa tautan reset dikirim (simulasi). */
  lupa: () =>
    `<div class="auth"><form class="box" data-f="lupa"><h1>Lupa kata sandi</h1><p class="mu" style="margin:0 0 1.2rem">Masukkan email terdaftar. Kami kirim tautan untuk membuat kata sandi baru.</p>${msg ? `<div class="msg ok">${msg}</div>` : ""}<label>Email<input type="email" name="e" placeholder="nama@sekolah.sch.id" required></label><button class="btn">Kirim tautan reset</button><p style="text-align:center;margin:1rem 0 0"><a href="#login" style="color:var(--primary);font-weight:700">Kembali ke halaman masuk</a></p></form></div>`,
};

/* render(): menggambar ulang layar.
   Belum login -> halaman login/lupa. Sudah login -> sidebar + halaman sesuai #hash. */
function render() {
  const r = (location.hash || "#").slice(1);
  if (!U) {
    const k = r == "lupa" ? "lupa" : "login";
    $("#root").innerHTML = AUTH[k]();
    return;
  }
  const p = P[r] ? r : "dashboard";
  $("#root").innerHTML =
    `<div class="app"><nav class="sb"><div class="brand">SIAKAD<small>SMA Nusantara</small></div>${NAV.map(([k, t]) => `<a href="#${k}" class="${k == p ? "on" : ""}">${t}</a>`).join("")}<button class="out" data-a="logout">Keluar</button></nav><main><div class="top"><button class="btn" data-a="menu">Menu</button><b>SIAKAD</b></div>${P[p]()}</main></div>`;
  document.body.classList.remove("menu");
  window.scrollTo(0, 0);
}
/* Kirim perubahan data ke data.php agar tersimpan di database MySQL */
async function api(action, payload = {}) {
  const res = await fetch("data.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const json = await res.json();
  if (!res.ok || !json.ok) {
    throw new Error(json.error || "Gagal menyimpan ke database");
  }
  return json;
}
const nilaiTimers = {};
function saveNilai(s, k) {
  const key = s.id + "_" + k;
  clearTimeout(nilaiTimers[key]);
  nilaiTimers[key] = setTimeout(() => {
    api("nilai", { id: s.id, k, v: s[k] }).catch((err) => toast(err.message));
  }, 250);
}
/* H = penanganan FORM (dipanggil saat tombol submit ditekan). Contoh akun: admin / admin123 */
const H = {
  login(v) {
    if (v.u == "admin" && v.p == (H.pw || "admin123")) {
      U = { user: "admin", name: "Bu Kartika" };
      msg = "";
      location.hash = "#dashboard";
      render();
    } else {
      msg = "Nama pengguna atau kata sandi salah. Periksa lalu coba lagi.";
      render();
    }
  },
  lupa(v) {
    msg = "Tautan reset dikirim ke " + esc(v.e) + ". Periksa kotak masuk Anda.";
    render();
    msg = "";
  },
  async addSiswa(v) {
    try {
      const r = await api("addSiswa", { n: v.n, nis: v.nis, k: v.k });
      D.siswa.push({ id: r.id, n: v.n, nis: v.nis, k: v.k, h: "H", t: 0, u: 0, a: 0 });
      render();
      toast("Siswa ditambahkan ke database");
    } catch (err) {
      toast(err.message);
    }
  },
  async addGuru(v) {
    try {
      const r = await api("addGuru", { n: v.n, m: v.m });
      D.guru.push({ id: r.id, n: v.n, m: v.m, wali: "-" });
      render();
      toast("Guru ditambahkan ke database");
    } catch (err) {
      toast(err.message);
    }
  },
  async addMapel(v) {
    try {
      const r = await api("addMapel", { n: v.n, g: +v.g });
      D.mapel.push({ id: r.id, n: v.n, g: +v.g, jam: 2 });
      render();
      toast("Mata pelajaran ditambahkan ke database");
    } catch (err) {
      toast(err.message);
    }
  },
  async addInfo(v) {
    const d = new Date().toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    try {
      const r = await api("addInfo", { t: v.t, b: v.b, d });
      D.info.unshift({ id: r.id, t: v.t, b: v.b, d });
      render();
      toast("Pengumuman diterbitkan ke database");
    } catch (err) {
      toast(err.message);
    }
  },
  pass(v) {
    const cur = H.pw || "admin123";
    msg =
      v.old != cur
        ? ["er", "Kata sandi lama salah."]
        : v.new.length < 6
          ? ["er", "Kata sandi baru minimal 6 karakter."]
          : ((H.pw = v.new), ["ok", "Kata sandi diperbarui."]);
    render();
    msg = "";
  },
};
/* A = penanganan TOMBOL (atribut data-a). logout: hapus data login lalu kembali ke halaman masuk. */
const A = {
  logout() {
    U = null;
    msg = "";
    location.hash = "#login";
    render();
  },
  menu() {
    document.body.classList.toggle("menu");
  },
  async delSiswa(d) {
    try {
      await api("delSiswa", { id: +d.id });
      D.siswa = D.siswa.filter((s) => s.id != d.id);
      render();
      toast("Siswa dihapus dari database");
    } catch (err) {
      toast(err.message);
    }
  },
  async delGuru(d) {
    try {
      const id = +d.id;
      const idx = D.guru.findIndex((g) => g.id == id);
      await api("delGuru", { id });
      D.guru = D.guru.filter((g) => g.id != id);
      if (idx >= 0) {
        D.mapel.forEach((m) => {
          if (m.g === idx) m.g = -1;
          else if (m.g > idx) m.g--;
        });
      }
      render();
      toast("Guru dihapus dari database");
    } catch (err) {
      toast(err.message);
    }
  },
  async delKelas(d) {
    try {
      const k = d.id;
      await api("delKelas", { k });
      KLS = KLS.filter((x) => x != k);
      if (!KLS.includes(flt)) flt = KLS[0] || "";
      render();
      toast("Kelas dihapus dari database");
    } catch (err) {
      toast(err.message);
    }
  },
  async delMapel(d) {
    try {
      await api("delMapel", { id: +d.id });
      D.mapel = D.mapel.filter((m) => m.id != d.id);
      render();
      toast("Mata pelajaran dihapus dari database");
    } catch (err) {
      toast(err.message);
    }
  },
  async delInfo(d) {
    try {
      await api("delInfo", { id: +d.id });
      D.info = D.info.filter((i) => i.id != d.id);
      render();
      toast("Pengumuman dihapus dari database");
    } catch (err) {
      toast(err.message);
    }
  },
  async abs(d) {
    try {
      await api("abs", { id: +d.id, v: d.v });
      D.siswa.find((s) => s.id == d.id).h = d.v;
      render();
    } catch (err) {
      toast(err.message);
    }
  },
  async simpan() {
    try {
      const items = D.siswa.filter((s) => s.k == flt).map((s) => ({ id: s.id, h: s.h }));
      await api("simpanAbsensi", { items });
      toast("Absensi tersimpan ke database");
    } catch (err) {
      toast(err.message);
    }
  },
};
/* Pendengar event: satu pendengar untuk semua form, klik, dan input di seluruh halaman. */
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    v = Object.fromEntries(new FormData(f));
  H[f.dataset.f](v);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]");
  if (b) A[b.dataset.a](b.dataset);
});
document.addEventListener("change", (e) => {
  if (e.target.id == "flt") {
    flt = e.target.value;
    render();
  }
});
document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.id == "q") {
    q = t.value;
    const p = t.selectionStart;
    render();
    const n = $("#q");
    n.focus();
    n.setSelectionRange(p, p);
  } else if (t.dataset.n) {
    const s = D.siswa.find((x) => x.id == t.dataset.n);
    s[t.dataset.k] = Math.max(0, Math.min(100, +t.value || 0));
    const r = $("#r" + s.id);
    r.querySelector(".fa").innerHTML = "<b>" + fin(s) + "</b>";
    r.querySelector(".fp").innerHTML = '<span class="tag">' + pred(fin(s)) + "</span>";
    saveNilai(s, t.dataset.k);
  }
});
window.addEventListener("hashchange", () => {
  msg = "";
  render();
});
render();