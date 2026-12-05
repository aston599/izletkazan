/* Klip ekibi sitesi: kampanya bilgilerini kampanya.js'ten okur, sayfaya yerleştirir.
   Bu dosya çalışmasa da sayfalar okunur; içindeki her şey sayfayı zenginleştirir. */
(function () {
  'use strict';

  var K = window.KLIP || {};
  var C = K.kampanya || {};
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var sayi = function (n) { return Number(n).toLocaleString('tr-TR'); };
  var TZ = 'Europe/Istanbul';
  var GUN = 86400000;

  d.documentElement.classList.add('js');

  function tarih(iso, secenek) {
    try {
      var o = { timeZone: TZ };
      for (var k in secenek) o[k] = secenek[k];
      return new Intl.DateTimeFormat('tr-TR', o).format(new Date(iso));
    } catch (e) { return ''; }
  }
  var gunAy = function (iso) { return tarih(iso, { day: 'numeric', month: 'long' }); };
  var gunAyHafta = function (iso) { return tarih(iso, { day: 'numeric', month: 'long', weekday: 'long' }); };
  var gunBasi = function (iso) { return +new Date(String(iso).slice(0, 10) + 'T00:00:00+03:00'); };

  function simge(ad, ek) {
    return '<svg class="i' + (ek ? ' ' + ek : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + ad + '"/></svg>';
  }
  function kacis(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* ---------- ödeme oranı ---------- */
  var UCRET = +K.dilimUcreti > 0 ? +K.dilimUcreti : 10;
  var TAVAN = +K.kisiTavani > 0 ? +K.kisiTavani : 400;
  /* platforma göre oran; ayarda liste yoksa ya da boşsa tek satır: Instagram, izlenmeDilimi kadar */
  var oranlar = (Array.isArray(K.oranlar) ? K.oranlar : []).filter(function (o) { return o && +o.izlenme > 0; }).map(function (o) {
    return { platform: String(o.platform || '').toLowerCase(), ad: String(o.ad || o.platform || ''), izlenme: Math.round(+o.izlenme) };
  });
  if (!oranlar.length) oranlar = [{ platform: 'instagram', ad: 'Instagram Reels', izlenme: +K.izlenmeDilimi > 0 ? Math.round(+K.izlenmeDilimi) : 25000 }];
  /* bir videonun izlenmesi kaç dolar eder: yalnızca tam dilimler sayılır, kişi tavanını geçmez */
  function kazanc(izlenme, dilim) {
    return Math.min(Math.floor(izlenme / dilim) * UCRET, TAVAN);
  }
  /* 25.000 → "25 bin", 1.500.000 → "1,5 milyon"; yuvarlak değilse sayının kendisi */
  function kisa(n) {
    if (n >= 1e6 && n % 1e4 === 0) return sayi(n / 1e6) + ' milyon';
    if (n >= 1e3 && n < 1e6 && n % 1e3 === 0) return sayi(n / 1e3) + ' bin';
    return sayi(n);
  }
  /* logosu sayfada çizili platformlar; listede olmayan ad logosuz yazılır */
  var LOGOLU = ['instagram', 'youtube', 'tiktok', 'x'];
  function logo(platform) {
    return LOGOLU.indexOf(platform) > -1 && d.getElementById('i-' + platform) ? simge(platform, 'brand') : '';
  }

  /* ---------- klip botu ---------- */
  /* Ayardaki bot adı doluysa linkler bota gider.
     Ad baştaki @ ya da t.me adresi atıldıktan sonra yalnızca harf, rakam ve alt çizgi olabilir (5–32 karakter); uymuyorsa bot kipi kapalıdır. */
  function botAdiOku(v) {
    var ad = typeof v === 'string' ? v.trim().replace(/^(?:https?:\/\/)?t\.me\//i, '').replace(/^@+/, '').replace(/\/+$/, '') : '';
    return /^[A-Za-z0-9_]{5,32}$/.test(ad) ? ad : '';
  }
  var botAdi = botAdiOku(K.bot);
  /* yazılar sayfanın kendi HTML'indedir: düz yazı data-bot'tan textContent ile konur,
     içinde vurgu olan cümlenin iki hali de sayfada durur (data-kip="form" / "bot"), yalnızca biri görünür */
  function botKipi() {
    d.documentElement.classList.add('bot-kipi');
    $$('[data-bot]').forEach(function (el) {
      var yazi = el.getAttribute('data-bot');
      if (yazi) el.textContent = yazi;
    });
    $$('[data-kip="form"]').forEach(function (el) { el.hidden = true; });
    $$('[data-kip="bot"]').forEach(function (el) { el.hidden = false; });
    /* botu açan düğmelerde uçak yerine Telegram logosu */
    $$('[data-bot-simge]').forEach(function (s) {
      var u = $('use', s);
      if (u) u.setAttribute('href', '#i-' + s.getAttribute('data-bot-simge'));
      s.classList.add('brand');
    });
    $$('[data-bot-isim]').forEach(function (el) { el.textContent = '@' + botAdi; });
    /* bot kipinde birincil düğme botu açan olur */
    /* girişteki ikinci düğme bot kipinde botu açar */
    $$('[data-bot-form]').forEach(function (el) { el.setAttribute('data-link', 'form'); });
    $$('[data-bot-pri]').forEach(function (el) { el.classList.add('pri'); });
    $$('[data-bot-ikincil]').forEach(function (el) { el.classList.remove('pri'); });
  }
  if (botAdi) botKipi();

  /* ---------- linkler ve yazılar ---------- */
  $$('[data-link]').forEach(function (a) {
    var t = a.getAttribute('data-link');
    if (t === 'telegram' && K.telegram) a.href = K.telegram;
    if (t === 'form') {
      if (botAdi) a.href = 'https://t.me/' + botAdi;
      else if (K.form) a.href = K.form;
    }
    if (t === 'denizig' && typeof K.denizInstagram === 'string' && K.denizInstagram.trim()) a.href = K.denizInstagram.trim();
    if (t === 'denizyt' && typeof K.denizYoutube === 'string' && K.denizYoutube.trim()) a.href = K.denizYoutube.trim();
    if (t === 'logo') {
      var yazi = $('[data-logo-yazi]', a);
      if (K.logoDosyasi) {
        a.href = K.logoDosyasi;
        a.setAttribute('download', '');
        a.removeAttribute('target');
        if (yazi) yazi.textContent = 'Logoyu indir';
      } else if (K.telegram) {
        a.href = K.telegram;
        a.removeAttribute('download');
        a.target = '_blank';
        a.rel = 'noopener';
        if (yazi) yazi.textContent = 'Logoyu gruptan al';
      }
    }
  });

  var yazilar = {
    dilim: K.izlenmeDilimi ? sayi(K.izlenmeDilimi) : null,
    ucret: K.dilimUcreti,
    tavan: K.kisiTavani ? sayi(K.kisiTavani) : null,
    butce: C.butce ? sayi(C.butce) : null,
    ad: C.ad,
    bas: C.baslangic ? gunAy(C.baslangic) : null,
    bit: C.bitis ? gunAy(C.bitis) : null,
    bitHafta: C.bitis ? gunAyHafta(C.bitis) : null,
    sayim: C.sayim ? gunAyHafta(C.sayim) : null,
    odeme: C.odeme ? gunAyHafta(C.odeme) : null,
    odemeKisa: C.odeme ? gunAy(C.odeme) : null,
    biyo: K.biyografiLinki,
    kaynak: K.kaynak,
    kick: K.kick,
    /* karedeki örnek: Instagram'da 128.000 izlenme kaç dolar eder */
    ornek: K.izlenmeDilimi && K.dilimUcreti ? kazanc(128000, K.izlenmeDilimi) : null
  };
  $$('[data-k]').forEach(function (el) {
    var v = yazilar[el.getAttribute('data-k')];
    if (v !== null && v !== undefined && v !== '') el.textContent = v;
  });

  /* ---------- bugüne kadar ödenen (yalnızca gerçek rakam girilince görünür) ---------- */
  function odenenYaz(kisiSayisi, dolarTutari) {
    $$('[data-odenen]').forEach(function (el) {
      var kisi = $('[data-odenen-kisi]', el), dolar = $('[data-odenen-dolar]', el);
      if (kisi) kisi.textContent = sayi(kisiSayisi);
      if (dolar) dolar.textContent = sayi(dolarTutari);
      el.hidden = false;
    });
  }
  if (K.odenenKisi > 0 && K.odenenDolar > 0) odenenYaz(K.odenenKisi, K.odenenDolar);

  /* ---------- duyurular (liste boşsa ya da okunamadıysa bölüm gizli kalır) ---------- */
  /* yazılar ayar dosyasından gelir: hepsi textContent ile konur, HTML olarak işlenmez */
  function parca(etiket, sinif, yazi) {
    var e = d.createElement(etiket);
    if (sinif) e.className = sinif;
    if (yazi) e.textContent = yazi;
    return e;
  }
  function duyuruKur(dy, yeni) {
    var kutu = parca('article', 'duyuru-madde' + (yeni ? ' yeni' : ''));
    var gun = typeof dy.tarih === 'string' ? gunAy(dy.tarih) : '';
    if (gun) {
      var zaman = parca('time', 'duyuru-tarih', gun);
      if (/^\d{4}-\d{2}-\d{2}/.test(dy.tarih)) zaman.setAttribute('datetime', dy.tarih.slice(0, 10));
      kutu.appendChild(zaman);
    }
    kutu.appendChild(parca('h3', '', dy.baslik.trim()));
    /* metindeki her satır ayrı paragraf olur */
    dy.metin.split(/\n+/).forEach(function (satir) {
      if (satir.trim()) kutu.appendChild(parca('p', '', satir.trim()));
    });
    if (yeni) {
      var git = parca('a', 'ok-link', 'Kuralların tamamı');
      var NS = 'http://www.w3.org/2000/svg', cizim = d.createElementNS(NS, 'svg'), kullan = d.createElementNS(NS, 'use');
      cizim.setAttribute('class', 'i');
      cizim.setAttribute('aria-hidden', 'true');
      cizim.setAttribute('focusable', 'false');
      kullan.setAttribute('href', '#i-ok');
      cizim.appendChild(kullan);
      git.href = 'kurallar.html';
      git.appendChild(cizim);
      kutu.appendChild(git);
    }
    return kutu;
  }
  var dyEl = $('#duyurular'), dyListe = dyEl ? $('[data-duyurular]', dyEl) : null;
  var duyurular = (Array.isArray(K.duyurular) ? K.duyurular : []).filter(function (dy) {
    return dy && typeof dy.baslik === 'string' && dy.baslik.trim() && typeof dy.metin === 'string' && dy.metin.trim();
  });
  if (dyListe && duyurular.length) {
    dyListe.textContent = '';
    dyListe.appendChild(duyuruKur(duyurular[0], true));
    if (duyurular.length > 1) {
      var eski = parca('details', 'duyuru-eski');
      eski.appendChild(parca('summary', '', 'Önceki duyurular (' + (duyurular.length - 1) + ')'));
      duyurular.slice(1).forEach(function (dy) { eski.appendChild(duyuruKur(dy, false)); });
      dyListe.appendChild(eski);
    }
    dyEl.hidden = false;
  }

  /* ---------- kampanya durumu ---------- */
  /* botun özeti (veri/canli.json): kampanya takvimden önce kapandıysa durum yazısı onu söyler.
     Dosya okununca canliKapanis dolar; özet taze değilse, başka kampanyanınsa ya da bozuksa boş kalır ve takvim geçerlidir. */
  var canliKapanis = null;
  var KAPANIS_YAZI = {
    doldu: 'Ayrılan para bitti, bu dönem kapandı',
    dondu: 'Bu dönem kapandı, izlenmelere bakılıyor, ödeme sürüyor',
    odendi: 'Bu dönemin ödemesi yapıldı; yeni kampanya sitede duyurulur'
  };
  /* tarihin İstanbul'daki günü, yıl-ay-gün biçiminde; okunamazsa boş */
  function istGun(iso) {
    try {
      var t = new Date(iso), p = {};
      if (isNaN(+t)) return '';
      new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t).forEach(function (x) { p[x.type] = x.value; });
      return p.year && p.month && p.day ? p.year + '-' + p.month + '-' + p.day : '';
    } catch (e) { return ''; }
  }
  function canliKapanisOku(canli) {
    try {
      var kam = canli && canli.kampanya;
      if (!kam || typeof kam !== 'object' || !C.baslangic) return null;
      var guncel = typeof canli.guncelleme === 'string' && canli.guncelleme.trim() ? Date.parse(canli.guncelleme) : NaN;
      var gun = istGun(C.baslangic);
      if (!isFinite(guncel) || !gun || typeof kam.id !== 'string' || kam.id.trim() !== gun) return null;
      var tur = kam.durum === 'odendi' ? 'odendi' : kam.butceDoldu === true ? 'doldu' : kam.durum === 'dondu' ? 'dondu' : '';
      return tur ? { tur: tur, guncel: guncel } : null;
    } catch (e) { return null; }
  }
  /* özet 48 saatten eskiyse (bot durduysa) sayılmaz; her çizimde yeniden bakılır */
  function kapanisNe(simdi) {
    return canliKapanis && simdi - canliKapanis.guncel <= 2 * GUN ? canliKapanis.tur : '';
  }
  function durumNe(simdi) {
    if (!C.baslangic || !C.bitis) return 'kapali';
    var bas = +new Date(C.baslangic), bit = +new Date(C.bitis);
    var say = C.sayim ? gunBasi(C.sayim) : bit, ode = C.odeme ? gunBasi(C.odeme) : say;
    if (simdi < bas) return 'once';
    if (simdi <= bit) return 'acik';
    if (simdi < say) return 'bitti';
    if (simdi < ode) return 'sayim';
    if (simdi < ode + GUN) return 'odeme';
    return 'kapali';
  }
  function kalan(ms) {
    var dk = Math.max(0, Math.floor(ms / 60000));
    var g = Math.floor(dk / 1440), s = Math.floor((dk % 1440) / 60), m = dk % 60;
    if (g > 0) return g + ' gün' + (s > 0 ? ' ' + s + ' saat' : '');
    if (s > 0) return s + ' saat ' + m + ' dakika';
    return Math.max(1, m) + ' dakika';
  }
  function durumCiz() {
    /* ayar dosyası okunamadıysa sayfadaki hazır yazılara dokunma */
    if (!C.baslangic || !C.bitis) return;
    var simdi = Date.now();
    var dr = durumNe(simdi);
    var metin = {
      once: '<b>Yeni dönem</b> ' + kacis(yazilar.bas || '') + ' günü başlıyor',
      acik: '<b>Bu dönemin son günü ' + kacis(yazilar.bit || '') + '</b> · ' + kalan(+new Date(C.bitis) - simdi) + ' kaldı',
      bitti: 'Bu dönem bitti · izlenmelere ' + kacis(yazilar.sayim || '') + ' bakılır; ardından yeni kampanya gelir',
      sayim: 'İzlenmelere bakılıyor · ödeme ' + kacis(yazilar.odeme || '') + ' günü',
      odeme: '<b>Bugün ödeme günü</b>',
      kapali: 'Yeni dönem bu sitede duyurulacak'
    }[dr];
    var kapanis = kapanisNe(simdi);
    $$('[data-durum]').forEach(function (el) {
      el.setAttribute('data-d', kapanis ? 'kapali' : dr === 'acik' || dr === 'odeme' ? 'acik' : dr);
      var y = $('[data-durum-yazi]', el);
      if (!y) return;
      if (kapanis) y.textContent = KAPANIS_YAZI[kapanis];
      else y.innerHTML = metin;
    });

    var sira = { once: 0, acik: 1, bitti: 2, sayim: 2, odeme: 3, kapali: 4 }[dr];
    $$('.cizelge li').forEach(function (li, i) {
      li.classList.toggle('gecti', i < sira);
      li.classList.toggle('simdi', i === sira);
      if (i === sira) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      var sp = $('span', li);
      if (!sp) return;
      /* geri sayım açıklama cümlesine eklenmez; altında kendi satırında durur, sırası geçince kalkar */
      var ek = $('.cizelge-ek', li);
      var ekYazi = i !== sira ? '' : dr === 'acik' ? (kapanis ? '' : kalan(+new Date(C.bitis) - simdi) + ' kaldı') : dr === 'sayim' || dr === 'odeme' ? 'Bugün' : '';
      if (ekYazi) {
        if (!ek) ek = sp.parentNode.appendChild(parca('span', 'cizelge-ek'));
        ek.textContent = ekYazi;
      } else if (ek) ek.parentNode.removeChild(ek);
    });
  }
  durumCiz();
  setInterval(durumCiz, 30000);

  /* ---------- geçerli yayınlar ---------- */
  var yEl = $('#yayinlar');
  if (yEl && C.yayinlar && !C.yayinlar.length) yEl.hidden = true;
  if (yEl && C.yayinlar && C.yayinlar.length) {
    yEl.innerHTML = C.yayinlar.map(function (y) {
      var id = encodeURIComponent(y.id);
      return '<li><a class="yayin" href="https://youtu.be/' + id + '" target="_blank" rel="noopener">' +
        '<div class="yayin-g"><img src="https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">' +
        '<span class="oynat">' + simge('oynat') + '</span></div>' +
        '<div class="yayin-y"><span>' + kacis(y.ad) + '</span>' +
        (y.one ? '<span class="yildiz" aria-hidden="true">' + simge('yildiz') + simge('yildiz') + '</span>' : '') +
        '</div><span class="sr">(YouTube\'da açılır)</span></a></li>';
    }).join('');
  }

  /* ---------- ödüller ---------- */
  var oEl = $('#oduller');
  if (oEl && C.oduller && !C.oduller.length) {
    oEl.hidden = true;
    var oBas = $('.oduller-bas');
    if (oBas) oBas.hidden = true;
  }
  if (oEl && C.oduller && C.oduller.length) {
    oEl.innerHTML = C.oduller.map(function (o) {
      return '<li><div><b>' + kacis(o.ad) + '</b>' + (o.not ? '<small>' + kacis(o.not) + '</small>' : '') + '</div>' +
        '<span class="num">' + sayi(o.dolar) + ' $</span></li>';
    }).join('');
  }

  /* ---------- oran listesi (kurallar sayfası) ---------- */
  /* ayar dosyası okunamadıysa sayfadaki hazır liste kalır */
  var orEl = $('#oranlar');
  if (orEl && window.KLIP) {
    orEl.innerHTML = oranlar.map(function (o) {
      return '<li>' + logo(o.platform) + '<span class="oran-isim">' + kacis(o.ad) + '</span>' +
        '<span class="denklem"><span class="denklem-sol">video başına <b>' + sayi(o.izlenme) + '</b> izlenme</span>' +
        '<i aria-hidden="true">=</i><b class="para">' + sayi(UCRET) + ' $</b></span></li>';
    }).join('');
  }

  /* ---------- kazanç hesaplayıcı ---------- */
  var kay = $('#h-kaydir');
  if (kay) {
    /* çubuğun bir adımı beşte bir dilimdir; platform değişince izlenme aynı kalır, tutar o platformun oranına göre yeniden hesaplanır */
    var BOL = 5;
    var tavanDilim = TAVAN / UCRET;
    kay.max = Math.max(BOL, Math.ceil(tavanDilim * BOL));
    var cDolar = $('#h-dolar'), cIzl = $('#h-izl'), cNot = $('#h-not');
    var hizli = $$('.hizli button'), pKutu = $('#h-platform'), pipKutu = $('.pips');
    /* açılışta Instagram seçilidir; listede yoksa ilk platform */
    var secili = Math.max(0, oranlar.map(function (o) { return o.platform; }).indexOf('instagram'));

    /* tavan çubuğu: her 50 dolara bir çentik */
    var pipSay = Math.min(40, Math.max(1, Math.round(TAVAN / 50)));
    if (pipKutu && pipKutu.children.length !== pipSay) pipKutu.innerHTML = new Array(pipSay + 1).join('<i></i>');
    var pips = $$('.pips i');

    /* platform düğmeleri: logo, ad ve o platformun oranı */
    if (pKutu) {
      pKutu.innerHTML = oranlar.map(function (o, i) {
        return '<button type="button" aria-pressed="' + (i === secili) + '"><span class="p-isim">' + logo(o.platform) + kacis(o.ad) + '</span>' +
          '<small>video başına ' + sayi(o.izlenme) + ' izlenme <span class="p-es">= <span class="para">' + sayi(UCRET) + ' $</span></span></small></button>';
      }).join('');
    }
    var pDugme = pKutu ? $$('button', pKutu) : [];

    /* Kirve'nin yüzü tutarın tavana oranına göre değişir: 0 $ somurtur (1), çeyrek çeyrek açılır, dörtte üçten sonra güler (5) */
    var cYuz = $('#h-yuz');
    var yuzDosya = function (no) { return 'img/kirve-yuz-' + no + '.webp'; };
    var yuzSec = function (dolar) {
      if (dolar <= 0) return 1;
      if (dolar * 4 < TAVAN) return 2;
      if (dolar * 2 < TAVAN) return 3;
      if (dolar * 4 < TAVAN * 3) return 4;
      return 5;
    };
    /* sayfadaki hazır yüzün numarası; dosya adı okunamazsa ilk çizimde yüz yeniden konur */
    var yuzNo = cYuz ? +(/yuz-(\d)/.exec(cYuz.getAttribute('src') || '') || [])[1] || 0 : 0;
    /* beş yüz baştan indirilir ki çubuk kayarken yüz boş kalmasın */
    var yuzHazir = cYuz ? [1, 2, 3, 4, 5].map(function (no) { var g = new Image(); g.src = yuzDosya(no); return g; }) : [];
    /* tutar kutusu en uzun tutar kadar yer tutar; yüz böylece çubuk kayarken boy değiştirmez */
    if (cDolar && cDolar.parentNode) cDolar.parentNode.style.setProperty('--hane', sayi(TAVAN).length);

    var hesapCiz = function () {
      var dil = oranlar[secili].izlenme;
      var birim = +kay.value;
      var v = Math.round(birim * dil / BOL);
      var tam = Math.floor(v / dil);
      var dolar = kazanc(v, dil);
      cDolar.textContent = sayi(dolar);
      var yuz = yuzSec(dolar);
      if (cYuz && yuz !== yuzNo) {
        yuzNo = yuz;
        cYuz.src = yuzDosya(yuz);
        /* küçük bir sıçrama: sınıfı kaldır, yerleşimi okut, yeniden ekle ki animasyon baştan başlasın */
        cYuz.classList.remove('pop');
        void cYuz.offsetWidth;
        cYuz.classList.add('pop');
      }
      cIzl.textContent = sayi(v);
      kay.style.setProperty('--p', 'calc(15px + (100% - 30px) * ' + (birim / kay.max).toFixed(4) + ')');
      kay.setAttribute('aria-label', 'Video başına izlenme');
      kay.setAttribute('aria-valuetext', oranlar[secili].ad + ' video başına: ' + sayi(v) + ' izlenme, ' + sayi(dolar) + ' dolar');
      /* çentikler tutarla orantılı dolar: 40 $ ilk çentiğin beşte dördünü doldurur */
      var adimDolar = TAVAN / pips.length;
      pips.forEach(function (p, i) {
        var oran = Math.max(0, Math.min(1, (dolar - i * adimDolar) / adimDolar));
        p.classList.toggle('dolu', oran >= 1);
        p.style.setProperty('--d', (oran * 100).toFixed(1) + '%');
      });
      pDugme.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === secili)); });
      /* hazır değerler dilim sayısıdır (data-b); yazısı seçili platformun izlenmesine göre değişir, tavanı aşan düğme gizlenir */
      hizli.forEach(function (b) {
        var n = +b.getAttribute('data-b');
        b.textContent = kisa(n * dil);
        b.hidden = n > tavanDilim;
        b.setAttribute('aria-pressed', String(n * BOL === birim));
      });
      if (v < dil) cNot.textContent = 'Bu videoda ödeme ' + sayi(dil) + ' izlenmede başlar. ' + sayi(dil - v) + ' izlenme daha lazım.';
      else if (tam * UCRET >= TAVAN) cNot.textContent = 'Bu videoda dönem tavanına ulaştın: bir kişi bir dönemde en fazla ' + sayi(TAVAN) + ' $ kazanır.';
      else cNot.textContent = 'Bu videoda sonraki ' + sayi(UCRET) + ' $ için ' + sayi((tam + 1) * dil - v) + ' izlenme daha lazım.';
    };
    kay.addEventListener('input', hesapCiz);
    hizli.forEach(function (b) {
      b.addEventListener('click', function () {
        kay.value = +b.getAttribute('data-b') * BOL;
        hesapCiz();
      });
    });
    pDugme.forEach(function (b, i) {
      b.addEventListener('click', function () {
        /* aynı izlenme başka platformda kaç dolar eder: izlenmeyi koru, çubuğu yeni orana göre yerleştir */
        var izlenme = +kay.value * oranlar[secili].izlenme / BOL;
        secili = i;
        kay.value = Math.max(0, Math.min(+kay.max, Math.round(izlenme * BOL / oranlar[secili].izlenme)));
        hesapCiz();
      });
    });
    hesapCiz();
  }

  /* ---------- kopyala düğmeleri ---------- */
  var bildir = $('#bildir');
  function kopyala(metin) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(metin);
    return new Promise(function (tamam, hata) {
      var t = d.createElement('textarea');
      t.value = metin; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      d.body.appendChild(t); t.select();
      try { d.execCommand('copy') ? tamam() : hata(); } catch (e) { hata(e); }
      d.body.removeChild(t);
    });
  }
  $$('[data-kopya]').forEach(function (b) {
    var yazi = $('span', b);
    var asil = yazi ? yazi.textContent : '';
    b.addEventListener('click', function () {
      var yandaki = b.parentNode ? $('code', b.parentNode) : null;
      var metin = yazilar[b.getAttribute('data-kopya')] || (yandaki ? yandaki.textContent : '');
      if (!metin) return;
      kopyala(metin).then(function () {
        b.classList.add('tamam');
        if (yazi) yazi.textContent = 'Kopyalandı';
        if (bildir) bildir.textContent = metin + ' kopyalandı';
        setTimeout(function () { b.classList.remove('tamam'); if (yazi) yazi.textContent = asil; }, 1800);
      }, function () {
        if (bildir) bildir.textContent = 'Kopyalanamadı; yazıya basılı tutup kopyala.';
      });
    });
  });

  /* ---------- ilk giriş rehberi (yalnızca ana sayfada) ---------- */
  /* Yazılar index.html'dedir; burada yalnızca açılır, kapanır, kart değişir.
     Kendiliğinden yalnızca ilk girişte açılır; görüldüğü localStorage'a yazılamıyorsa hiç açılmaz (her girişte çıkmasın). */
  var kr = $('#kr');
  if (kr && typeof kr.showModal === 'function') {
    var krKart = $$('[data-kr-kart]', kr), krNokta = $$('.kr-nokta i', kr);
    var krNo = $('[data-kr-no]', kr), krAksiyon = $('[data-kr-aksiyon]', kr);
    var krSira = 0, KR_ANAHTAR = 'ik-rehber';
    var krGoster = function (n) {
      krSira = Math.max(0, Math.min(krKart.length - 1, n));
      var son = krSira >= krKart.length - 1;
      krKart.forEach(function (k, i) { k.classList.toggle('on', i === krSira); });
      krNokta.forEach(function (k, i) { k.classList.toggle('on', i === krSira); });
      if (krNo) krNo.textContent = String(krSira + 1);
      /* tek düğme: metin değişir — üst üste İleri / sayfa CTA yok */
      if (krAksiyon) krAksiyon.textContent = son ? 'Siteyi gez' : 'İleri';
    };
    var krAc = function () {
      krGoster(0);
      if (kr.open) return;
      d.documentElement.classList.add('kr-acik');
      kr.showModal();
    };
    kr.addEventListener('close', function () { d.documentElement.classList.remove('kr-acik'); });
    $$('[data-kr-kapat]', kr).forEach(function (b) { b.addEventListener('click', function () { kr.close(); }); });
    if (krAksiyon) {
      krAksiyon.addEventListener('click', function () {
        if (krSira >= krKart.length - 1) kr.close();
        else krGoster(krSira + 1);
      });
    }
    /* karta dokununca sıradaki kart */
    $('.kr-kartlar', kr).addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a, button')) return;
      if (krSira < krKart.length - 1) krGoster(krSira + 1);
    });
    kr.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { krGoster(krSira + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { krGoster(krSira - 1); e.preventDefault(); }
    });
    /* arka plana (kutunun dışına) dokunmak kapatır */
    kr.addEventListener('click', function (e) {
      if (e.target !== kr) return;
      var r = kr.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) kr.close();
    });
    $$('[data-kr-ac]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); krAc(); });
    });
    var krOtomatik = false;
    try { krOtomatik = location.hash.length <= 1 && localStorage.getItem(KR_ANAHTAR) !== '1'; } catch (e) { krOtomatik = false; }
    if (krOtomatik) {
      setTimeout(function () {
        try {
          localStorage.setItem(KR_ANAHTAR, '1');
          if (localStorage.getItem(KR_ANAHTAR) !== '1') return;
        } catch (e) { return; }
        krAc();
      }, 700);
    }
  } else {
    /* dialog desteklenmiyorsa "Kısa rehberi aç" düğmesi çalışmaz: gizlenir, girişteki bağlantı bölüme gider */
    $$('.kr-ac-yazi').forEach(function (b) { b.hidden = true; });
  }

  /* ---------- paylaşmadan önce kontrol listesi ---------- */
  var kutular = $$('#kontrol input[type="checkbox"]');
  if (kutular.length) {
    var ANAHTAR = 'klip-kontrol';
    var kSay = $('#k-say'), kDurum = $('#k-durum'), kSayac = $('.kontrol-sayac');
    var oku = function () { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || []; } catch (e) { return []; } };
    var yaz = function (v) { try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); } catch (e) { /* saklanamazsa liste yine çalışır */ } };
    var kontrolCiz = function () {
      var n = kutular.filter(function (k) { return k.checked; }).length;
      kSay.textContent = n;
      kSayac.classList.toggle('tam', n === kutular.length);
      kDurum.textContent = n === kutular.length ? (botAdi ? 'Hazırsın. Paylaş ve linkini Telegram botumuza gönder.' : 'Hazırsın. Paylaş ve linkini Telegram botumuza gönder.')
        : n === 0 ? 'Videoyu paylaşmadan önce hepsini işaretle.'
        : (kutular.length - n) + ' madde kaldı.';
      if (kBalon) {
        if (n === kutular.length) kBalon.textContent = 'Hepsi tamam. Gönder gitsin!';
        else kBalon.innerHTML = kBalonIlk;
      }
    };
    /* balonun ilk hali sayfanın kendi yazısıdır (içinde vurgu var); kullanıcı girdisi değildir, olduğu gibi geri konur */
    var kBalon = $('#k-balon'), kBalonIlk = kBalon ? kBalon.innerHTML : '';
    var kayitli = oku();
    kutular.forEach(function (k, i) {
      k.checked = kayitli.indexOf(i) > -1;
      k.addEventListener('change', function () {
        yaz(kutular.map(function (x, j) { return x.checked ? j : -1; }).filter(function (j) { return j > -1; }));
        kontrolCiz();
      });
    });
    var temizle = function () {
      kutular.forEach(function (k) { k.checked = false; });
      yaz([]); kontrolCiz();
    };
    var kTop = $('#k-top');
    if (kTop) kTop.textContent = kutular.length;
    var sifirla = $('#k-sifirla');
    if (sifirla) sifirla.addEventListener('click', temizle);
    /* bota gidildiyse bu video bitti: sıradaki video için liste boş başlasın (data-link="form" = bot URL) */
    var kGonder = $('#kontrol [data-link="form"]');
    if (kGonder) kGonder.addEventListener('click', function () { setTimeout(temizle, 600); });
    kontrolCiz();
  }

  /* ---------- görünürken beliren bölümler ---------- */
  var girenler = $$('.gir');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    girenler.forEach(function (el) { el.classList.add('gor'); });
  } else {
    var goz = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) {
        if (k.isIntersecting) { k.target.classList.add('gor'); goz.unobserve(k.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    girenler.forEach(function (el) { goz.observe(el); });
  }

  /* ---------- canlı özet: botun yazdığı veri/canli.json (dosya yoksa ya da bozuksa sayfa olduğu gibi kalır) ---------- */
  /* sıfırdan büyük tam sayı döner; değer eksik ya da bozuksa 0 */
  function arti(v) {
    var n = typeof v === 'string' && v.trim() ? Number(v) : v;
    return typeof n === 'number' && isFinite(n) && n >= 1 ? Math.floor(n) : 0;
  }
  function siralamaCiz(canli) {
    var kutu = $('[data-siralama]');
    var liste = kutu ? $('[data-siralama-liste]', kutu) : null;
    if (!liste || !Array.isArray(canli.siralama)) return;
    /* bot durduysa dosya eskir: güncelleme saati yoksa, okunamıyorsa ya da 48 saatten eskiyse sıralama gösterilmez */
    var guncel = typeof canli.guncelleme === 'string' && canli.guncelleme.trim() ? Date.parse(canli.guncelleme) : NaN;
    if (!isFinite(guncel) || Date.now() - guncel > 2 * GUN) return;
    var satirlar = canli.siralama.map(function (r) {
      if (!r || typeof r.hesap !== 'string') return null;
      var hesap = r.hesap.trim().replace(/^@+/, ''), izl = arti(r.izlenme);
      return hesap && izl ? { hesap: hesap, izl: izl, sira: arti(r.sira) } : null;
    }).filter(Boolean);
    if (satirlar.length < 3) return;
    /* bot sıra numarası verdiyse ona göre, vermediyse dosyadaki sırayla */
    if (satirlar.every(function (s) { return s.sira > 0; })) satirlar.sort(function (a, b) { return a.sira - b.sira; });
    satirlar = satirlar.slice(0, 10);

    liste.textContent = '';
    satirlar.forEach(function (s) {
      var li = d.createElement('li'), hesap = d.createElement('span'), izl = d.createElement('span'), rakam = d.createElement('b');
      hesap.className = 'siralama-hesap';
      hesap.textContent = '@' + s.hesap;
      rakam.className = 'num';
      rakam.textContent = sayi(s.izl);
      izl.className = 'siralama-izl';
      izl.appendChild(rakam);
      izl.appendChild(d.createTextNode(' izlenme'));
      li.appendChild(hesap);
      li.appendChild(izl);
      liste.appendChild(li);
    });
    /* geniş ekranda altı satırdan itibaren iki sütun: soldan aşağı, sonra sağ */
    liste.classList.toggle('iki', satirlar.length >= 6);
    liste.style.setProperty('--satir', Math.ceil(satirlar.length / 2));

    var ozet = $('[data-siralama-ozet]', kutu), kam = canli.kampanya || {};
    if (ozet && arti(kam.izlenme)) {
      var parca = ['Toplam ' + sayi(arti(kam.izlenme)) + ' izlenme'];
      if (arti(kam.klipci)) parca.push(sayi(arti(kam.klipci)) + ' klipçi');
      if (arti(kam.video)) parca.push(sayi(arti(kam.video)) + ' video');
      ozet.textContent = parca.join(' · ');
      ozet.hidden = false;
    }
    kutu.hidden = false;
  }
  if (window.fetch && $('[data-odenen], [data-siralama], [data-durum]')) {
    try {
      fetch('veri/canli.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (canli) {
          if (!canli || typeof canli !== 'object') return;
          /* kampanya takvimden önce kapandıysa durum yazısı hemen düzelir */
          canliKapanis = canliKapanisOku(canli);
          if (canliKapanis) durumCiz();
          var od = canli.odenen || {};
          if (arti(od.kisi) && arti(od.dolar)) odenenYaz(arti(od.kisi), arti(od.dolar));
          siralamaCiz(canli);
        })
        .catch(function () { /* dosya yok, bozuk ya da çevrimdışı: sayfa olduğu gibi kalır */ });
    } catch (e) { /* fetch hiç çalışmadıysa da sayfa olduğu gibi kalır */ }
  }
})();
