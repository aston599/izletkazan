/* KAMPANYA AYARLARI
   Yeni kampanya açarken yalnızca bu dosya değişir; sayfalardaki tarih, bütçe, yayın ve linkler buradan okunur.
   Tırnak içindeki yazıları değiştir, tırnakları ve virgülleri silme. */
window.KLIP = {
  /* linkler */
  telegram: 'https://t.me/+kbvGGQcUORU1YWNi',      // klip ekibi sohbet grubu
  form: 'https://t.me/denizaksoyklipbot', // eski form yok; video linki yalnızca botta (yedek alan)
  bot: 'denizaksoyklipbot',   // klip botunun kullanıcı adı (BotFather'da verdiğin ad, @ olmadan). Dolu olursa düğmeler botu açar; video linki yalnızca bota gider.
  site: 'https://izletkazan.com',                  // botun klipçilere gösterdiği site adresi
  biyografiLinki: 't.me/kirvesohbett',             // klipçinin biyografisine koyacağı link
  kick: 'kick.com/denizaksoytv',
  kaynak: 'credit: @denizaksoytv',                 // açıklamaya yazılacak satır
  denizInstagram: 'https://www.instagram.com/denizaksoytv/reels/',   // hesabı açmak için kullanılabilecek, Deniz'in kendi videoları
  denizYoutube: 'https://www.youtube.com/denizaksoy',   // Deniz'in YouTube kanalı: hesabı açmak için kesilecek videolar

  /* Logo dosyasını img klasörüne koyup adını buraya yaz (örnek: 'img/klip-logo.png').
     Boş kalırsa "Logoyu indir" düğmesi Telegram grubuna götürür. */
  logoDosyasi: 'img/klip-logo.png',

  /* Bugüne kadar yapılan gerçek ödemeler. Her ödeme gününden sonra güncelle.
     İkisi de 0 iken sitede görünmez; rakam yazınca ana sayfada "Bugüne kadar ... klipçiye ... $ ödendi" çıkar. */
  odenenKisi: 0,
  odenenDolar: 0,

  /* Duyurular: ana sayfada, sık sorulanların altında görünür.
     Yeni duyuru eklemek için listenin BAŞINA bir satır ekle; en üstteki en yeni duyurudur. Liste boşsa sitede bölüm görünmez.
     tarih yıl-ay-gün biçiminde yazılır (örnek: '2026-11-26'). */
  duyurular: [
    { tarih: '2026-11-26', baslik: 'Linkler artık Telegram botumuza gönderiliyor',
      metin: 'Video linkleri artık Telegram botumuza gönderiliyor: @denizaksoyklipbot\nDaha önce formdan link gönderdiysen botta hesabını tanıt ve aynı linkleri yeniden gönder; formdaki linkler ayrıca sayılmayacak.\nBu dönemde paylaştığın videoların linkini 6 Ocak Çarşamba 12:00\'ye kadar gönderebilirsin. Ayrılan para daha önce biterse link alımı o gün kapanır; linkini paylaşır paylaşmaz gönder.' },
    { tarih: '2026-12-05', baslik: 'Ödeme video başına hesaplanır',
      metin: 'İzlenme ödemesi artık videoların toplamı üzerinden değil, her video için ayrı hesaplanır.\nBir Instagram videosunda 25.000 izlenme 10 $, 50.000 izlenme 20 $ eder; yarım kalan kısım ödenmez. YouTube Shorts 10.000, TikTok 50.000, X 75.000 izlenme 10 $.\nBirden fazla videon varsa her birinin kazancı toplanır; bir kişi bir dönemde en fazla 400 $ kazanır. Ayrılan para yetmezse ödemeler aynı oranda azalır.' },
    { tarih: '2026-11-26', baslik: 'Ödeme düzeni değişti',
      metin: 'Artık dört platform geçerli: Instagram Reels, TikTok, YouTube Shorts ve X.\nHer platformun oranı ayrı (video başına): Instagram 25.000, YouTube Shorts 10.000, TikTok 50.000, X 75.000 izlenme 10 $ eder.\nBir kişi bir dönemde en fazla 400 $ kazanır; aylık 600 $ sınırı kalktı. Ayrılan para bitince dönem kapanır.\nÜç yeni yasak eklendi: bölünmüş ekran, TikTok\'ta reklam ve aynı hesapta başka yayıncıdan para karşılığı paylaşılan klipler.' }
  ],

  /* ödeme oranı */
  izlenmeDilimi: 25000,   // Instagram oranı (kaç izlenme); başka bir program da okuduğu için duruyor, aşağıdaki Instagram satırıyla aynı kalsın
  dilimUcreti: 10,        // her dilim kaç dolar
  kisiTavani: 400,        // bir kişi bir kampanyada en fazla (dolar)

  /* platforma göre oran: bir videoda kaç izlenme dilimUcreti kadar dolar eder (video başına; toplam değil) */
  oranlar: [
    { platform: 'instagram', ad: 'Instagram Reels', izlenme: 25000 },
    { platform: 'youtube',   ad: 'YouTube Shorts',  izlenme: 10000 },
    { platform: 'tiktok',    ad: 'TikTok',          izlenme: 50000 },
    { platform: 'x',         ad: 'X',               izlenme: 75000 }
  ],

  /* kampanya */
  kampanya: {
    ad: 'Açılış kampanyası',
    baslangic: '2026-12-05T00:00:00+03:00',
    bitis: '2027-01-05T23:59:59+03:00',
    sayim: '2027-01-06T12:00:00+03:00',
    odeme: '2027-01-06T12:00:00+03:00',
    butce: 3000,
    oduller: [
      { ad: 'Haftanın klibi', not: 'yayında Deniz seçer', dolar: 250 },
      { ad: 'En çok izlenen video', not: '', dolar: 150 },
      { ad: 'En iyi yeni gelen', not: '', dolar: 100 }
    ],
    /* geçerli yayınlar: id, YouTube linkindeki koddur (youtu.be/KOD) */
    yayinlar: [
      { ad: 'Polonya yayını', id: 'YmftDMBh-3Q', one: true },
      { ad: 'İspanya yayını', id: 'KYV19UqNwLQ', one: false },
      { ad: 'Stres Odası yayını', id: 'ny2r-KgbsMg', one: false }
    ]
  }
};
