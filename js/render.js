/* Membangun halaman resume dari data/content.json.
   Semua teks dimasukkan lewat textContent (bukan innerHTML) agar aman dari XSS. */
(function () {
    'use strict';

    function el(tag, attrs, kids) {
        var n = document.createElement(tag);
        Object.keys(attrs || {}).forEach(function (k) {
            if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) return;
            if (k === 'teks') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]);
        });
        (kids || []).forEach(function (c) {
            if (c === null || c === undefined || c === false) return;
            n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
        });
        return n;
    }
    function ikon(hex) {
        var i = el('i', { 'aria-hidden': 'true' });
        var kode = parseInt(hex, 16);
        if (kode) i.setAttribute('data-icon', String.fromCharCode(kode));
        return i;
    }
    // Hanya izinkan tautan relatif, http(s), mailto, dan tel
    function urlAman(u) {
        u = String(u || '').trim();
        if (!u) return '';
        if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
        if (/^[a-z][a-z0-9+.-]*:/i.test(u) || u.indexOf('//') === 0) return '';
        return u;
    }
    function gambarAman(u) {
        u = urlAman(u);
        return /^(mailto:|tel:)/i.test(u) ? '' : u;
    }
    function bgUrl(u) {
        u = gambarAman(u);
        return u ? 'url("' + u.replace(/["\\\n\r]/g, '') + '")' : '';
    }
    function arr(x) { return Array.isArray(x) ? x : []; }

    // Kontak yang hanya tampil saat dicetak: email dan telepon dalam satu baris
    // (di layar, kontak dibuka lewat "Hubungi saya")
    function kontakCetak(p) {
        var baris = [];
        if (p.email) baris.push(el('p', { 'class': 'cetak-kontak' }, [ikon('e010'), p.email]));
        if (p.telepon) baris.push(el('p', { 'class': 'cetak-kontak' }, [ikon('e00b'), p.telepon]));
        return baris.length ? [el('div', { 'class': 'cetak-baris' }, baris)] : [];
    }

    function renderHeader(p) {
        var avatar = el('div', { 'class': 'avatar' }, [
            el('a', { href: '#', 'class': 'avatar_pic circle', style: bgUrl(p.avatar) ? 'background-image:' + bgUrl(p.avatar) : null },
                [el('em', { 'class': 'circle doing', teks: 'Detail' })]),
            p.labelAvatar ? el('b', { 'class': 'doing r5', teks: p.labelAvatar }) : null
        ]);
        var info = el('span', {}, [
            el('p', {}, [ikon('e01d'), p.lokasi || '']),
            el('p', { 'class': 'hubungi' }, [el('a', { href: '#', 'class': 'tel_me' }, [ikon('e00b'), 'Hubungi saya'])])
        ].concat(kontakCetak(p)));
        var base = el('div', { 'class': 'base' }, [
            el('p', { 'class': 'desc', teks: p.sapaan || '' }),
            el('h2', { teks: p.nama || '' }),
            el('p', { teks: p.headline || '' }),
            info
        ]);
        return el('div', { 'class': 'header clearfix' }, [avatar, base]);
    }

    function renderKiri(d) {
        var kiri = el('div', { 'class': 'info_area info_left info_content' });
        kiri.appendChild(el('h5', { teks: 'Ceritaku' }));
        arr(d.cerita).forEach(function (c) {
            kiri.appendChild(el('p', { 'class': 'desc', 'data-pengalaman': c.pengalamanId || null }, [
                c.tahun ? el('em', { 'class': 'count', teks: c.tahun }) : null,
                c.teks || ''
            ]));
        });
        kiri.appendChild(el('h5', { teks: 'Proyek yang saya kerjakan / ikuti' }));
        var ul = el('ul');
        arr(d.proyek).forEach(function (pr, i) {
            ul.appendChild(el('li', { 'class': 'clearfix' }, [
                el('div', { 'class': 'con' }, [
                    el('h3', {}, [ikon('5b'), pr.judul || '', pr.jenis ? el('em', { teks: '(' + pr.jenis + ')' }) : null]),
                    el('p', { teks: pr.ringkasan || '' })
                ]),
                el('a', { href: '#', 'class': 'btn_go btn_green r5', 'data-proyek': i }, ['Lihat detail', ikon('35')])
            ]));
        });
        kiri.appendChild(ul);
        return kiri;
    }

    function renderKanan(d) {
        var kanan = el('div', { 'class': 'info_area info_right info_timeline' });
        kanan.appendChild(el('h5', {}, [ikon('7d'), 'Linimasa']));
        var ul = el('ul', { 'class': 'kerja' });
        var pg = arr(d.pengalaman);
        pg.forEach(function (x, i) {
            var cls = 'clearfix' + (i === 0 ? ' top' : '') + (i === pg.length - 1 ? ' bottom' : '');
            ul.appendChild(el('li', { 'class': cls, 'data-id': x.id || null }, [
                el('div', { 'class': 'dot' }, [el('b')]),
                el('div', { 'class': 'con' }, [
                    el('h3', { teks: x.perusahaan || '' }),
                    el('p', { teks: x.posisi || '' }),
                    el('p', { 'class': 'desc', teks: x.periode || '' })
                ])
            ]));
        });
        kanan.appendChild(ul);
        var pd = arr(d.pendidikan);
        if (pd.length) {
            kanan.appendChild(el('h5', { teks: 'Pendidikan' }));
            var ue = el('ul');
            pd.forEach(function (x, i) {
                var cls = 'clearfix' + (i === 0 ? ' top' : '') + (i === pd.length - 1 ? ' bottom' : '');
                ue.appendChild(el('li', { 'class': cls }, [
                    el('div', { 'class': 'dot' }, [el('b')]),
                    el('div', { 'class': 'con' }, [el('h3', { teks: x.institusi || '' }), el('p', { teks: x.jurusan || '' }), el('p', { 'class': 'desc', teks: x.periode || '' })])
                ]));
            });
            kanan.appendChild(ue);
        }
        kanan.appendChild(el('h5', { teks: 'Keahlian saya' }));
        arr(d.keahlian).forEach(function (g, gi) {
            var blok = el('div', { 'class': 'grup-blok' });
            blok.appendChild(el('dl', { 'class': 'clearfix' + (gi ? ' mt20' : '') }, [
                el('dt', {}, [el('h6', {}, [ikon(g.ikon), g.kelompok || ''])]),
                el('dd')
            ]));
            arr(g.item).forEach(function (it) {
                var isi = Math.max(0, Math.min(13, Math.round((Number(it.nilai) || 0) / 100 * 13)));
                var dd = el('dd');
                for (var k = 0; k < 13; k++) dd.appendChild(el(k < isi ? 'b' : 'em'));
                blok.appendChild(el('dl', { 'class': 'clearfix' }, [el('dt', { teks: it.nama || '' }), dd]));
            });
            kanan.appendChild(blok);
        });
        return kanan;
    }

    function renderProfilPopup(p) {
        var kon = el('div', { 'class': 'tip_right' }, [
            el('p', { 'class': 'en mt', teks: p.sapaan || '' }),
            el('h2', { teks: p.nama || '' }),
            el('p', { teks: p.headline || '' }),
            el('p', { 'class': 'mt20', teks: 'Kontak' })
        ]);
        if (p.email) kon.appendChild(el('p', {}, [ikon('e010'), el('a', { href: 'mailto:' + p.email, teks: p.email })]));
        if (p.telepon) kon.appendChild(el('p', {}, [ikon('e00b'), el('a', { href: 'tel:' + p.telepon.replace(/[^\d+]/g, ''), teks: p.telepon })]));
        if (p.kontakLain) kon.appendChild(el('p', {}, [ikon('e066'), p.kontakLain]));
        arr(p.sosial).forEach(function (s) {
            var u = urlAman(s.url);
            if (u && s.label) kon.appendChild(el('p', {}, [ikon('35'), el('a', { href: u, target: '_blank', rel: 'noopener', teks: s.label })]));
        });
        var qr = bgUrl(p.qrKontak);
        if (qr) kon.appendChild(el('p', { 'class': 'mt20' }, [el('span', { 'class': 'wechat', style: 'background-image:' + qr })]));
        var box = document.getElementById('tip-profil');
        box.textContent = '';
        var k = bgUrl(p.kartun);
        if (k) box.style.backgroundImage = k;
        box.appendChild(kon);
        if (p.kreditKartun) box.appendChild(el('p', { 'class': 'desc', teks: p.kreditKartun }));
    }

    function renderProyek(daftar) {
        var inner = document.getElementById('proyek-isi');
        inner.textContent = '';
        arr(daftar).forEach(function (pr, i) {
            var judul = el('h3', {}, [ikon(pr.ikon), pr.namaTampil || pr.judul || '']);
            var tautan = urlAman(pr.tautan);
            if (tautan) judul.appendChild(el('a', { href: tautan, target: '_blank', rel: 'noopener', 'class': 'btn_green r5', teks: 'Kunjungi' }));
            var desk = el('div', { 'class': 'descprition' }, [judul]);
            arr(pr.blok).forEach(function (b) {
                if (b.tipe === 'gambar') {
                    var src = gambarAman(b.src);
                    if (!src) return;
                    desk.appendChild(el('p', { 'class': 'pic' }, [
                        el('img', { src: src, alt: b.keterangan || '', loading: 'lazy' }),
                        b.keterangan ? el('span', { teks: b.keterangan }) : null
                    ]));
                } else if (b.tipe === 'kutipan') {
                    desk.appendChild(el('p', { 'class': 'quote', teks: b.teks || '' }));
                } else {
                    desk.appendChild(el('p', { teks: b.teks || '' }));
                }
            });
            if (pr.waktu) {
                var t = el('div', { 'class': 'time' });
                pr.waktu.split(/\s+-\s+/).forEach(function (bag, n) {
                    if (n) t.appendChild(el('b', { teks: '-' }));
                    t.appendChild(el('em', { teks: bag }));
                });
                desk.appendChild(t);
            }
            var logo = el('div', { 'class': 'logo r5', teks: pr.teksLogo || null,
                style: bgUrl(pr.logo) ? 'background-image:' + bgUrl(pr.logo) : null });
            var banner = el('div', { 'class': 'banner', style: bgUrl(pr.latar) ? 'background-image:' + bgUrl(pr.latar) : null },
                [logo, el('div', { 'class': 'banner_bg' })]);
            inner.appendChild(el('div', { 'class': 'item' + (i === 0 ? ' active' : '') }, [banner, desk]));
        });
    }

    function render(d) {
        var s = d.pengaturan || {}, p = d.profil || {};
        document.title = s.judulSitus || p.nama || 'Resume';
        [['description', s.deskripsiSitus], ['keywords', s.kataKunci]].forEach(function (m) {
            var tag = document.querySelector('meta[name="' + m[0] + '"]');
            if (tag && m[1]) tag.setAttribute('content', m[1]);
        });
        document.getElementById('footer-teks').textContent = s.footer || '';

        // Favicon = foto profil saat ini (hanya dipasang bila gambarnya berhasil dimuat)
        var foto = gambarAman(p.avatar);
        if (foto) {
            var im = new Image();
            im.onload = function () {
                ['icon', 'apple-touch-icon-precomposed'].forEach(function (rel) {
                    var tag = document.querySelector('link[rel="' + rel + '"]');
                    if (tag) { tag.setAttribute('href', foto); tag.removeAttribute('type'); }
                });
            };
            im.src = foto;
        }

        var konten = document.getElementById('konten');
        konten.textContent = '';
        konten.appendChild(renderHeader(p));
        konten.appendChild(el('div', { 'class': 'information clearfix' }, [renderKiri(d), renderKanan(d)]));
        renderProfilPopup(p);
        renderProyek(d.proyek);
    }

    fetch('data/content.json?v=' + Date.now(), { cache: 'no-store' })
        .then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        })
        .then(function (d) {
            render(d);
            document.dispatchEvent(new Event('konten-siap'));
        })
        .catch(function (err) {
            var k = document.getElementById('konten');
            k.textContent = '';
            k.appendChild(el('p', { 'class': 'galat',
                teks: 'Gagal memuat data/content.json (' + err.message + '). Jika Anda membuka file ini langsung dari komputer (file://), jalankan server lokal, misalnya: python3 -m http.server' }));
        });
})();
