
  //  GUDANG RAKIT - app.js
  //  Satu file JavaScript untuk semua halaman.
  //  Halaman dikenali dari atribut <body data-page="...">

  //  Daftar isi:
  //  1. Data & penyimpanan (LocalStorage)
  //  2. Fungsi bantu
  //  3. Halaman Ringkasan   (dashboard)
  //  4. Halaman Laci produk (produk)
  //  5. Halaman Kasir       (kasir)
  //  6. Halaman Riwayat     (riwayat)
  //  7. Penentu halaman
"use strict";

// 1. DATA & PENYIMPANAN

// Kunci penyimpanan di LocalStorage (object)
const KUNCI = { produk: "gr_produk", jual: "gr_penjualan" };

const KATEGORI = ["Memori", "Penyimpanan", "Periferal", "Kabel", "Jaringan", "Komponen"];

// Data contoh yang dipakai saat pertama kali website dibuka
const DATA_AWAL = [
  { id: "p1", no: 1, nama: "RAM DDR4 8GB",          kategori: "Memori",      harga: 380000, stok: 12, min: 4 },
  { id: "p2", no: 2, nama: "SSD SATA 480GB",        kategori: "Penyimpanan", harga: 520000, stok: 8,  min: 3 },
  { id: "p3", no: 3, nama: "Mouse Optik Kabel",     kategori: "Periferal",   harga: 65000,  stok: 25, min: 6 },
  { id: "p4", no: 4, nama: "Keyboard Mekanik",      kategori: "Periferal",   harga: 340000, stok: 3,  min: 3 },
  { id: "p5", no: 5, nama: "Kabel HDMI 2 meter",    kategori: "Kabel",       harga: 45000,  stok: 18, min: 5 },
  { id: "p6", no: 6, nama: "Router WiFi Dual Band", kategori: "Jaringan",    harga: 275000, stok: 2,  min: 3 },
  { id: "p7", no: 7, nama: "Power Supply 450W",     kategori: "Komponen",    harga: 410000, stok: 0,  min: 2 },
  { id: "p8", no: 8, nama: "Thermal Paste",         kategori: "Komponen",    harga: 30000,  stok: 30, min: 8 }
];

// Object pembungkus untuk membaca/menulis LocalStorage
const Penyimpanan = {
  baca(kunci, cadangan) {
    try {
      const teks = localStorage.getItem(kunci);
      return teks ? JSON.parse(teks) : cadangan;
    } catch (e) {
      return cadangan; // jika data rusak, pakai nilai cadangan
    }
  },
  tulis(kunci, data) {
    localStorage.setItem(kunci, JSON.stringify(data));
  }
};

// Data yang dipakai di seluruh halaman
let daftarProduk = Penyimpanan.baca(KUNCI.produk, null);
if (daftarProduk === null) {          // selection: pertama kali dibuka
  daftarProduk = DATA_AWAL;
  simpanProduk();
}
let daftarJual = Penyimpanan.baca(KUNCI.jual, []);

function simpanProduk() { Penyimpanan.tulis(KUNCI.produk, daftarProduk); }
function simpanJual()   { Penyimpanan.tulis(KUNCI.jual, daftarJual); }

// 2. FUNGSI BANTU 

// Ambil elemen berdasarkan id (versi pendek)
function el(id) { return document.getElementById(id); }

// Ubah angka menjadi format rupiah: 45000 -> "Rp 45.000"
function rupiah(angka) { return "Rp " + Number(angka).toLocaleString("id-ID"); }

// Cegah teks dari input pengguna dibaca sebagai HTML
function esc(teks) {
  const div = document.createElement("div");
  div.textContent = teks;
  return div.innerHTML;
}

function formatTanggal(iso) {
  return new Date(iso).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

// Notifikasi kecil di bawah layar
let timerToast;
function toast(pesan, gagal = false) {
  const t = el("toast");
  t.textContent = pesan;
  t.className = "tampil" + (gagal ? " gagal" : "");
  clearTimeout(timerToast);
  timerToast = setTimeout(() => { t.className = ""; }, 2600);
}

// Tampilkan / hapus pesan error di bawah input form
function setError(idInput, pesan) {
  const input = el(idInput);
  const span = el("err-" + idInput) || el("err-" + (input ? input.dataset.err : ""));
  if (span) span.textContent = pesan;
  if (input) input.classList.toggle("invalid", pesan !== "");
}
function bersihkanError(form) {
  form.querySelectorAll(".error").forEach(function (s) { s.textContent = ""; });
  form.querySelectorAll(".invalid").forEach(function (i) { i.classList.remove("invalid"); });
}

// Status stok: "habis", "tipis", atau "aman"
function statusStok(p) {
  if (p.stok === 0) return "habis";
  if (p.stok <= p.min) return "tipis";
  return "aman";
}
function teksStatus(p) {
  const s = statusStok(p);
  if (s === "habis") return "Habis, perlu diisi";
  if (s === "tipis") return "Menipis, sisa " + p.stok;
  return "Stok aman, " + p.stok + " unit";
}

// Cari produk berdasarkan id
function cariProduk(id) {
  return daftarProduk.find(function (p) { return p.id === id; });
}

// Isi <select> dari array (looping)
function isiSelect(select, daftar, teksAwal) {
  let html = teksAwal ? '<option value="">' + teksAwal + "</option>" : "";
  for (let i = 0; i < daftar.length; i++) {
    html += '<option value="' + esc(daftar[i]) + '">' + esc(daftar[i]) + "</option>";
  }
  select.innerHTML = html;
}

// Kotak statistik (dipakai di Ringkasan & Riwayat)
function htmlStat(angka, ket, sorot) {
  return '<div class="stat' + (sorot ? " sorot" : "") + '"><span class="angka">' + angka +
         '</span><span class="ket">' + ket + "</span></div>";
}

// 3. HALAMAN RINGKASAN

function halamanDashboard() {
  // hitung total dengan looping
  let totalUnit = 0, nilaiStok = 0;
  daftarProduk.forEach(function (p) {
    totalUnit += p.stok;
    nilaiStok += p.stok * p.harga;
  });

  // penjualan hari ini
  const hariIni = new Date().toDateString();
  let jualHariIni = 0;
  daftarJual.forEach(function (j) {
    if (new Date(j.tanggal).toDateString() === hariIni) jualHariIni += j.total;
  });

  el("statistik").innerHTML =
    htmlStat(daftarProduk.length, "jenis produk di rak") +
    htmlStat(totalUnit, "unit barang tersimpan") +
    htmlStat(rupiah(nilaiStok), "nilai seluruh stok") +
    htmlStat(rupiah(jualHariIni), "penjualan hari ini", true);

  // laci yang menipis / habis, diurutkan dari stok terkecil
  const perlu = daftarProduk
    .filter(function (p) { return statusStok(p) !== "aman"; })
    .sort(function (a, b) { return a.stok - b.stok; });

  let htmlTipis = "";
  perlu.forEach(function (p) {
    htmlTipis += "<li><span>" + esc(p.nama) + "<small>" + esc(p.kategori) + "</small></span><strong>" +
                 (p.stok === 0 ? "Habis" : "Sisa " + p.stok) + "</strong></li>";
  });
  el("listTipis").innerHTML = htmlTipis || '<li class="kosong">Semua laci stoknya aman.</li>';

  // 5 penjualan terakhir
  const terakhir = daftarJual.slice(-5).reverse();
  let htmlJual = "";
  terakhir.forEach(function (j) {
    htmlJual += "<li><span>" + esc(j.pembeli) + "<small>" + formatTanggal(j.tanggal) + "</small></span><strong>" +
                rupiah(j.total) + "</strong></li>";
  });
  el("listJual").innerHTML = htmlJual || '<li class="kosong">Belum ada penjualan. Mulai dari halaman Kasir.</li>';
}

// 4. HALAMAN LACI PRODUK

let idRestock = null; // produk yang sedang diisi stoknya

function halamanProduk() {
  isiSelect(el("kategori"), KATEGORI, "Pilih kategori");
  isiSelect(el("filterKategori"), KATEGORI, "Semua kategori");
  gambarRak();

  // jQuery: pencarian & filter kategori (fitur wajib jQuery)
  $("#cari").on("input", terapkanFilter);
  $("#filterKategori").on("change", terapkanFilter);

  // EventListener: form tambah/edit
  el("formProduk").addEventListener("submit", function (e) {
    e.preventDefault();
    simpanForm();
  });
  el("btnBatal").addEventListener("click", resetForm);

  // EventListener (delegasi): tombol di dalam laci
  el("rak").addEventListener("click", function (e) {
    const tombol = e.target.closest("button[data-aksi]");
    if (!tombol) return;
    const id = tombol.dataset.id;
    const aksi = tombol.dataset.aksi;

    if (aksi === "edit") isiFormEdit(id);
    else if (aksi === "hapus") hapusProduk(id);
    else if (aksi === "restock") bukaRestock(id);
  });

  // dialog tambah stok
  el("formRestock").addEventListener("submit", function (e) {
    e.preventDefault();
    prosesRestock();
  });
  el("restockBatal").addEventListener("click", function () { el("dlgRestock").close(); });
}

// Buat segmen indikator stok (10 kotak)
function htmlMeter(p) {
  let isi = 0;
  if (p.stok > 0) isi = Math.min(10, Math.max(1, Math.round(p.stok / (p.min * 3) * 10)));
  let html = '<div class="meter" aria-hidden="true">';
  for (let i = 0; i < 10; i++) {
    html += i < isi ? '<i class="isi"></i>' : "<i></i>";
  }
  return html + "</div>";
}

// Tampilkan semua laci (looping)
function gambarRak() {
  let html = "";
  daftarProduk.forEach(function (p) {
    html +=
      '<article class="laci ' + statusStok(p) + '" data-nama="' + esc(p.nama.toLowerCase()) +
      '" data-kategori="' + esc(p.kategori) + '">' +
        '<div class="laci-label"><span>LCI-' + String(p.no).padStart(3, "0") + "</span><span>" + esc(p.kategori) + "</span></div>" +
        '<div class="laci-body"><h3>' + esc(p.nama) + '</h3><p class="harga">' + rupiah(p.harga) + "</p>" +
          htmlMeter(p) + '<span class="status">' + teksStatus(p) + "</span></div>" +
        '<div class="laci-aksi">' +
          '<button class="btn kecil" data-aksi="restock" data-id="' + p.id + '">Isi stok</button>' +
          '<button class="btn kecil alt" data-aksi="edit" data-id="' + p.id + '">Edit</button>' +
          '<button class="btn kecil alt" data-aksi="hapus" data-id="' + p.id + '">Hapus</button>' +
        "</div>" +
      "</article>";
  });
  el("rak").innerHTML = html;
  terapkanFilter();
}

// jQuery: sembunyikan laci yang tidak cocok dengan kata kunci / kategori
function terapkanFilter() {
  const kata = $("#cari").val().toLowerCase().trim();
  const kat = $("#filterKategori").val();
  let tampil = 0;

  $(".laci").each(function () {
    const cocokNama = String($(this).attr("data-nama")).indexOf(kata) !== -1;
    const cocokKat = kat === "" || $(this).attr("data-kategori") === kat;
    const cocok = cocokNama && cocokKat;
    $(this).toggleClass("sembunyi", !cocok);
    if (cocok) tampil++;
  });

  $("#kosongCari").prop("hidden", tampil > 0);
}

// Validasi form produk. Mengembalikan object data jika valid, atau null.
function validasiProduk() {
  bersihkanError(el("formProduk"));
  const idEdit = el("idProduk").value;
  const nama = el("nama").value.trim();
  const kategori = el("kategori").value;
  const harga = el("harga").value;
  const stok = el("stok").value;
  const min = el("min").value;
  let valid = true;

  if (nama.length < 3) {
    setError("nama", "Nama produk minimal 3 karakter."); valid = false;
  } else {
    // cek nama kembar (looping dengan some)
    const kembar = daftarProduk.some(function (p) {
      return p.nama.toLowerCase() === nama.toLowerCase() && p.id !== idEdit;
    });
    if (kembar) { setError("nama", "Nama produk ini sudah ada."); valid = false; }
  }
  if (kategori === "") { setError("kategori", "Pilih salah satu kategori."); valid = false; }
  if (harga === "" || Number(harga) <= 0 || !Number.isInteger(Number(harga))) {
    setError("harga", "Harga harus bilangan bulat lebih dari 0."); valid = false;
  }
  if (stok === "" || Number(stok) < 0 || !Number.isInteger(Number(stok))) {
    setError("stok", "Stok harus 0 atau lebih."); valid = false;
  }
  if (min === "" || Number(min) < 1 || !Number.isInteger(Number(min))) {
    setError("min", "Batas minimal 1."); valid = false;
  }
  if (!valid) return null;

  return { nama: nama, kategori: kategori, harga: Number(harga), stok: Number(stok), min: Number(min) };
}

function simpanForm() {
  const data = validasiProduk();
  if (!data) { toast("Periksa lagi isian form.", true); return; }

  const idEdit = el("idProduk").value;
  if (idEdit) {
    // mode edit: ubah object yang sudah ada
    Object.assign(cariProduk(idEdit), data);
    toast("Produk diperbarui.");
  } else {
    // mode tambah: nomor laci = nomor terbesar + 1
    let noTerbesar = 0;
    for (const p of daftarProduk) { if (p.no > noTerbesar) noTerbesar = p.no; }
    data.id = "p" + Date.now();
    data.no = noTerbesar + 1;
    daftarProduk.push(data);
    toast("Produk baru masuk ke laci.");
  }
  simpanProduk();
  resetForm();
  gambarRak();
}

function isiFormEdit(id) {
  const p = cariProduk(id);
  if (!p) return;
  el("idProduk").value = p.id;
  el("nama").value = p.nama;
  el("kategori").value = p.kategori;
  el("harga").value = p.harga;
  el("stok").value = p.stok;
  el("min").value = p.min;
  el("judulForm").textContent = "Edit produk";
  el("btnSimpan").textContent = "Simpan perubahan";
  el("btnBatal").hidden = false;
  bersihkanError(el("formProduk"));
  el("nama").focus();
}

function resetForm() {
  el("formProduk").reset();
  el("idProduk").value = "";
  el("judulForm").textContent = "Tambah produk";
  el("btnSimpan").textContent = "Simpan produk";
  el("btnBatal").hidden = true;
  bersihkanError(el("formProduk"));
}

function hapusProduk(id) {
  const p = cariProduk(id);
  if (!p) return;
  if (!confirm('Hapus "' + p.nama + '" dari gudang?')) return;
  daftarProduk = daftarProduk.filter(function (x) { return x.id !== id; });
  simpanProduk();
  gambarRak();
  toast("Produk dihapus.");
}

function bukaRestock(id) {
  const p = cariProduk(id);
  if (!p) return;
  idRestock = id;
  el("restockNama").textContent = p.nama + " (stok sekarang " + p.stok + ")";
  el("restockJumlah").value = "";
  setError("restock", "");
  el("dlgRestock").showModal();
}

function prosesRestock() {
  const jumlah = Number(el("restockJumlah").value);
  if (!Number.isInteger(jumlah) || jumlah < 1) {
    el("err-restock").textContent = "Masukkan jumlah minimal 1.";
    return;
  }
  cariProduk(idRestock).stok += jumlah;
  simpanProduk();
  el("dlgRestock").close();
  gambarRak();
  toast("Stok bertambah " + jumlah + " unit.");
}

//5. HALAMAN KASIR 

let keranjang = []; // isi: { id, nama, harga, qty }

function halamanKasir() {
  isiPilihanProduk();
  gambarKeranjang();

  el("pilihProduk").addEventListener("change", tampilInfoStok);
  el("formItem").addEventListener("submit", function (e) {
    e.preventDefault();
    tambahKeKeranjang();
  });
  el("formBayar").addEventListener("submit", function (e) {
    e.preventDefault();
    bayar();
  });
  // hapus item keranjang (delegasi event)
  el("isiKeranjang").addEventListener("click", function (e) {
    const tombol = e.target.closest("button[data-hapus]");
    if (!tombol) return;
    keranjang.splice(Number(tombol.dataset.hapus), 1);
    gambarKeranjang();
  });
}

// Hanya produk yang stoknya masih ada yang muncul di pilihan
function isiPilihanProduk() {
  let html = '<option value="">Pilih produk</option>';
  daftarProduk.forEach(function (p) {
    if (p.stok > 0) {
      html += '<option value="' + p.id + '">' + esc(p.nama) + " - " + rupiah(p.harga) + "</option>";
    }
  });
  el("pilihProduk").innerHTML = html;
  tampilInfoStok();
}

// Berapa yang masih bisa diambil (stok dikurangi isi keranjang)
function sisaBisaDiambil(id) {
  const p = cariProduk(id);
  const diKeranjang = keranjang.find(function (k) { return k.id === id; });
  return p.stok - (diKeranjang ? diKeranjang.qty : 0);
}

function tampilInfoStok() {
  const id = el("pilihProduk").value;
  el("infoStok").textContent = id ? "Bisa diambil: " + sisaBisaDiambil(id) + " unit" : "Pilih produk untuk melihat stok.";
}

function tambahKeKeranjang() {
  bersihkanError(el("formItem"));
  const id = el("pilihProduk").value;
  const qty = Number(el("qty").value);
  let valid = true;

  if (id === "") { setError("pilihProduk", "Pilih produk terlebih dahulu."); el("err-pilih").textContent = "Pilih produk terlebih dahulu."; valid = false; }
  if (!Number.isInteger(qty) || qty < 1) { el("err-qty").textContent = "Jumlah minimal 1."; el("qty").classList.add("invalid"); valid = false; }
  if (valid && qty > sisaBisaDiambil(id)) {
    el("err-qty").textContent = "Melebihi stok. Maksimal " + sisaBisaDiambil(id) + " unit.";
    el("qty").classList.add("invalid");
    valid = false;
  }
  if (!valid) return;

  const p = cariProduk(id);
  const ada = keranjang.find(function (k) { return k.id === id; });
  if (ada) ada.qty += qty;              // produk sama: tambah jumlah
  else keranjang.push({ id: p.id, nama: p.nama, harga: p.harga, qty: qty });

  el("qty").value = 1;
  gambarKeranjang();
  tampilInfoStok();
}

function gambarKeranjang() {
  let html = "", total = 0;
  keranjang.forEach(function (k, i) {
    const sub = k.harga * k.qty;
    total += sub;
    html += "<tr><td>" + esc(k.nama) + '</td><td class="angka">' + k.qty + '</td><td class="angka">' + rupiah(sub) +
            '</td><td><button class="btn kecil alt" data-hapus="' + i + '" aria-label="Hapus ' + esc(k.nama) + '">Hapus</button></td></tr>';
  });
  el("isiKeranjang").innerHTML = html || '<tr><td colspan="4" class="kosong">Keranjang masih kosong.</td></tr>';
  el("totalKeranjang").textContent = rupiah(total);
}

function bayar() {
  bersihkanError(el("formBayar"));
  const pembeli = el("pembeli").value.trim();

  if (keranjang.length === 0) { toast("Keranjang masih kosong.", true); return; }
  if (pembeli.length < 3) {
    el("err-pembeli").textContent = "Nama pembeli minimal 3 karakter.";
    el("pembeli").classList.add("invalid");
    return;
  }

  // pastikan stok masih cukup, lalu kurangi stok
  for (const k of keranjang) {
    if (cariProduk(k.id).stok < k.qty) { toast("Stok " + k.nama + " tidak cukup.", true); return; }
  }
  let total = 0;
  keranjang.forEach(function (k) {
    cariProduk(k.id).stok -= k.qty;
    total += k.harga * k.qty;
  });

  daftarJual.push({
    id: "t" + Date.now(),
    tanggal: new Date().toISOString(),
    pembeli: pembeli,
    items: keranjang,
    total: total
  });
  simpanProduk();
  simpanJual();

  keranjang = [];
  el("formBayar").reset();
  isiPilihanProduk();
  gambarKeranjang();
  toast("Transaksi tersimpan: " + rupiah(total));
}

// 6. HALAMAN RIWAYAT 

function halamanRiwayat() {
  gambarRiwayat();
  el("btnHapusRiwayat").addEventListener("click", function () {
    if (daftarJual.length === 0) { toast("Riwayat sudah kosong.", true); return; }
    if (!confirm("Hapus semua riwayat penjualan? Stok barang tidak dikembalikan.")) return;
    daftarJual = [];
    simpanJual();
    gambarRiwayat();
    toast("Riwayat dihapus.");
  });
}

function gambarRiwayat() {
  let pendapatan = 0, barangTerjual = 0;
  const laris = {};          // object: { namaProduk: jumlahTerjual }
  let html = "";

  // urutan terbaru di atas
  for (let i = daftarJual.length - 1; i >= 0; i--) {
    const j = daftarJual[i];
    pendapatan += j.total;
    let daftarBarang = "";
    j.items.forEach(function (it) {
      barangTerjual += it.qty;
      laris[it.nama] = (laris[it.nama] || 0) + it.qty;
      daftarBarang += "<li>" + esc(it.nama) + " x " + it.qty + " = " + rupiah(it.harga * it.qty) + "</li>";
    });
    html += "<details><summary><span>" + esc(j.pembeli) + " - " + formatTanggal(j.tanggal) +
            "</span><strong>" + rupiah(j.total) + "</strong></summary><ul>" + daftarBarang + "</ul></details>";
  }
  el("daftarTransaksi").innerHTML = html || '<p class="kosong">Belum ada transaksi.</p>';

  el("statRiwayat").innerHTML =
    htmlStat(daftarJual.length, "transaksi") +
    htmlStat(barangTerjual, "unit barang terjual") +
    htmlStat(rupiah(pendapatan), "total pendapatan", true);

  // produk terlaris: ubah object jadi array lalu urutkan
  const urut = Object.entries(laris).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
  let htmlLaris = "";
  urut.forEach(function (baris, i) {
    htmlLaris += "<li><span>" + (i + 1) + ". " + esc(baris[0]) + "</span><strong>" + baris[1] + " terjual</strong></li>";
  });
  el("listLaris").innerHTML = htmlLaris || '<li class="kosong">Belum ada data penjualan.</li>';
}

//PENENTU HALAMAN 

document.addEventListener("DOMContentLoaded", function () {
  switch (document.body.dataset.page) {
    case "dashboard": halamanDashboard(); break;
    case "produk":    halamanProduk();    break;
    case "kasir":     halamanKasir();     break;
    case "riwayat":   halamanRiwayat();   break;
  }
});
