// Buku Tamu — frontend statis, backend Google Apps Script (Web App).
// Apps Script tidak mengirim header CORS, jadi:
//   - Baca (GET) memakai JSONP: <script src="...?callback=fn">.
//   - Tulis (POST) memakai fetch mode no-cors + text/plain (tanpa preflight);
//     responsnya tidak bisa dibaca, jadi daftar di-refresh ulang setelahnya.
// Ketahanan: kalau pemuatan daftar gagal (jaringan / Google sempat menolak),
// dicoba ulang otomatis sampai 3 kali, lalu tampil tombol "Coba lagi".
// Timeout 10 detik juga dihitung gagal — karena kalau Google mengembalikan
// halaman interstitial (bukan JS), callback tidak akan pernah dipanggil.
const WEBAPP_URL = "https://script.google.com/macros/s/AKfycbwnqErp0d2UaqGeyheDQ1kUv00e0aHJsxSQzR3i-ErFF8484lOVAMRNwrY7QCVgxykfrA/exec"; // diganti URL Web App /exec saat deploy
const SHEET_URL = "https://docs.google.com/spreadsheets/d/1sPL_X7z9zOr12tXXTrmdW7kqKuX-fLiCs5jbBF5TSdM/edit";   // diganti URL spreadsheet demo

const daftarEl = document.getElementById('daftar');
const statusEl = document.getElementById('status');
const form = document.getElementById('form');
const kirimBtn = document.getElementById('kirim');
document.getElementById('sheetLink').href = SHEET_URL;

let cbN = 0;
function tampilkanDaftar(data) {
  if (!data || !data.ok) {
    return false;
  }
  const rows = (data.rows || []).slice().reverse();
  if (!rows.length) {
    daftarEl.innerHTML = '<p class="empty">Belum ada isi. Jadilah yang pertama!</p>';
    return true;
  }
  daftarEl.innerHTML = rows.map(function () {
    return '<div class="entry"><b></b><time></time><p></p></div>';
  }).join('');
  // Isi lewat textContent agar aman dari injeksi HTML.
  const nodes = daftarEl.querySelectorAll('.entry');
  rows.forEach(function (r, i) {
    nodes[i].querySelector('b').textContent = r.nama;
    nodes[i].querySelector('time').textContent = r.waktu ? new Date(r.waktu).toLocaleString('id-ID') : '';
    nodes[i].querySelector('p').textContent = r.pesan;
  });
  return true;
}

function muatDaftar(percobaan) {
  percobaan = percobaan || 1;
  daftarEl.innerHTML = '<p class="empty">' + (percobaan > 1 ? 'Menghubungkan ulang… (percobaan ' + percobaan + '/3)' : 'Memuat…') + '</p>';
  const cb = 'bukuTamuCb' + (++cbN);
  let selesai = false;
  const script = document.createElement('script');
  const timer = setTimeout(function () {
    if (!selesai) gagal('timeout');
  }, 10000);
  function selesaiDulu() {
    if (selesai) return true;
    selesai = true;
    clearTimeout(timer);
    return false;
  }
  function gagal(alasan) {
    if (selesaiDulu()) return;
    if (script.parentNode) script.parentNode.removeChild(script);
    delete window[cb];
    if (percobaan < 3) {
      setTimeout(function () { muatDaftar(percobaan + 1); }, 1500);
    } else {
      daftarEl.innerHTML = '<p class="empty">Tidak bisa terhubung ke Apps Script (' + alasan + '). ' +
        'Coba periksa koneksi internet, lalu <button type="button" id="cobaLagi" style="width:auto;padding:6px 14px;margin:0 0 0 4px;">Coba lagi</button></p>';
      document.getElementById('cobaLagi').addEventListener('click', function () { muatDaftar(1); });
    }
  }
  window[cb] = function (data) {
    if (selesaiDulu()) return;
    if (script.parentNode) script.parentNode.removeChild(script);
    delete window[cb];
    if (!tampilkanDaftar(data)) gagal('data tidak valid');
  };
  script.src = WEBAPP_URL + '?action=list&callback=' + cb + '&_=' + Date.now();
  script.onerror = function () { gagal('gagal memuat'); };
  document.body.appendChild(script);
}

form.addEventListener('submit', function (ev) {
  ev.preventDefault();
  const nama = document.getElementById('nama').value.trim();
  const pesan = document.getElementById('pesan').value.trim();
  if (!nama || !pesan) return;
  kirimBtn.disabled = true;
  statusEl.textContent = 'Mengirim…';
  fetch(WEBAPP_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ nama: nama, pesan: pesan }),
  }).catch(function () {
    // no-cors: error jaringan saja yang sampai ke sini; respons tidak terbaca.
  }).finally(function () {
    setTimeout(function () {
      form.reset();
      kirimBtn.disabled = false;
      statusEl.textContent = 'Terkirim — cek daftar di bawah (data masuk ke Google Sheets).';
      muatDaftar(1);
    }, 1500);
  });
});

muatDaftar(1);
