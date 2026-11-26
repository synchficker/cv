/* Admin CMS resume untuk GitHub Pages.
   Login memakai Personal Access Token (PAT) GitHub; konten disimpan sebagai
   data/content.json di repositori melalui GitHub Contents API. */
(function () {
    'use strict';
    var API = 'https://api.github.com';
    var ICONS = ['e000','e001','e002','e003','e004','e005','e006','e007','e008','e009','e00a','e00b','e00c','e00d','e00e','e00f','e010','e011','e012','e013','e014','e015','e016','e017','e018','e019','e01a','e01b','e01c','e01d','e01e','e01f','e020','e021','e022','e023','e024','e025','e026','e027','e028','e029','e02a','e02b','e02c','e02d','e02e','e02f','e030','e031','e032','e033','e034','e035','e036','e037','e038','e039','e03a','e03b','e03c','e03d','e03e','e03f','e040','e041','e042','e043','e044','e045','e046','e047','e048','e049','e04a','e04b','e04c','e04d','e04e','e04f','e050','e051','e052','e053','e054','e055','e056','e057','e058','e059','e05a','e05b','e05c','e05d','e05e','e05f','e060','e061','e062','e063','e064','e065','e066','e067','e068','e069','e06a','e06b','e06c','e06d','e06e','e06f','e070','e071','e072','e073','e074','e075','e076','e077','e078','e079','e07a','e07b','e07c','e07d','e07e','e07f','e080','e081','e082','e083','e084','e085','e086','e087','e088','e089','e08a','e08b','e08c','e08d','e08e','e08f','e090','e091','e092','e093','e094','e095','e096','e097','e098','e099','e09a','e09b','e09c','e09d','e09e','e09f','e0a0','e0a1','e0a2','e0a3','e0a4','e0a5','e0a6','e0a7','e0a8','e0a9','e0aa','e0ab','e0ac','e0ad','e0ae','e0af','e0b0','e0b1','e0b2','e0b3','e0b4','e0b5','e0b6','e0b7','e0b8','e0b9','e0ba','e0bb','e0bc','e0bd','e0be','e0bf','e0c0','e0c1','e0c2','e0c3','e0c4','e0c5','e0c6','e0c7','e0c8','e0c9','e0ca','e0cb','e0cc','e0cd','e0ce','e0cf','e0d0','e0d1','e0d2','e0d3','e0d4','e0d5','e0d6','e0d7','e0d8','e0d9','e0da','e0db','e0dc','e0dd','e0de','e0df','e0e0','e0e1','e0e2','e0e3','e0e4','e0e5','e0e6','e0e7','e0e8','e0e9','e0ea','e0eb','e0ec','e0ed','e0ee','e0ef','e0f0','e0f1','e0f2','e0f3','e0f4','e0f5','e0f6','e0f7','e0f8','e0f9','e0fa','e0fb','e0fc','e0fd','e0fe','e0ff'];
    var S = { token: '', owner: '', repo: '', branch: '', sha: '', data: null, dirty: false, user: null, bagian: 'profil' };
    var BAGIAN = [['profil', 'Profil'], ['cerita', 'Cerita'], ['proyek', 'Proyek'], ['pengalaman', 'Pengalaman'], ['pendidikan', 'Pendidikan'], ['keahlian', 'Keahlian'], ['media', 'Media'], ['riwayat', 'Riwayat'], ['pengaturan', 'Pengaturan']];
    function jumlah(k) { var a = S.data && S.data[k]; return Array.isArray(a) ? ' (' + a.length + ')' : ''; }
    var app = document.getElementById('app');

    /* ---------- utilitas ---------- */
    function h(tag, props, kids) {
        var n = document.createElement(tag);
        Object.keys(props || {}).forEach(function (k) {
            var v = props[k];
            if (v === null || v === undefined || v === false) return;
            if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
            else if (k === 'teks') n.textContent = v;
            else if (k === 'class') n.className = v;
            else n.setAttribute(k, v);
        });
        [].concat(kids || []).forEach(function (c) {
            if (c === null || c === undefined || c === false) return;
            n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
        });
        return n;
    }
    function toast(pesan, galat) {
        var t = document.getElementById('toast');
        t.textContent = pesan;
        t.className = 'tampil' + (galat ? ' galat' : '');
        clearTimeout(toast.w);
        toast.w = setTimeout(function () { t.className = ''; }, galat ? 6000 : 3500);
    }
    function enc(str) {
        var bytes = new TextEncoder().encode(str), s = '';
        for (var i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
        return btoa(s);
    }
    function dec(b64) {
        var s = atob(b64.replace(/\s/g, '')), b = new Uint8Array(s.length);
        for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
        return new TextDecoder().decode(b);
    }
    function ubah() {
        if (!S.dirty) { S.dirty = true; perbaruiStatus(); }
    }
    function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
    function glyph(hex) { var k = parseInt(hex, 16); return k ? String.fromCharCode(k) : ''; }

    function api(path, opt) {
        opt = opt || {};
        return fetch(API + path, {
            method: opt.method || 'GET',
            headers: {
                'Accept': opt.raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json',
                'Authorization': 'Bearer ' + S.token,
                'X-GitHub-Api-Version': '2022-11-28',
                'Content-Type': 'application/json'
            },
            body: opt.body ? JSON.stringify(opt.body) : undefined,
            cache: 'no-store'
        }).then(function (r) {
            return r.text().then(function (t) {
                var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* abaikan */ }
                if (!r.ok) {
                    var e = new Error((j && j.message) || ('HTTP ' + r.status));
                    e.status = r.status; throw e;
                }
                return opt.raw ? t : j;
            });
        });
    }
    function pesanGalat(e) {
        if (e.status === 401) return 'Token tidak valid atau sudah kedaluwarsa.';
        if (e.status === 403) return 'Akses ditolak atau batas permintaan GitHub tercapai: ' + e.message;
        if (e.status === 404) return 'Tidak ditemukan. Periksa nama repositori dan pastikan token punya akses ke repositori ini.';
        if (e instanceof TypeError) return 'Tidak dapat terhubung ke GitHub. Periksa koneksi internet Anda.';
        return e.message;
    }
    function repoPath() { return '/repos/' + S.owner + '/' + S.repo; }

    /* ---------- sesi ---------- */
    function deteksiRepo() {
        var host = location.hostname;
        if (!/\.github\.io$/.test(host)) return {};
        var owner = host.split('.')[0], seg = location.pathname.split('/').filter(Boolean);
        return { owner: owner, repo: seg.length > 1 ? seg[0] : owner + '.github.io' };
    }
    function simpanSesi(ingat) {
        sessionStorage.removeItem('cms-token'); localStorage.removeItem('cms-token');
        (ingat ? localStorage : sessionStorage).setItem('cms-token', S.token);
        localStorage.setItem('cms-repo', JSON.stringify({ owner: S.owner, repo: S.repo, branch: S.branch }));
    }
    function keluar() {
        if (S.dirty && !confirm('Ada perubahan yang belum disimpan. Tetap keluar?')) return;
        S.dirty = false; S.token = ''; S.data = null;
        sessionStorage.removeItem('cms-token'); localStorage.removeItem('cms-token');
        tampilLogin();
    }
    function normalisasi(d) {
        d = d && typeof d === 'object' ? d : {};
        d.pengaturan = d.pengaturan || {}; d.profil = d.profil || {};
        ['cerita', 'pengalaman', 'pendidikan', 'keahlian', 'proyek'].forEach(function (k) { d[k] = Array.isArray(d[k]) ? d[k] : []; });
        d.profil.sosial = Array.isArray(d.profil.sosial) ? d.profil.sosial : [];
        return d;
    }
    function ambilKonten(ref) {
        var url = repoPath() + '/contents/data/content.json?ref=' + encodeURIComponent(ref);
        return api(url).then(function (f) {
            if (f.content) return { sha: f.sha, data: normalisasi(JSON.parse(dec(f.content))) };
            return api(url, { raw: true }).then(function (t) { return { sha: f.sha, data: normalisasi(JSON.parse(t)) }; });
        });
    }
    function muatKonten() {
        return ambilKonten(S.branch).then(function (r) { S.sha = r.sha; S.data = r.data; }, function (e) {
            if (e.status !== 404) throw e;
            S.sha = ''; S.data = normalisasi({});
        });
    }
    function verifikasi(token, owner, repo, branch) {
        S.token = token; S.owner = owner; S.repo = repo;
        return api('/user').then(function (u) {
            S.user = u;
            return api('/repos/' + owner + '/' + repo);
        }).then(function (r) {
            if (r.permissions && !r.permissions.push) throw Object.assign(new Error('Token ini tidak punya izin menulis (push) ke repositori tersebut.'), { status: 0 });
            S.branch = branch || r.default_branch;
            return muatKonten();
        });
    }

    /* ---------- layar login ---------- */
    function tampilLogin(pesan) {
        var tersimpan = {}; try { tersimpan = JSON.parse(localStorage.getItem('cms-repo') || '{}'); } catch (e) { /* abaikan */ }
        var det = deteksiRepo();
        var iToken = h('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_... atau ghp_...', required: 'required' });
        var iRepo = h('input', { type: 'text', placeholder: 'pemilik/nama-repositori' });
        iRepo.value = (tersimpan.owner || det.owner) ? ((tersimpan.owner || det.owner) + '/' + (tersimpan.repo || det.repo)) : '';
        var iBranch = h('input', { type: 'text', placeholder: 'otomatis (branch bawaan)' });
        iBranch.value = tersimpan.branch || '';
        var iIngat = h('input', { type: 'checkbox' });
        var info = h('div', { class: 'galat', style: pesan ? '' : 'display:none', teks: pesan || '' });
        var tombol = h('button', { class: 'btn utama', type: 'submit', style: 'width:100%', teks: 'Masuk' });
        var form = h('form', { onsubmit: function (ev) {
            ev.preventDefault();
            var m = iRepo.value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').split('/');
            if (m.length < 2 || !m[0] || !m[1]) { info.style.display = ''; info.textContent = 'Isi repositori dengan format pemilik/nama-repositori.'; return; }
            tombol.disabled = true; tombol.textContent = 'Memeriksa token...'; info.style.display = 'none';
            verifikasi(iToken.value.trim(), m[0], m[1], iBranch.value.trim()).then(function () {
                simpanSesi(iIngat.checked);
                tampilDasbor();
            }, function (e) {
                S.token = '';
                info.style.display = ''; info.textContent = pesanGalat(e);
                tombol.disabled = false; tombol.textContent = 'Masuk';
            });
        } }, [
            h('label', { class: 'f' }, [h('span', { teks: 'Personal Access Token (PAT) GitHub' }), iToken]),
            h('label', { class: 'f' }, [h('span', { teks: 'Repositori' }), iRepo]),
            h('label', { class: 'f' }, [h('span', { teks: 'Branch (opsional)' }), iBranch]),
            h('label', { class: 'cek' }, [iIngat, 'Ingat token di perangkat ini (jangan dicentang di komputer umum)']),
            info, tombol
        ]);
        app.textContent = '';
        app.appendChild(h('div', { class: 'login' }, [
            h('h1', { teks: 'Masuk Admin Resume' }),
            h('p', { class: 'ket', teks: 'Masuk dengan token GitHub Anda. Token hanya disimpan di browser ini dan hanya dikirim ke api.github.com.' }),
            form,
            h('details', { class: 'bantuan' }, [
                h('summary', { teks: 'Cara membuat token (PAT)' }),
                h('ol', {}, [
                    h('li', { teks: 'GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token.' }),
                    h('li', { teks: 'Repository access: Only select repositories, lalu pilih repositori resume ini.' }),
                    h('li', { teks: 'Repository permissions → Contents: Read and write.' }),
                    h('li', { teks: 'Generate token, salin, lalu tempel di atas. (Token classic: centang scope public_repo, atau repo bila repositori privat.)' })
                ])
            ])
        ]));
    }

    /* ---------- kerangka dasbor ---------- */
    var elStatus, elBuild, btnSimpan, elIsi, elTab;
    function perbaruiStatus() {
        if (!elStatus) return;
        elStatus.textContent = S.dirty ? 'Belum disimpan' : 'Tersimpan';
        elStatus.className = 'status' + (S.dirty ? ' kotor' : '');
    }
    function tampilDasbor() {
        elStatus = h('span', { class: 'status' }); elBuild = h('span', { class: 'status' });
        btnSimpan = h('button', { class: 'btn utama', teks: 'Simpan ke GitHub', onclick: simpan });
        elTab = h('nav', { class: 'tab' });
        elIsi = h('main', { class: 'isi' });
        app.textContent = '';
        app.appendChild(h('div', { class: 'bar' }, [
            h('span', { class: 'judul', teks: 'Admin Resume — ' + S.owner + '/' + S.repo }),
            h('span', { class: 'pengguna' }, [S.user && S.user.avatar_url ? h('img', { src: S.user.avatar_url, alt: '' }) : null, S.user ? S.user.login : '']),
            elStatus, elBuild,
            h('a', { class: 'btn', href: 'index.html', target: '_blank', rel: 'noopener', teks: 'Lihat situs' }),
            btnSimpan,
            h('button', { class: 'btn', teks: 'Keluar', onclick: keluar })
        ]));
        app.appendChild(elTab); app.appendChild(elIsi);
        perbaruiStatus();
        tampilBagian(S.bagian);
    }
    function tampilBagian(nama) {
        S.bagian = nama;
        elTab.textContent = '';
        BAGIAN.forEach(function (b) {
            elTab.appendChild(h('button', { class: b[0] === nama ? 'aktif' : '', teks: b[1] + (['cerita', 'proyek', 'pengalaman', 'pendidikan', 'keahlian'].indexOf(b[0]) >= 0 ? jumlah(b[0]) : ''), onclick: function () { tampilBagian(b[0]); } }));
        });
        elIsi.textContent = '';
        elIsi.appendChild(RENDER[nama]());
    }
    function ulang() { var y = window.scrollY; tampilBagian(S.bagian); window.scrollTo(0, y); }

    /* ---------- simpan (UPDATE konten) ---------- */
    function simpan() {
        var d = S.data;
        if (!d.profil || !String(d.profil.nama || '').trim()) { toast('Nama pada tab Profil tidak boleh kosong.', true); return; }
        var masalah = validasi();
        if (masalah.length) { toast('Perbaiki dulu: ' + masalah.slice(0, 3).join('; ') + (masalah.length > 3 ? ' (+' + (masalah.length - 3) + ' lagi)' : ''), true); return; }
        btnSimpan.disabled = true; btnSimpan.textContent = 'Menyimpan...';
        var isi = enc(JSON.stringify(d, null, 2) + '\n');
        function kirim() {
            return api(repoPath() + '/contents/data/content.json', { method: 'PUT', body: {
                message: 'CMS: perbarui konten resume', content: isi, branch: S.branch, sha: S.sha || undefined
            } });
        }
        kirim().catch(function (e) {
            if (e.status !== 409 && e.status !== 422) throw e;
            if (!confirm('Isi di GitHub sudah berubah sejak Anda memuatnya (mungkin dari perangkat lain). Timpa dengan versi Anda?')) throw Object.assign(new Error('Penyimpanan dibatalkan.'), { batal: true });
            return api(repoPath() + '/contents/data/content.json?ref=' + encodeURIComponent(S.branch)).then(function (f) { S.sha = f.sha; return kirim(); });
        }).then(function (r) {
            S.sha = r.content.sha; S.lastCommit = r.commit && r.commit.sha; S.dirty = false; perbaruiStatus(); pantauBuild();
            toast('Tersimpan. Situs diperbarui setelah GitHub Pages selesai build (sekitar 1-2 menit).');
        }).catch(function (e) {
            toast(e.batal ? e.message : 'Gagal menyimpan: ' + pesanGalat(e), true);
        }).then(function () { btnSimpan.disabled = false; btnSimpan.textContent = 'Simpan ke GitHub'; });
    }
    function validasi() {
        var m = [], d = S.data;
        function urlOk(u) { return !u || /^https?:\/\//i.test(u); }
        (d.profil.sosial || []).forEach(function (x) {
            if (!x.label || !x.url) m.push('Tautan sosial: label dan URL harus diisi');
            else if (!urlOk(x.url)) m.push('Tautan sosial "' + x.label + '" harus diawali http(s)://');
        });
        (d.proyek || []).forEach(function (p) {
            if (!urlOk(p.tautan)) m.push('Proyek "' + p.judul + '": tautan harus diawali http(s)://');
            (p.blok || []).forEach(function (b) { if (b.tipe === 'gambar' && !b.src) m.push('Proyek "' + p.judul + '": ada blok gambar yang belum dipilih gambarnya'); });
        });
        if (d.profil.email && !/^\S+@\S+\.\S+$/.test(d.profil.email)) m.push('Format email tidak valid');
        return m.filter(function (x, i) { return m.indexOf(x) === i; });
    }
    function pantauBuild() {
        var id = pantauBuild.id = (pantauBuild.id || 0) + 1, n = 0;
        elBuild.textContent = 'Menunggu build Pages...';
        function cek() {
            if (pantauBuild.id !== id || !document.body.contains(elBuild)) return;
            api(repoPath() + '/pages/builds/latest').then(function (b) {
                var baru = !b.commit || !S.lastCommit || b.commit === S.lastCommit;
                if (baru && b.status === 'built') { elBuild.textContent = 'Situs sudah diperbarui ✓'; return; }
                if (baru && b.status === 'errored') { elBuild.textContent = 'Build Pages gagal'; return; }
                if (++n > 30) { elBuild.textContent = ''; return; }
                elBuild.textContent = 'Situs sedang di-build...';
                setTimeout(cek, 5000);
            }, function () { elBuild.textContent = ''; });
        }
        setTimeout(cek, 4000);
    }
    window.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 's' && S.data && btnSimpan && document.body.contains(btnSimpan)) {
            e.preventDefault(); if (!btnSimpan.disabled) simpan();
        }
    });
    window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

    /* ---------- komponen form ---------- */
    function field(label, obj, key, o) {
        o = o || {};
        var inp = o.area ? h('textarea', { rows: o.rows || 3 }) : h('input', { type: o.type || 'text' });
        inp.value = obj[key] === undefined ? '' : obj[key];
        if (o.ph) inp.placeholder = o.ph;
        inp.addEventListener('input', function () { obj[key] = inp.value; ubah(); });
        return h('label', { class: 'f' + (o.sempit ? ' sempit' : '') }, [h('span', { teks: label }), inp]);
    }
    function modal(judul, badan) {
        var latar = h('div', { class: 'latar', onclick: function (e) { if (e.target === latar) tutup(); } });
        function tutup() { latar.remove(); }
        latar.appendChild(h('div', { class: 'modal' }, [
            h('header', {}, [judul, h('button', { class: 'btn kecil', teks: 'Tutup', onclick: tutup })]),
            h('div', { class: 'badan' }, [badan])
        ]));
        document.body.appendChild(latar);
        return tutup;
    }
    function pilihIkon(obj, key, tombol) {
        var tutup, grid = h('div', { class: 'grid ikon' });
        ICONS.forEach(function (c) {
            grid.appendChild(h('button', { type: 'button', title: c, 'data-icon': glyph(c), onclick: function () {
                obj[key] = c; tombol.setAttribute('data-icon', glyph(c)); ubah(); tutup();
            } }));
        });
        tutup = modal('Pilih ikon', grid);
    }
    function iconField(label, obj, key) {
        var b = h('button', { type: 'button', class: 'btn ikonbtn', 'data-icon': glyph(obj[key]) });
        b.addEventListener('click', function () { pilihIkon(obj, key, b); });
        return h('label', { class: 'f sempit' }, [h('span', { teks: label }), b]);
    }

    /* ---------- gambar: pilih & unggah ---------- */
    function ekstGambar(n) { return /\.(png|jpe?g|gif|webp|svg)$/i.test(n); }
    function daftarGambar() {
        function ambil(dir) {
            return api(repoPath() + '/contents/' + dir + '?ref=' + encodeURIComponent(S.branch)).then(function (l) {
                return l.filter(function (f) { return f.type === 'file' && ekstGambar(f.name); });
            }, function (e) { if (e.status === 404) return []; throw e; });
        }
        return Promise.all([ambil('images/unggahan'), ambil('images')]).then(function (x) { return x[0].concat(x[1]); });
    }
    function bacaBase64(blob) {
        return new Promise(function (ok, gagal) {
            var r = new FileReader();
            r.onload = function () { ok(String(r.result).split(',')[1]); };
            r.onerror = gagal; r.readAsDataURL(blob);
        });
    }
    function perkecil(file) {
        if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 700 * 1024) return Promise.resolve(file);
        return createImageBitmap(file).then(function (bmp) {
            var skala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
            var c = document.createElement('canvas');
            c.width = Math.round(bmp.width * skala); c.height = Math.round(bmp.height * skala);
            c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
            var tipe = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            return new Promise(function (ok) { c.toBlob(function (b) { ok(b && b.size < file.size ? b : file); }, tipe, 0.85); });
        }, function () { return file; });
    }
    function unggah(file) {
        if (file.size > 20 * 1024 * 1024) return Promise.reject(new Error('Ukuran file maksimal 20 MB.'));
        return perkecil(file).then(function (blob) {
            var ext = (file.name.match(/\.([a-z0-9]+)$/i) || [0, 'jpg'])[1].toLowerCase();
            if (blob !== file && blob.type === 'image/jpeg') ext = 'jpg';
            var dasar = file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'gambar';
            var path = 'images/unggahan/' + dasar + '-' + Date.now().toString(36) + '.' + ext;
            return bacaBase64(blob).then(function (b64) {
                return api(repoPath() + '/contents/' + path, { method: 'PUT', body: { message: 'CMS: unggah ' + path, content: b64, branch: S.branch } });
            }).then(function () { return path; });
        });
    }
    function pilihGambar(aksi) {
        var tutup, grid = h('div', { class: 'grid' }, [h('p', { teks: 'Memuat gambar...' })]);
        var berkas = h('input', { type: 'file', accept: 'image/*', style: 'display:none', onchange: function () {
            var f = berkas.files[0]; if (!f) return;
            tombol.disabled = true; tombol.textContent = 'Mengunggah...';
            unggah(f).then(function (p) { toast('Gambar diunggah.'); tutup(); aksi(p); }, function (e) {
                toast('Gagal mengunggah: ' + pesanGalat(e), true);
                tombol.disabled = false; tombol.textContent = 'Unggah gambar baru';
            });
        } });
        var tombol = h('button', { class: 'btn utama', teks: 'Unggah gambar baru', onclick: function () { berkas.click(); } });
        tutup = modal('Pilih atau unggah gambar', h('div', {}, [h('p', {}, [tombol, berkas]), grid]));
        daftarGambar().then(function (l) {
            grid.textContent = '';
            if (!l.length) grid.appendChild(h('p', { teks: 'Belum ada gambar.' }));
            l.forEach(function (f) {
                grid.appendChild(h('button', { type: 'button', onclick: function () { tutup(); aksi(f.path); } }, [
                    h('img', { src: f.download_url, alt: '', loading: 'lazy' }), f.name
                ]));
            });
        }, function (e) { grid.textContent = 'Gagal memuat daftar gambar: ' + pesanGalat(e); });
    }
    function imgField(label, obj, key) {
        var prev = h('img', { alt: '' }), inp = h('input', { type: 'text', placeholder: 'images/contoh.jpg atau https://...' });
        function segar() { if (obj[key]) prev.src = obj[key]; else prev.removeAttribute('src'); }
        inp.value = obj[key] || ''; segar();
        inp.addEventListener('input', function () { obj[key] = inp.value.trim(); segar(); ubah(); });
        return h('div', { class: 'gbr' }, [prev,
            h('label', { class: 'f' }, [h('span', { teks: label }), inp]),
            h('button', { type: 'button', class: 'btn', teks: 'Pilih / unggah', onclick: function () {
                pilihGambar(function (p) { obj[key] = p; inp.value = p; segar(); ubah(); });
            } })
        ]);
    }

    /* ---------- daftar CRUD generik ---------- */
    function pindah(arr, i, arah) {
        var j = i + arah; if (j < 0 || j >= arr.length) return;
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t; ubah(); ulang();
    }
    function daftar(arr, o) {
        var wadah = h('div');
        if (!arr.length) wadah.appendChild(h('div', { class: 'kosong', teks: o.kosong || 'Belum ada data.' }));
        arr.forEach(function (it, i) {
            var kontrol = [
                h('button', { class: 'btn kecil', type: 'button', teks: '↑', title: 'Naik', onclick: function (e) { e.preventDefault(); pindah(arr, i, -1); } }),
                h('button', { class: 'btn kecil', type: 'button', teks: '↓', title: 'Turun', onclick: function (e) { e.preventDefault(); pindah(arr, i, 1); } }),
                o.salin === false ? null : h('button', { class: 'btn kecil', type: 'button', teks: 'Salin', title: 'Gandakan', onclick: function (e) {
                    e.preventDefault();
                    var c = JSON.parse(JSON.stringify(it)); if (c.id) c.id = uid('d');
                    arr.splice(i + 1, 0, c); ubah(); ulang();
                } }),
                h('button', { class: 'btn kecil bahaya', type: 'button', teks: 'Hapus', onclick: function (e) {
                    e.preventDefault();
                    if (!confirm('Hapus "' + o.judul(it, i) + '"?')) return;
                    arr.splice(i, 1); if (o.saatHapus) o.saatHapus(it); ubah(); ulang();
                } })
            ];
            var kepala = [h('span', { class: 'nama', teks: (i + 1) + '. ' + o.judul(it, i) })].concat(kontrol.filter(Boolean));
            var badan = h('div', { class: 'badan' }, [o.badan(it, i)]);
            if (o.terbuka) wadah.appendChild(h('div', { class: 'kartu' + (o.dalam ? ' dalam' : '') }, [h('div', { class: 'kepala' }, kepala), badan]));
            else wadah.appendChild(h('details', { class: 'kartu' + (o.dalam ? ' dalam' : '') }, [h('summary', {}, kepala), badan]));
        });
        (o.tombolTambah || [[o.tambah, o.baru]]).forEach(function (t) {
            wadah.appendChild(h('button', { class: 'btn', type: 'button', teks: '+ ' + t[0], style: 'margin-right:8px', onclick: function () {
                arr.push(t[1]()); ubah(); ulang();
            } }));
        });
        return wadah;
    }
    function bagianEl(judul, kids) { return h('section', {}, [h('h2', { teks: judul })].concat(kids)); }

    /* ---------- bagian-bagian ---------- */
    var RENDER = {
        profil: function () {
            var p = S.data.profil = S.data.profil || {};
            p.sosial = p.sosial || [];
            return bagianEl('Profil', [
                h('div', { class: 'baris' }, [field('Nama', p, 'nama'), field('Sapaan', p, 'sapaan', { ph: 'Halo, nama saya' })]),
                field('Headline (keahlian / bidang pekerjaan)', p, 'headline'),
                h('div', { class: 'baris' }, [field('Lokasi', p, 'lokasi'), field('Label avatar', p, 'labelAvatar', { sempit: true, ph: 'Pria' })]),
                h('div', { class: 'baris' }, [field('Email', p, 'email', { type: 'email' }), field('Telepon', p, 'telepon')]),
                field('Kontak lain (mis. Instagram / WhatsApp)', p, 'kontakLain'),
                imgField('Foto profil', p, 'avatar'),
                imgField('Gambar pada jendela profil (kartun/foto)', p, 'kartun'),
                field('Teks kredit gambar', p, 'kreditKartun', { ph: 'Kosongkan jika tidak perlu' }),
                imgField('QR code kontak (opsional)', p, 'qrKontak'),
                h('h2', { teks: 'Tautan media sosial', style: 'font-size:14px;margin-top:6px' }),
                daftar(p.sosial, {
                    terbuka: true, dalam: true, tambah: 'Tambah tautan', kosong: 'Belum ada tautan.',
                    baru: function () { return { label: '', url: '' }; },
                    judul: function (x) { return x.label || '(tanpa label)'; },
                    badan: function (x) { return h('div', { class: 'baris' }, [field('Label', x, 'label', { ph: 'GitHub' }), field('URL', x, 'url', { type: 'url', ph: 'https://github.com/username' })]); }
                })
            ]);
        },
        cerita: function () {
            var d = S.data; d.cerita = d.cerita || [];
            return bagianEl('Cerita', [daftar(d.cerita, {
                terbuka: true, tambah: 'Tambah cerita', kosong: 'Belum ada cerita.',
                baru: function () { return { tahun: '', teks: '', pengalamanId: '' }; },
                judul: function (c) { return (c.tahun ? c.tahun + ' — ' : '') + (c.teks || '(kosong)').slice(0, 50); },
                badan: function (c) {
                    var sel = h('select', {}, [h('option', { value: '', teks: '— tanpa tautan —' })].concat((d.pengalaman || []).map(function (x) {
                        return h('option', { value: x.id, teks: (x.perusahaan || '?') + ' (' + (x.periode || '') + ')' });
                    })));
                    sel.value = c.pengalamanId || '';
                    sel.addEventListener('change', function () { c.pengalamanId = sel.value; ubah(); });
                    return h('div', {}, [
                        h('div', { class: 'baris' }, [field('Tahun', c, 'tahun', { sempit: true, ph: '2014' }), h('label', { class: 'f' }, [h('span', { teks: 'Tautkan ke linimasa' }), sel])]),
                        field('Isi cerita', c, 'teks', { area: true, rows: 3 })
                    ]);
                }
            })]);
        },
        pengalaman: function () {
            var d = S.data; d.pengalaman = d.pengalaman || [];
            return bagianEl('Pengalaman (linimasa)', [daftar(d.pengalaman, {
                terbuka: true, tambah: 'Tambah pengalaman', kosong: 'Belum ada pengalaman.',
                baru: function () { return { id: uid('p'), perusahaan: '', posisi: '', periode: '' }; },
                judul: function (x) { return x.perusahaan || '(tanpa nama)'; },
                saatHapus: function (x) { (d.cerita || []).forEach(function (c) { if (c.pengalamanId === x.id) c.pengalamanId = ''; }); },
                badan: function (x) {
                    return h('div', { class: 'baris' }, [field('Perusahaan', x, 'perusahaan'), field('Posisi', x, 'posisi'), field('Periode', x, 'periode', { ph: '2020.1 - 2022.6' })]);
                }
            })]);
        },
        keahlian: function () {
            var d = S.data; d.keahlian = d.keahlian || [];
            return bagianEl('Keahlian', [daftar(d.keahlian, {
                tambah: 'Tambah kelompok', kosong: 'Belum ada kelompok keahlian.',
                baru: function () { return { id: uid('k'), kelompok: '', ikon: 'e00d', item: [] }; },
                judul: function (g) { return g.kelompok || '(tanpa nama)'; },
                badan: function (g) {
                    g.item = g.item || [];
                    return h('div', {}, [
                        h('div', { class: 'baris' }, [field('Nama kelompok', g, 'kelompok'), iconField('Ikon', g, 'ikon')]),
                        daftar(g.item, {
                            terbuka: true, dalam: true, tambah: 'Tambah keahlian', kosong: 'Belum ada keahlian.',
                            baru: function () { return { nama: '', nilai: 50 }; },
                            judul: function (it) { return (it.nama || '(tanpa nama)') + ' — ' + (it.nilai || 0) + '%'; },
                            badan: function (it) {
                                var out = h('strong', { teks: (it.nilai || 0) + '%' });
                                var r = h('input', { type: 'range', min: 0, max: 100, step: 1 });
                                r.value = it.nilai || 0;
                                r.addEventListener('input', function () { it.nilai = Number(r.value); out.textContent = r.value + '%'; ubah(); });
                                return h('div', { class: 'baris' }, [field('Nama keahlian', it, 'nama'), h('label', { class: 'f' }, [h('span', { teks: 'Tingkat penguasaan' }), h('div', { class: 'skor' }, [r, out])])]);
                            }
                        })
                    ]);
                }
            })]);
        },
        proyek: function () {
            var d = S.data; d.proyek = d.proyek || [];
            return bagianEl('Proyek', [daftar(d.proyek, {
                tambah: 'Tambah proyek', kosong: 'Belum ada proyek.',
                baru: function () { return { id: uid('pr'), judul: 'Proyek baru', jenis: 'proyek pribadi', ringkasan: '', ikon: 'e0e6', namaTampil: '', tautan: '', latar: '', logo: '', teksLogo: '', waktu: '', blok: [] }; },
                judul: function (p) { return p.judul || '(tanpa judul)'; },
                badan: function (p) {
                    p.blok = p.blok || [];
                    return h('div', {}, [
                        h('div', { class: 'baris' }, [field('Judul (daftar)', p, 'judul'), field('Jenis', p, 'jenis', { ph: 'proyek perusahaan' })]),
                        field('Ringkasan singkat', p, 'ringkasan'),
                        h('div', { class: 'baris' }, [field('Judul pada halaman detail', p, 'namaTampil'), iconField('Ikon', p, 'ikon')]),
                        h('div', { class: 'baris' }, [field('Tautan situs (opsional)', p, 'tautan', { type: 'url', ph: 'https://...' }), field('Waktu', p, 'waktu', { ph: 'Maret 2020 - Juli 2020' })]),
                        imgField('Gambar latar banner', p, 'latar'),
                        imgField('Logo banner', p, 'logo'),
                        field('Teks pada banner (jika tanpa logo)', p, 'teksLogo'),
                        h('h2', { teks: 'Isi halaman detail', style: 'font-size:14px;margin-top:6px' }),
                        daftar(p.blok, {
                            terbuka: true, dalam: true, kosong: 'Belum ada isi.',
                            tombolTambah: [
                                ['Paragraf', function () { return { tipe: 'paragraf', teks: '' }; }],
                                ['Kutipan', function () { return { tipe: 'kutipan', teks: '' }; }],
                                ['Gambar', function () { return { tipe: 'gambar', src: '', keterangan: '' }; }]
                            ],
                            judul: function (b) { return { paragraf: 'Paragraf', kutipan: 'Kutipan', gambar: 'Gambar' }[b.tipe] + (b.teks ? ': ' + b.teks.slice(0, 40) : (b.keterangan ? ': ' + b.keterangan : '')); },
                            badan: function (b) {
                                return b.tipe === 'gambar'
                                    ? h('div', {}, [imgField('Gambar', b, 'src'), field('Keterangan', b, 'keterangan')])
                                    : field(b.tipe === 'kutipan' ? 'Teks kutipan' : 'Teks paragraf', b, 'teks', { area: true, rows: 4 });
                            }
                        })
                    ]);
                }
            })]);
        },
        pengaturan: function () {
            var s = S.data.pengaturan = S.data.pengaturan || {};
            return bagianEl('Pengaturan situs', [
                field('Judul situs (tab browser)', s, 'judulSitus'),
                field('Deskripsi situs (SEO)', s, 'deskripsiSitus', { area: true, rows: 2 }),
                field('Kata kunci (pisahkan dengan koma)', s, 'kataKunci'),
                field('Teks footer', s, 'footer'),
                blokCadangan()
            ]);
        }
    };

    RENDER.pendidikan = function () {
        var d = S.data; d.pendidikan = d.pendidikan || [];
        return bagianEl('Pendidikan', [daftar(d.pendidikan, {
            terbuka: true, tambah: 'Tambah pendidikan', kosong: 'Belum ada riwayat pendidikan.',
            baru: function () { return { id: uid('e'), institusi: '', jurusan: '', periode: '' }; },
            judul: function (x) { return x.institusi || '(tanpa nama)'; },
            badan: function (x) { return h('div', { class: 'baris' }, [field('Institusi', x, 'institusi'), field('Jurusan / program', x, 'jurusan'), field('Periode', x, 'periode', { ph: '2016 - 2020' })]); }
        })]);
    };

    /* Pustaka media: daftar, unggah banyak file, hapus (satuan / massal) */
    function rujukan(path) {
        var r = [], d = S.data, p = d.profil || {};
        [['avatar', 'Profil: foto profil'], ['kartun', 'Profil: gambar jendela profil'], ['qrKontak', 'Profil: QR kontak']].forEach(function (x) {
            if (p[x[0]] === path) r.push({ label: x[1], hapus: function () { p[x[0]] = ''; } });
        });
        (d.proyek || []).forEach(function (pr) {
            [['latar', 'latar banner'], ['logo', 'logo banner']].forEach(function (x) {
                if (pr[x[0]] === path) r.push({ label: 'Proyek "' + pr.judul + '": ' + x[1], hapus: function () { pr[x[0]] = ''; } });
            });
            (pr.blok || []).forEach(function (b) {
                if (b.tipe === 'gambar' && b.src === path) r.push({ label: 'Proyek "' + pr.judul + '": isi detail', hapus: function () { b.src = ''; } });
            });
        });
        return r;
    }
    function kb(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB'; }
    function hapusBerkas(f) {
        return api(repoPath() + '/contents/' + encodeURI(f.path), { method: 'DELETE', body: { message: 'CMS: hapus ' + f.path, sha: f.sha, branch: S.branch } });
    }
    RENDER.media = function () {
        var files = [], pilih = {}, hanyaKosong = false;
        var grid = h('div', { class: 'grid media' }, [h('p', { teks: 'Memuat gambar...' })]);
        var info = h('p', { class: 'status', style: 'margin:8px 0', teks: 'Perubahan di tab ini langsung disimpan ke GitHub (tanpa tombol Simpan).' });
        var berkas = h('input', { type: 'file', accept: 'image/*', multiple: 'multiple', style: 'display:none', onchange: function () {
            var daftarF = [].slice.call(berkas.files), n = 0, gagal = 0;
            berkas.value = '';
            if (!daftarF.length) return;
            btnUnggah.disabled = true;
            (function lanjut() {
                if (n >= daftarF.length) {
                    btnUnggah.disabled = false; btnUnggah.textContent = 'Unggah gambar';
                    toast((daftarF.length - gagal) + ' gambar diunggah' + (gagal ? ', ' + gagal + ' gagal' : '') + '.', gagal > 0);
                    return muat();
                }
                btnUnggah.textContent = 'Mengunggah ' + (n + 1) + '/' + daftarF.length + '...';
                unggah(daftarF[n]).then(null, function (e) { gagal++; toast('Gagal: ' + daftarF[n].name + ' — ' + pesanGalat(e), true); }).then(function () { n++; lanjut(); });
            })();
        } });
        var btnUnggah = h('button', { class: 'btn utama', teks: 'Unggah gambar', onclick: function () { berkas.click(); } });
        var btnHapus = h('button', { class: 'btn bahaya', teks: 'Hapus terpilih (0)', disabled: 'disabled', onclick: function () { hapus(Object.keys(pilih).map(function (k) { return pilih[k]; })); } });
        var cek = h('input', { type: 'checkbox', onchange: function () { hanyaKosong = cek.checked; tampil(); } });
        function segarTombol() {
            var n = Object.keys(pilih).length;
            btnHapus.textContent = 'Hapus terpilih (' + n + ')'; btnHapus.disabled = !n;
        }
        function muat() {
            grid.textContent = 'Memuat gambar...'; pilih = {}; segarTombol();
            return daftarGambar().then(function (l) { files = l; tampil(); }, function (e) { grid.textContent = 'Gagal memuat: ' + pesanGalat(e); });
        }
        function tampil() {
            grid.textContent = '';
            var l = files.filter(function (f) { return !hanyaKosong || !rujukan(f.path).length; });
            info.textContent = files.length + ' gambar, ' + files.filter(function (f) { return !rujukan(f.path).length; }).length + ' tidak dipakai. Perubahan di tab ini langsung disimpan ke GitHub.';
            if (!l.length) { grid.appendChild(h('p', { teks: 'Tidak ada gambar.' })); return; }
            l.forEach(function (f) {
                var ref = rujukan(f.path);
                var c = h('input', { type: 'checkbox' }); c.checked = !!pilih[f.path];
                c.addEventListener('change', function () { if (c.checked) pilih[f.path] = f; else delete pilih[f.path]; segarTombol(); });
                grid.appendChild(h('div', { class: 'mk' }, [
                    h('label', { class: 'pilih' }, [c]),
                    h('img', { src: f.download_url, alt: '', loading: 'lazy' }),
                    h('div', { class: 'mn', teks: f.name, title: f.path }),
                    h('div', { class: 'ms' + (ref.length ? '' : ' bebas'), title: ref.map(function (x) { return x.label; }).join('\n'), teks: kb(f.size) + ' · ' + (ref.length ? 'dipakai ×' + ref.length : 'tidak dipakai') }),
                    h('div', { class: 'mt' }, [
                        h('button', { class: 'btn kecil', teks: 'Salin path', onclick: function () {
                            (navigator.clipboard ? navigator.clipboard.writeText(f.path) : Promise.reject()).then(function () { toast('Path disalin: ' + f.path); }, function () { prompt('Salin path ini:', f.path); });
                        } }),
                        h('button', { class: 'btn kecil bahaya', teks: 'Hapus', onclick: function () { hapus([f]); } })
                    ])
                ]));
            });
        }
        function hapus(fs) {
            if (!fs.length) return;
            var pakai = fs.filter(function (f) { return rujukan(f.path).length; });
            var pesan = fs.length === 1 ? 'Hapus gambar "' + fs[0].name + '" dari repositori?' : 'Hapus ' + fs.length + ' gambar dari repositori?';
            pesan += '\nTindakan ini membuat commit penghapusan di GitHub.';
            if (pakai.length) pesan += '\n\nPeringatan: ' + pakai.length + ' gambar masih dipakai (mis. ' + rujukan(pakai[0].path)[0].label + '). Referensinya akan dikosongkan di editor; klik "Simpan ke GitHub" setelahnya agar situs tidak menampilkan gambar rusak.';
            if (!confirm(pesan)) return;
            var n = 0, ok = 0, kotor = false;
            btnHapus.disabled = true;
            (function lanjut() {
                if (n >= fs.length) {
                    if (kotor) ubah();
                    toast(ok + ' gambar dihapus' + (ok < fs.length ? ', ' + (fs.length - ok) + ' gagal' : '') + (kotor ? '. Jangan lupa Simpan ke GitHub.' : '.'), ok < fs.length);
                    return muat();
                }
                info.textContent = 'Menghapus ' + (n + 1) + '/' + fs.length + '...';
                var f = fs[n];
                hapusBerkas(f).then(function () {
                    ok++; rujukan(f.path).forEach(function (r) { r.hapus(); kotor = true; });
                }, function (e) { toast('Gagal menghapus ' + f.name + ': ' + pesanGalat(e) + (e.status === 409 ? ' (muat ulang daftar)' : ''), true); })
                    .then(function () { n++; lanjut(); });
            })();
        }
        muat();
        return bagianEl('Media', [
            h('p', { class: 'baris-alat' }, [btnUnggah, berkas, btnHapus, h('button', { class: 'btn', teks: 'Muat ulang', onclick: muat }),
                h('label', { class: 'cek', style: 'margin:0' }, [cek, 'Hanya yang tidak dipakai'])]),
            info, grid
        ]);
    };

    /* Riwayat versi data/content.json (commit) + pemulihan */
    RENDER.riwayat = function () {
        var w = h('div', {}, [h('p', { class: 'status', teks: 'Memuat riwayat...' })]);
        api(repoPath() + '/commits?path=data/content.json&sha=' + encodeURIComponent(S.branch) + '&per_page=30').then(function (l) {
            w.textContent = '';
            if (!l.length) w.appendChild(h('div', { class: 'kosong', teks: 'Belum ada riwayat.' }));
            l.forEach(function (c) {
                w.appendChild(h('div', { class: 'kartu' }, [h('div', { class: 'kepala', style: 'cursor:default' }, [
                    h('span', { class: 'nama', teks: c.commit.message.split('\n')[0] }),
                    h('span', { class: 'status', teks: new Date(c.commit.author.date).toLocaleString('id-ID') }),
                    h('button', { class: 'btn kecil', teks: 'Pulihkan', onclick: function () {
                        if (!confirm('Muat versi ini ke editor? Isi editor saat ini akan diganti (belum tersimpan ke GitHub sampai Anda klik Simpan).')) return;
                        ambilKonten(c.sha).then(function (r) { S.data = r.data; ubah(); toast('Versi dimuat ke editor. Klik "Simpan ke GitHub" untuk menerapkannya.'); }, function (e) { toast('Gagal memuat versi: ' + pesanGalat(e), true); });
                    } })
                ])]));
            });
        }, function (e) { w.textContent = 'Gagal memuat riwayat: ' + pesanGalat(e); });
        return bagianEl('Riwayat versi', [h('p', { class: 'status', teks: 'Setiap penyimpanan adalah satu commit. Pilih versi lama untuk memulihkannya.' }), w]);
    };

    /* Cadangan: unduh / impor JSON */
    function blokCadangan() {
        var impor = h('input', { type: 'file', accept: 'application/json,.json', style: 'display:none', onchange: function () {
            var f = impor.files[0]; impor.value = ''; if (!f) return;
            f.text().then(function (t) {
                var o = JSON.parse(t);
                if (!o || typeof o !== 'object' || !o.profil) throw new Error('Berkas bukan cadangan resume yang valid.');
                if (!confirm('Ganti seluruh isi editor dengan berkas "' + f.name + '"?')) return;
                S.data = normalisasi(o); ubah(); ulang(); toast('Cadangan diimpor ke editor. Klik Simpan ke GitHub untuk menerapkan.');
            }).catch(function (e) { toast('Impor gagal: ' + e.message, true); });
        } });
        return h('div', { style: 'margin-top:22px;padding-top:14px;border-top:1px solid #ddd' }, [
            h('h2', { teks: 'Cadangan', style: 'font-size:14px' }),
            h('button', { class: 'btn', style: 'margin-right:8px', teks: 'Unduh cadangan (JSON)', onclick: function () {
                var a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(S.data, null, 2)], { type: 'application/json' })), download: 'resume-cadangan-' + new Date().toISOString().slice(0, 10) + '.json' });
                document.body.appendChild(a); a.click(); a.remove();
            } }),
            h('button', { class: 'btn', teks: 'Impor dari JSON', onclick: function () { impor.click(); } }), impor
        ]);
    }

    /* ---------- mulai ---------- */
    var token = sessionStorage.getItem('cms-token') || localStorage.getItem('cms-token');
    var cfg = {}; try { cfg = JSON.parse(localStorage.getItem('cms-repo') || '{}'); } catch (e) { /* abaikan */ }
    if (token && cfg.owner && cfg.repo) {
        app.textContent = 'Memeriksa sesi...';
        verifikasi(token, cfg.owner, cfg.repo, cfg.branch).then(tampilDasbor, function (e) {
            S.token = ''; tampilLogin('Sesi berakhir: ' + pesanGalat(e));
        });
    } else {
        tampilLogin();
    }
})();
