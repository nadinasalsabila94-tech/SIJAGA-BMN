SIJAGA BMN – PAKET WEBSITE

ISI FOLDER
- index.html : halaman website
- style.css  : desain tema ungu
- app.js     : fungsi dan interaksi SIJAGA BMN
- data.js    : penyimpanan data lokal browser
- assets/logo-sj.svg : logo SJ

CARA MENJALANKAN
1. Ekstrak ZIP ini ke satu folder. Jangan pisahkan file-file di dalamnya.
2. Buka index.html menggunakan Chrome atau browser lain.
3. Login menggunakan akun demo yang tercantum di halaman login.
4. Untuk GitHub Pages, unggah seluruh isi folder ini ke root repository (index.html, style.css, app.js, data.js, dan folder assets).

CATATAN PENTING
- Versi ini mempertahankan fitur yang ada pada file SIJAGA BMN tema ungu sebelumnya: login dua akun, dashboard, data aset, pemeliharaan, laporan kerusakan, riwayat aktivitas, dan menu QR Code aset.
- Data saat ini disimpan di localStorage browser/perangkat. Data tidak otomatis tersinkron antara dua pengguna/perangkat. Untuk penggunaan multiuser online diperlukan database/backend bersama dan pengaturan akses.
- SIJAGA BMN bukan integrasi otomatis SIMAN. Status/entri SIMAN tetap perlu dikelola sesuai proses manual dan kewenangan kantor.
- Akun demo pada versi ini bukan sistem keamanan produksi. Ganti mekanisme autentikasi sebelum dipakai dengan data BMN resmi.
- Sebelum mengunggah ke repository publik, pastikan sudah mendapat izin dan jangan memasukkan data BMN/dokumen/foto yang bersifat internal atau rahasia.
- Lakukan ekspor/cadangan data secara berkala.


Pembaruan desain: dashboard memakai kalender bulanan untuk melihat tanggal yang memiliki jadwal pemeliharaan. Menu dan fitur QR Code telah dihapus. Klik tanggal pada kalender untuk melihat daftar kegiatan pemeliharaan pada tanggal tersebut.
