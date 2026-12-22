# BPR 103 Ödev 2 Kafe Sipariş Sistemi
Ders Kodu: BPR 103
Ders Adı: Web Tasarımı ve Kodlama
Dönem: 2026-2027 Güz
Öğretim Elemanı: Öğr. Gör. Hüseyin Umut Yüksel
Ödev No: 2
Ödev Adı: Kafe Sipariş Sistemi
Öğrenci Adı Soyadı: Cemil Altunay
Öğrenci No: 260053015
Program: Bilgisayar Programcılığı
GitHub Kullanıcı Adı: cemilaltunay64-cmyk
GitHub Repo Linki: https://github.com/cemilaltunay64-cmyk/bpr103-odev2-api-260053015, https://github.com/cemilaltunay64-cmyk/bpr103-odev2-web-260053015
Yayın Adresi (Ön Yüz): https://cemilaltunay64-cmyk.github.io/bpr103-odev2-web-260053015/
API Adresi: https://bpr103-odev2-api-260053015.onrender.com

## Neler Var?
- Müşteri sekmesinde menü, filtreleme, sepete ekleme, sipariş verme ve sipariş takip etme var.
- Yönetim sekmesinde ürün ekleme, düzenleme, silme, istatistikler ve sipariş durumunu değiştirme var.
- Fiyatların yanında dolar ve avro karşılığı da yazıyor.

## Kullandıklarım
- Vite, HTML, CSS ve JavaScript kullandım.
- Sipariş verilince konfeti patlaması için canvas-confetti paketini ekledim.
- Döviz kurları için Frankfurter API kullandım (https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD).

## Bilgisayarda Çalıştırma
npm install yazıp ardından npm run dev ile açabilirsiniz. Build almak için npm run build kullanılır.

## Bilinen Sınırlar
Render ücretsiz plan kullandığım için sunucu bir süre istek almayınca uyuyor, ilk açılışta biraz bekletiyor. Bir de sunucu yeniden başladığında sonradan eklenen ürünler ve siparişler sıfırlanıp ilk haline dönüyor.