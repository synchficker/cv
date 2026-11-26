# Resume Online + CMS (GitHub Pages)

Template resume statis (HTML + JS + CSS) berbahasa Indonesia dengan panel admin untuk
mengelola konten tanpa mengubah kode. Konten disimpan di `data/content.json` dan
disimpan langsung ke repositori GitHub Anda memakai Personal Access Token (PAT).

## Cara pasang
1. Buat repositori GitHub baru (mis. `resume`), lalu unggah **seluruh isi folder ini** ke branch `main`.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Situs aktif di `https://USERNAME.github.io/resume/`, admin di `.../admin.html`.

## Membuat token (PAT)
GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate:
- Repository access: *Only select repositories* → pilih repositori resume ini
- Repository permissions → **Contents: Read and write**

## Memakai admin
Buka `admin.html`, tempel token, isi `pemilik/repositori`, lalu **Masuk**. Tab yang tersedia:

| Tab | Fungsi |
|---|---|
| Profil | Data diri, foto, kontak, QR, tautan media sosial |
| Cerita, Pengalaman, Pendidikan, Keahlian | Tambah, ubah, hapus, urutkan, dan gandakan (tombol **Salin**) |
| Proyek | Detail proyek lengkap dengan paragraf, kutipan, dan gambar |
| Media | Unggah banyak gambar, **hapus gambar** (satuan atau massal), filter "tidak dipakai", salin path |
| Riwayat | Daftar versi sebelumnya (commit) dan tombol **Pulihkan** |
| Pengaturan | Judul/SEO situs, footer, **unduh/impor cadangan JSON** |

Klik **Simpan ke GitHub** (atau `Ctrl+S`); status build GitHub Pages tampil di bilah atas.
Situs publik berubah sekitar 1–2 menit kemudian.

Catatan: tab **Media** langsung membuat commit ke GitHub (unggah/hapus tidak menunggu tombol Simpan).
Jika gambar yang dihapus masih dipakai, Anda diberi peringatan dan referensinya dikosongkan di editor;
klik Simpan agar situs tidak menampilkan gambar rusak.

## Keamanan (penting)
- Keamanan sebenarnya ada di GitHub: tanpa token yang punya izin tulis, tidak ada yang bisa mengubah konten.
  Halaman `admin.html` sendiri publik, tetapi tidak berguna tanpa token.
- Pakai fine-grained token yang dibatasi ke **satu repositori** dan berumur pendek.
- Token disimpan di `sessionStorage` (hilang saat tab ditutup). Opsi "Ingat token" memakai
  `localStorage`, yang dibagi dengan semua situs di `USERNAME.github.io`; jangan pakai di komputer umum.
- Halaman admin dan publik memakai Content-Security-Policy; admin hanya boleh terhubung ke `api.github.com`.

## Uji lokal
Buka lewat server lokal (bukan `file://`): `python3 -m http.server`, lalu `http://localhost:8000`.

## Struktur
`index.html` (publik) · `admin.html` (CMS) · `data/content.json` (konten) · `js/render.js` (render konten) ·
`js/admin.js` (login, CRUD, simpan) · `css/tambahan.css`, `css/admin.css`.

Template asli: [lduo/resume](https://github.com/lduo/resume). Jika tetap memakai gambar kartun bawaan,
pertahankan kredit desainernya (Jameskelly).
