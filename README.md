# Gudang Rakit

Aplikasi web pengelolaan stok dan penjualan untuk toko perlengkapan komputer. Dibuat sebagai tugas UAS mata kuliah Pemrograman Web (Inventory & Sales Management).

Tampilannya terinspirasi dari meja kerja perakit PC: latar berpetak seperti alas potong, setiap produk disimpan dalam "laci" berlabel kuning, dan sisa stok ditunjukkan indikator 10 kotak yang berubah warna saat stok menipis.

## Fitur

| Halaman | Fitur |
|---|---|
| **Ringkasan** (`index.html`) | Jumlah produk, total unit, nilai stok, penjualan hari ini, daftar stok menipis, dan 5 penjualan terakhir |
| **Laci produk** (`produk.html`) | Tambah, edit, dan hapus produk, isi stok lewat dialog, pencarian dan filter kategori |
| **Kasir** (`kasir.html`) | Keranjang belanja, pembayaran, dan stok berkurang otomatis |
| **Riwayat** (`riwayat.html`) | Daftar transaksi beserta rinciannya, total pendapatan, dan produk terlaris |

Indikator stok:

- Hijau: stok aman
- Oranye: stok menipis (sama dengan atau di bawah batas yang ditentukan per produk)
- Merah: stok habis

## Teknologi

- HTML5 dengan Semantic HTML
- CSS3 responsif (Grid, Flexbox, CSS variables)
- JavaScript (function, selection, looping, object)
- DOM dan EventListener
- jQuery 3.7.1 untuk fitur pencarian dan filter produk
- LocalStorage untuk menyimpan data di browser

Tidak memerlukan backend maupun database.

## Struktur proyek

```
UAS-Pemrograman-Web/
├── index.html      # Halaman ringkasan
├── produk.html     # Halaman laci produk (CRUD & restock)
├── kasir.html      # Halaman kasir
├── riwayat.html    # Halaman riwayat penjualan
├── style.css       # Seluruh gaya tampilan
└── app.js          # Seluruh logika program
```

## Cara kerja singkat

- Setiap halaman memuat `app.js`. Fungsi yang dijalankan ditentukan dari atribut `data-page` pada tag `<body>`.
- Data produk dan penjualan disimpan di LocalStorage dengan kunci `gr_produk` dan `gr_penjualan`.
- Saat pertama dibuka, aplikasi mengisi 8 produk contoh.
- Saat pembayaran, stok dicek ulang sebelum dikurangi, sehingga stok tidak bisa menjadi negatif.

## Validasi form

- Nama produk minimal 3 karakter dan tidak boleh kembar.
- Kategori wajib dipilih.
- Harga berupa bilangan bulat lebih dari 0.
- Stok berupa bilangan bulat 0 atau lebih.
- Jumlah beli minimal 1 dan tidak boleh melebihi stok.
- Nama pembeli minimal 3 karakter.

## Reset data

Untuk mengembalikan ke data awal, hapus data situs (site data) lewat DevTools browser, lalu muat ulang halaman.

## Catatan

- jQuery dan font Google dimuat dari CDN, jadi dibutuhkan koneksi internet saat pertama kali dibuka.
- Menghapus riwayat penjualan tidak mengembalikan stok barang.
- Data tersimpan per browser dan per perangkat karena memakai LocalStorage.

## Pembuat

Nama: _isi nama kamu_
NIM: _isi NIM kamu_
Mata kuliah: Pemrograman Web
