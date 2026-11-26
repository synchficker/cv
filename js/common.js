/* Perilaku antarmuka (memakai delegasi event karena konten dibuat dinamis) */
$(function () {
    var $doc = $(document);

    // Tautan "#" tidak boleh melompat ke atas halaman
    $doc.on('click', 'a[href="#"]', function (e) { e.preventDefault(); });

    // Cetak
    $doc.on('click', '.button_print', function () {
        $('.main').print({ addGlobalStyles: true, mediaPrint: true });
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
