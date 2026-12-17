# Design: Landing PMB UISB ("Formulir Cetak")

Landing = formulir cetak resmi UISB. Dashboard admin tetap glassmorphism ungu-gold (scope CSS `.doc` hanya untuk landing).

## Warna (frontend/src/index.css, @theme)
- paper `oklch(0.985 0.008 300)` latar; ink `oklch(0.24 0.05 300)` teks; ink2 `oklch(0.44 0.04 300)` teks sekunder; rule `oklch(0.86 0.02 300)` garis tipis
- plum `oklch(0.38 0.15 300)` blok pekat (Biaya, header form, tombol); plum-deep untuk hover
- brass `oklch(0.8 0.15 82)` hanya garis ganda kop, garis atas tabel biaya, dan seleksi teks

## Tipografi
Source Serif 4 (judul, angka, cap) + Public Sans (isi, kontrol). Dua file variable di `frontend/public/fonts/`. Judul 2.5rem mobile sampai 4.5rem desktop, letter-spacing -0.01em.

## Bentuk
Sudut 2px, tanpa bayangan, struktur dari garis (2px ink untuk atas daftar, 1px rule antar baris). Tombol `.btn-solid` / `.btn-line`, kolom isian `.field` (native input/select), kotak kosong `.blank` bergaris putus untuk data yang belum ada.

## Gerak
Satu momen: cap DITERIMA (`.stamp`) saat formulir terkirim. Mati di `prefers-reduced-motion`.

## Aset
Logo resmi `public/brand/logo-uisb.png`; foto `public/brand/lab-komputer.jpg` (milik UISB, dari video/flyer/bahan/foto-wisuda.jpg, dikecilkan ke 1400px).

## Bagian halaman
Kop sticky + menu (Program Studi, Biaya, Alur, Kontak, FAQ) > hero (judul, tanggal penting, foto) > program studi > rincian biaya (plum) > alur > kontak dan lokasi > FAQ > formulir (kode referral tampil jika ada) > footer.

## Admin (Operate): Neomorphism
Satu dasar lavender (`--neo-bg`), kedalaman dari pasangan bayangan terang/gelap (`.neo-raised`, `.neo-sm`, `.neo-inset`), tanpa garis tepi. Kartu = timbul, kolom isian/trek bar/menu aktif = cekung. Ungu `plum` untuk data utama, gold untuk "Belum bayar", abu untuk "Batal". Judul serif, angka tabular. Grafik SVG buatan sendiri (`pages/admin/charts.tsx`): batang harian, donut status, bar horizontal; tiap grafik berlabel angka dan persen. Ringkasan: KPI, pendaftar per hari, status pembayaran, per jurusan/jalur, menunggu pembayaran (Hubungi + Tandai Lunas), referrer teratas (fee).
Catatan: kontras bayangan neomorphism rendah, jadi batas elemen interaktif dibantu warna teks plum dan label; fokus keyboard memakai ring bawaan.
