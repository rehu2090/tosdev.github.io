/* TOKKO POS - daftar pembeli terbaru (tampil dengan izin pembeli).
   Data dibaca dari Supabase view "pembeli_tampil": nama yang diizinkan
   (asli atau disamarkan), paket, bulan, jenis usaha, dan kota. Kalau view
   itu belum dibuat, dipakai view lama "pembeli_publik". Kalau belum ada
   data / gagal dimuat, bagian #pembeli disembunyikan otomatis. */
(function () {
  var URL_SUPABASE = 'https://hurkjspmrfetyvcoxcgy.supabase.co';
  // Kunci publishable Supabase (kunci PUBLIK, aman ada di halaman web; hanya bisa membaca view yang
  // memang dibuka untuk umum). Bukan JWT, jadi hanya dikirim lewat header apikey.
  var PUBLISHABLE_KEY = 'sb_publishable_kdOnMwkSmTxKhIugyiZVgA_X7vqb6ck';
  var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var PAKET = { basic: 'Basic', pro: 'Pro', ultimate: 'Ultimate' };

  var bagian = document.getElementById('pembeli');
  var wadah = document.getElementById('pembeli-list');
  if (!bagian || !wadah) return;

  function ambil(jalur) {
    return fetch(URL_SUPABASE + '/rest/v1/' + jalur, { headers: { apikey: PUBLISHABLE_KEY } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  function baris(kartu, teks) {
    var p = document.createElement('p');
    p.style.margin = '0';
    p.style.fontSize = '0.9rem';
    p.textContent = teks;
    kartu.appendChild(p);
  }

  ambil('pembeli_tampil?select=nama,paket,bulan,usaha,kota')
    .catch(function () {
      return ambil('pembeli_publik?select=nama:nama_samaran,paket:tier,bulan');
    })
    .then(function (data) {
      if (!Array.isArray(data) || data.length === 0) return;
      data.forEach(function (p) {
        var kartu = document.createElement('div');
        kartu.className = 'card';
        kartu.style.padding = '16px 18px';
        var nama = document.createElement('h3');
        nama.style.margin = '0 0 4px';
        nama.style.fontSize = '1.05rem';
        nama.textContent = p.nama || '';
        kartu.appendChild(nama);
        var usaha = [p.usaha, p.kota].filter(Boolean).join(', ');
        if (usaha) baris(kartu, usaha);
        var tgl = p.bulan ? new Date(p.bulan + 'T00:00:00') : null;
        baris(kartu, 'Paket ' + (PAKET[p.paket] || p.paket || '-') +
          (tgl ? ' \u00b7 ' + BULAN[tgl.getMonth()] + ' ' + tgl.getFullYear() : ''));
        wadah.appendChild(kartu);
      });
      bagian.hidden = false;
    })
    .catch(function () { /* tetap tersembunyi */ });
})();
