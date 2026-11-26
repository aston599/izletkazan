/* KAMPANYA AYARLARI
   Yeni kampanya açarken yalnızca bu dosya değişir; sayfalardaki tarih, bütçe, yayın ve linkler buradan okunur.
   Tırnak içindeki yazıları değiştir, tırnakları ve virgülleri silme. */
window.KLIP = {
  /* linkler */
  telegram: 'https://t.me/+kbvGGQcUORU1YWNi',      // klip ekibi sohbet grubu
  form: 'https://forms.gle/eWB4bdFCxcQ1TDNP9',     // video linkinin yazıldığı form
  bot: 'denizaksoyklipbot',   // klip botunun kullanıcı adı (BotFather'da verdiğin ad, @ olmadan). Dolu olursa sitedeki "forma yaz" yazıları "bota at" olur ve düğmeler botu açar.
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
    { tarih: '2026-11-26', baslik: 'Linkler artık bota gönderiliyor',
      metin: 'Video linkleri artık Telegram botuna gönderiliyor: @denizaksoyklipbot\nDaha önce formdan link gönderdiysen botta hesabını tanıt ve aynı linkleri bota yeniden at; formdaki linkler ayrıca sayılmayacak.\nBu kampanyada paylaştığın kliplerin linkini 2 Aralık Çarşamba 12:00\'ye kadar gönderebilirsin. Bütçe daha önce dolarsa link alımı o gün kapanır; linkini paylaşır paylaşmaz gönder.' },
    { tarih: '2026-11-26', baslik: 'Ödeme düzeni değişti',
      metin: 'Artık dört platform sayılıyor: Instagram Reels, TikTok, YouTube Shorts ve X.\nHer platformun oranı ayrı: Instagram 25.000, YouTube Shorts 10.000, TikTok 50.000, X 75.000 izlenme 10 $ eder.\nBir kişi bir kampanyada en fazla 400 $ kazanır; aylık 600 $ tavanı kalktı. Kampanya bütçe dolunca kapanır.\nÜç yeni yasak eklendi: bölünmüş ekran, TikTok\'ta reklam ve aynı hesapta başka yayıncının paralı klipleri.' }
  ],

  /* ödeme oranı */
  izlenmeDilimi: 25000,   // Instagram oranı (kaç izlenme); başka bir program da okuduğu için duruyor, aşağıdaki Instagram satırıyla aynı kalsın
  dilimUcreti: 10,        // her dilim kaç dolar
  kisiTavani: 400,        // bir kişi bir kampanyada en fazla (dolar)

  /* platforma göre oran: o platformda kaç izlenme dilimUcreti kadar dolar eder */
  oranlar: [
    { platform: 'instagram', ad: 'Instagram Reels', izlenme: 25000 },
    { platform: 'youtube',   ad: 'YouTube Shorts',  izlenme: 10000 },
    { platform: 'tiktok',    ad: 'TikTok',          izlenme: 50000 },
    { platform: 'x',         ad: 'X',               izlenme: 75000 }
  ],

  /* kampanya */
  kampanya: {
    ad: 'Açılış kampanyası',
    baslangic: '2026-11-22T00:00:00+03:00',
    bitis: '2026-11-29T23:59:59+03:00',
    sayim: '2026-12-02T12:00:00+03:00',
    odeme: '2026-12-03T12:00:00+03:00',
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
