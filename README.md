# Buku Tamu — Website + Google Apps Script + Google Sheets

Website statis sederhana yang menyimpan datanya di **Google Sheets** lewat
**Google Apps Script** (Web App), di-host di **Vercel**, repo di **GitHub**.

## Cara kerja

- Pengunjung mengisi nama + pesan di `index.html`.
- `app.js` mengirim POST ke Web App Apps Script, yang menambahkan satu baris
  ke spreadsheet **"Demo Website — Buku Tamu"**.
- Daftar isi buku tamu dibaca kembali dari spreadsheet yang sama.
- Apps Script tidak mengirim header CORS, jadi baca memakai **JSONP**
  (`?callback=...`) dan tulis memakai `fetch` `mode: 'no-cors'`
  + `Content-Type: text/plain` (tanpa preflight), lalu daftar di-refresh ulang.

## Tautan

- Spreadsheet demo: https://docs.google.com/spreadsheets/d/1sPL_X7z9zOr12tXXTrmdW7kqKuX-fLiCs5jbBF5TSdM/edit
- Backend: Apps Script "Muse Sheets Bridge" (`~/workspace/apps-script-sheets/`,
  fungsi `doGet` / `doPost` / `setupDemoSheet`)
- Web App: https://script.google.com/macros/s/AKfycbwnqErp0d2UaqGeyheDQ1kUv00e0aHJsxSQzR3i-ErFF8484lOVAMRNwrY7QCVgxykfrA/exec

## Deploy

```bash
vercel --prod        # deploy manual dari CLI
```

Repo terhubung ke Vercel (Git integration) sehingga setiap `git push` ke
branch utama otomatis men-deploy ulang.

## Catatan

Web App di-deploy sebagai "Execute as: Me, akses: Anyone" — siapa pun yang
punya URL Web App bisa membaca dan menulis sheet demo ini. Sheet ini memang
dibuat untuk demo.
