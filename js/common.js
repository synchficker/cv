/* Perilaku antarmuka (memakai delegasi event karena konten dibuat dinamis) */
$(function () {
    var $doc = $(document);

    // Tautan "#" tidak boleh melompat ke atas halaman
    $doc.on('click', 'a[href="#"]', function (e) { e.preventDefault(); });

    // Cetak
    $doc.on('click', '.button_print', function () {
        window.print();
    });

    // Profil & kontak
    $doc.on('click', '.avatar_pic, .tel_me', function () {
        $('.tip_avatar_bg').show().transition({
            opacity: 100, top: '0', left: '0', width: '100%', height: '100%', rotateX: '180deg'
        }, 1000, 'easeOutQuart', function () {
            $('body').addClass('of');
            $('.tip_avatar').show().transition({ opacity: 100 }, 500, function () {
                $('.tip_avatar_bg').hide().css({
                    opacity: 0, top: '50%', left: '50%', width: '20px', height: '20px', scale: 1, y: 0, rotateX: '0'
                });
            });
        });
    });

    $doc.on('click', '.tip_close', function () {
        $(this).transition({ rotate: '180deg' }, 300);
        $('body').removeClass('of');
        $('.tip_avatar').transition({ scale: 0.8 }, 500, 'easeOutQuart').transition({ y: -500, opacity: 0 }, function () {
            $('.tip_avatar').hide().css({ scale: 1, y: 0 });
            $('.tip_close').css({ rotate: '0' });
        });
    });

    // Cetak: kecilkan otomatis agar seluruh resume muat dalam 1 halaman A4
    var BATAS_PX = 1024;      // tinggi area konten A4 (297mm - 2 x 12mm padding) dalam px, dengan sedikit cadangan
    var SKALA_MIN = 0.6;      // di bawah ini teks terlalu kecil; resume dibiarkan mengalir ke halaman berikutnya
    function mulaiCetak() {
        var body = document.body;
        if (body.classList.contains('mode-cetak')) return;
        body.classList.add('mode-cetak');
        var main = document.querySelector('.main'), c = document.querySelector('.main .content');
        if (!main || !c) return;
        function pasang(s) {
            c.style.transformOrigin = '0 0';
            c.style.transform = s < 1 ? 'scale(' + s + ')' : '';
            c.style.width = s < 1 ? (100 / s) + '%' : '';
        }
        pasang(1);
        if (c.getBoundingClientRect().height <= BATAS_PX) return;      // sudah muat tanpa dikecilkan
        for (var s = 0.98; s >= SKALA_MIN - 0.001; s -= 0.02) {
            pasang(s);
            if (c.getBoundingClientRect().height <= BATAS_PX) {
                main.style.height = '296mm';                           // transform tidak mengubah tinggi tata letak
                main.style.overflow = 'hidden';
                return;
            }
        }
        pasang(1);                                                     // terlalu panjang: biarkan 2 halaman, ukuran normal
    }
    function selesaiCetak() {
        document.body.classList.remove('mode-cetak');
        var main = document.querySelector('.main'), c = document.querySelector('.main .content');
        if (main) { main.style.height = ''; main.style.overflow = ''; }
        if (c) { c.style.transform = ''; c.style.transformOrigin = ''; c.style.width = ''; }
    }
    window.addEventListener('beforeprint', mulaiCetak);
    window.addEventListener('afterprint', selesaiCetak);
    if (window.matchMedia) {
        var mq = window.matchMedia('print');
        if (mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches) mulaiCetak(); else selesaiCetak(); });
    }

    // Linimasa: sorot cerita yang berkaitan dan sejajarkan dengan titik linimasa
    $doc.on('mouseenter', '.info_timeline ul.kerja li', function () {
        var id = $(this).attr('data-id');
        $(this).addClass('curr').parent().addClass('focus');
        $('.info_content').addClass('over');
        if (!id) return;
        var $p = $('.info_content .desc').filter(function () { return $(this).attr('data-pengalaman') === id; });
        $p.addClass('curr');
        if (window.innerWidth >= 800) {
            var $ul = $(this).parent();
            $p.css('padding-top', ($(this).offset().top - $ul.offset().top) + 'px');
        }
    });
    $doc.on('mouseleave', '.info_timeline ul.kerja li', function () {
        $(this).removeClass('curr').parent().removeClass('focus');
        $('.info_content').removeClass('over');
        $('.info_content .desc').removeClass('curr').css('padding-top', '');
    });

    // Detail proyek
    function bukaProyek(n) {
        var $c = $('.carousel');
        if (!$c.find('.item').length) return;
        n = Math.max(0, Math.min(n, $c.find('.item').length - 1));
        $c.removeClass('slide');
        $c.carousel(n);
        $c.addClass('slide');
        $('.tip_close').click();
        $('body').addClass('of');
        $('.carousel-inner').scrollTop(0);
        $('.tip_product').transition({ top: '0', background: '#fff' }, 500, 'easeOutQuart', function () {
            $('.tip_area_close').show().transition({ opacity: 1 });
        });
    }
    $doc.on('click', '.btn_go', function () { bukaProyek(parseInt($(this).attr('data-proyek'), 10) || 0); });
    $doc.on('click', '.carousel-control', function () { $('.carousel-inner').scrollTop(0); });

    $doc.on('click', '.tip_area_close', function () {
        $(this).hide().css({ opacity: 0 });
        $('.tip_product').transition({ top: '100%', background: 'rgba(255,255,255,0.2)' }, 500, 'easeOutQuart', function () {
            $('body').removeClass('of');
        });
    });

    $('.carousel-inner').scroll(function () {
        var pos = $(this).scrollTop();
        $('.logo').css({ opacity: 1 - (pos / 300), top: 50 + (pos / 8) + '%' });
        $('.banner_bg').css({ opacity: 1 - (pos / 300) });
        $('.tip_area_close').css({ background: 'rgba(0,0,0,' + (pos / 300) + ')' });
    });

    // Carousel dibuat setelah proyek dirender
    $doc.on('konten-siap', function () {
        $('.carousel').carousel({ interval: false, wrap: true });
    });

    $doc.on('click', '.close_help', function () { soundhelpClose(); });

    // Perintah suara (opsional): aktif hanya setelah ikon mikrofon diklik
    if (window.annyang) {
        var angka = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10 };
        annyang.setLanguage('id-ID');
        annyang.addCommands({
            'halo': soundhelp,
            'selesai': soundhelpClose,
            'kontak (saya)': function () { $('.tel_me').click(); },
            'tutup': function () { $('.tip_close, .tip_area_close').click(); },
            'cetak (sekarang)': function () { $('.button_print').click(); },
            'karya (saya)': function () { bukaProyek(0); },
            'proyek :n': function (n) { bukaProyek((angka[String(n).toLowerCase()] || parseInt(n, 10) || 1) - 1); },
            'sebelumnya': function () { $('.carousel-control.left').click(); },
            'atas': function () { $('.carousel-control.left').click(); },
            'berikutnya': function () { $('.carousel-control.right').click(); },
            'selanjutnya': function () { $('.carousel-control.right').click(); },
            'bawah': function () { $('.carousel-control.right').click(); },
            'sampai jumpa': byebye
        });
        var mendengar = false;
        $doc.on('click', '.sa_start', function () {
            mendengar = !mendengar;
            $(this).toggleClass('aktif', mendengar);
            if (mendengar) annyang.start(); else annyang.abort();
        });
    }
});

function soundhelp() {
    $('.sound_help').show().transition({ opacity: 1, bottom: '-10px' }, 500);
}
function soundhelpClose() {
    $('.sound_help').transition({ opacity: 0, bottom: '-360px' }, 500, function () { $(this).hide(); });
}
function byebye() {
    $('.bye').show().transition({ opacity: 1 }, 1000, function () { $('body').addClass('of'); });
}
