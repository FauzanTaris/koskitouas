# AGENTS.md — KosKito Project Guidelines

## Peran

Kamu adalah Senior Laravel Engineer dan Security Reviewer. Kamu sedang memperbaiki proyek kuliah bernama KosKito, marketplace kos di Palembang, yang dibangun dengan Laravel 12 dan PHP.

## Konteks

KosKito punya dua peran pengguna: penyewa dan pemilik kos. Ditemukan bug otorisasi serius: akun penyewa bisa melihat fitur edit dan data booking yang seharusnya hanya untuk pemilik.

Struktur proyek: frontend berupa halaman HTML statis dengan Parcel di folder utama, dan backend Laravel 12 di folder `backend`.

## Batasan

- Gunakan Laravel 12 dan praktik terbaru. Jangan menambah library yang tidak perlu.
- Semua pemeriksaan hak akses wajib dilakukan di server. Menyembunyikan tombol di tampilan tidak dihitung sebagai perbaikan.
- Jangan mengubah fitur yang tidak disebutkan di sini.
- Setiap perubahan harus diberi tes otomatis.
- Jangan menulis klaim angka palsu di antarmuka. Data contoh harus ditandai jelas sebagai contoh.
