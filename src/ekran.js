import { KATEGORILER, DURUM_ETIKETLERI } from "./config.js";

function elemanOlustur(etiket, sinifAdi = "", metin = "") {
  const el = document.createElement(etiket);
  if (sinifAdi) {
    el.className = sinifAdi;
  }
  if (metin !== "") {
    el.textContent = metin;
  }
  return el;
}

export function kategoriEtiketiBul(deger) {
  const kayit = KATEGORILER.find((k) => k.deger === deger);
  return kayit ? kayit.etiket : deger;
}

export function fiyatMetniOlustur(fiyat, kurlar) {
  if (!kurlar) {
    return `${fiyat} TL`;
  }
  const eur = (fiyat * kurlar.eur).toFixed(2).replace(".", ",");
  const usd = (fiyat * kurlar.usd).toFixed(2).replace(".", ",");
  return `${fiyat} TL ≈ ${eur} € · ${usd} $`;
}

export function durumMesajiGoster(kapsayici, mesaj, tur = "bilgi") {
  kapsayici.replaceChildren();
  if (!mesaj) {
    kapsayici.className = "durum-alani";
    return;
  }
  kapsayici.className = `durum-alani ${tur}`;
  kapsayici.textContent = mesaj;
}

export function listeMesajGoster(kapsayici, baslik, maddeler = [], tur = "hata") {
  kapsayici.replaceChildren();
  if (!baslik && maddeler.length === 0) {
    kapsayici.className = "sonuc-kutusu gizli";
    return;
  }

  kapsayici.className = `sonuc-kutusu ${tur}`;
  if (baslik) {
    kapsayici.appendChild(elemanOlustur("p", "mesaj-baslik", baslik));
  }

  if (maddeler.length > 0) {
    const liste = elemanOlustur("ul", "mesaj-liste");
    for (const madde of maddeler) {
      liste.appendChild(elemanOlustur("li", "", madde));
    }
    kapsayici.appendChild(liste);
  }
}

export function mesajGizle(kapsayici) {
  kapsayici.replaceChildren();
  kapsayici.className = "sonuc-kutusu gizli";
}

export function urunKartlariniCiz(kapsayici, urunler, kurlar, sepeteEkleFn) {
  kapsayici.replaceChildren();

  for (const urun of urunler) {
    const kart = elemanOlustur("article", urun.stokta ? "urun-kart" : "urun-kart tukendi");

    const ust = elemanOlustur("div", "urun-ust");
    ust.appendChild(elemanOlustur("h3", "", urun.ad));

    const etiketler = elemanOlustur("div", "etiket-grup");
    if (urun.vejetaryen) {
      etiketler.appendChild(elemanOlustur("span", "etiket etiket-vej", "Vejetaryen"));
    }
    if (!urun.stokta) {
      etiketler.appendChild(elemanOlustur("span", "etiket etiket-tukendi", "Tükendi"));
    }
    ust.appendChild(etiketler);

    const kategori = elemanOlustur("p", "urun-kategori", kategoriEtiketiBul(urun.kategori));
    const aciklama = elemanOlustur("p", "urun-aciklama", urun.aciklama || "Açıklama eklenmemiş.");

    const alt = elemanOlustur("div", "urun-alt");
    alt.appendChild(elemanOlustur("p", "urun-fiyat", fiyatMetniOlustur(urun.fiyat, kurlar)));

    const ekleBtn = elemanOlustur("button", "ana-btn kucuk-btn", urun.stokta ? "Sepete ekle" : "Tükendi");
    ekleBtn.type = "button";
    ekleBtn.disabled = !urun.stokta;
    ekleBtn.addEventListener("click", () => sepeteEkleFn(urun.id));
    alt.appendChild(ekleBtn);

    kart.append(ust, kategori, aciklama, alt);
    kapsayici.appendChild(kart);
  }
}

export function sepetiCiz(kapsayici, toplamEleman, sepet, tumUrunler, islemler) {
  kapsayici.replaceChildren();

  if (sepet.length === 0) {
    kapsayici.appendChild(elemanOlustur("p", "kucuk-yazi", "Sepetiniz boş."));
    toplamEleman.textContent = "Bilgi amaçlı toplam: 0 TL";
    return;
  }

  let genelToplam = 0;

  for (const kalem of sepet) {
    const urun = tumUrunler.find((u) => u.id === kalem.urunId);
    const ad = urun ? urun.ad : `Ürün #${kalem.urunId}`;
    const birimFiyat = urun ? urun.fiyat : 0;
    const araToplam = birimFiyat * kalem.adet;
    genelToplam += araToplam;

    const satir = elemanOlustur("div", "sepet-satir");

    const bilgi = elemanOlustur("div", "sepet-bilgi");
    bilgi.appendChild(elemanOlustur("strong", "", ad));
    bilgi.appendChild(
      elemanOlustur("span", "kucuk-yazi", `${birimFiyat} TL x ${kalem.adet} = ${araToplam} TL`)
    );

    const kontroller = elemanOlustur("div", "sepet-kontroller");

    const azaltBtn = elemanOlustur("button", "ikincil-btn kucuk-btn", "-");
    azaltBtn.type = "button";
    azaltBtn.setAttribute("aria-label", `${ad} adedini azalt`);
    azaltBtn.addEventListener("click", () => islemler.azalt(kalem.urunId));

    const adetYazi = elemanOlustur("span", "sepet-adet", String(kalem.adet));

    const artirBtn = elemanOlustur("button", "ikincil-btn kucuk-btn", "+");
    artirBtn.type = "button";
    artirBtn.setAttribute("aria-label", `${ad} adedini artır`);
    artirBtn.addEventListener("click", () => islemler.artir(kalem.urunId));

    const cikarBtn = elemanOlustur("button", "sil-btn kucuk-btn", "Çıkar");
    cikarBtn.type = "button";
    cikarBtn.addEventListener("click", () => islemler.cikar(kalem.urunId));

    kontroller.append(azaltBtn, adetYazi, artirBtn, cikarBtn);
    satir.append(bilgi, kontroller);
    kapsayici.appendChild(satir);
  }

  toplamEleman.textContent = `Bilgi amaçlı toplam: ${genelToplam} TL`;
}

export function siparisOnayiniCiz(kapsayici, siparis) {
  kapsayici.replaceChildren();
  kapsayici.className = "sonuc-kutusu basari";

  kapsayici.appendChild(elemanOlustur("p", "mesaj-baslik", `Siparişiniz alındı (#${siparis.id})`));
  kapsayici.appendChild(elemanOlustur("p", "kucuk-yazi", `Masa No: ${siparis.masaNo}`));

  const durumSatir = elemanOlustur("p", "durum-satir");
  durumSatir.appendChild(
    elemanOlustur(
      "span",
      `etiket durum-${siparis.durum}`,
      DURUM_ETIKETLERI[siparis.durum] || siparis.durum
    )
  );
  kapsayici.appendChild(durumSatir);

  const liste = elemanOlustur("ul", "mesaj-liste");
  for (const kalem of siparis.kalemler) {
    liste.appendChild(
      elemanOlustur("li", "", `${kalem.ad} x${kalem.adet} (${kalem.birimFiyat} TL) = ${kalem.araToplam} TL`)
    );
  }
  kapsayici.appendChild(liste);
  kapsayici.appendChild(elemanOlustur("p", "mesaj-toplam", `Toplam: ${siparis.toplam} TL`));
}

export function siparisTakipCiz(kapsayici, siparis) {
  kapsayici.replaceChildren();
  kapsayici.className = "durum-alani";

  const kart = elemanOlustur("div", "takip-kart");

  const ust = elemanOlustur("div", "siparis-ust");
  ust.appendChild(elemanOlustur("strong", "", `Sipariş #${siparis.id} — Masa ${siparis.masaNo}`));
  ust.appendChild(
    elemanOlustur(
      "span",
      `etiket durum-${siparis.durum}`,
      DURUM_ETIKETLERI[siparis.durum] || siparis.durum
    )
  );

  const tarih = new Date(siparis.olusturmaTarihi).toLocaleString("tr-TR", {
    dateStyle: "short",
    timeStyle: "short"
  });
  const tarihYazi = elemanOlustur("p", "kucuk-yazi", `Oluşturma: ${tarih}`);

  const liste = elemanOlustur("ul", "mesaj-liste");
  for (const kalem of siparis.kalemler) {
    liste.appendChild(elemanOlustur("li", "", `${kalem.ad} x${kalem.adet} — ${kalem.araToplam} TL`));
  }

  const toplam = elemanOlustur("p", "mesaj-toplam", `Toplam: ${siparis.toplam} TL`);
  kart.append(ust, tarihYazi, liste, toplam);
  kapsayici.appendChild(kart);
}

export function istatistikleriCiz(kapsayici, veri) {
  kapsayici.replaceChildren();

  const kartlar = [
    { baslik: "Toplam Ürün", deger: String(veri.urunSayisi) },
    { baslik: "Ortalama Fiyat", deger: `${veri.ortalamaFiyat} TL` },
    { baslik: "Stokta Olmayan", deger: String(veri.stoktaOlmayan) }
  ];

  for (const kat of KATEGORILER) {
    const sayi = veri.kategoriler?.[kat.deger] ?? 0;
    kartlar.push({ baslik: kat.etiket, deger: String(sayi) });
  }

  for (const bilgi of kartlar) {
    const kart = elemanOlustur("div", "istatistik-kart");
    kart.appendChild(elemanOlustur("span", "istatistik-baslik", bilgi.baslik));
    kart.appendChild(elemanOlustur("strong", "istatistik-deger", bilgi.deger));
    kapsayici.appendChild(kart);
  }
}

export function yonetimUrunleriniCiz(kapsayici, urunler, islemler) {
  kapsayici.replaceChildren();

  for (const urun of urunler) {
    const satir = elemanOlustur("div", "yonetim-satir");

    const bilgi = elemanOlustur("div", "yonetim-bilgi");
    const baslikSatir = elemanOlustur("div", "etiket-grup");
    baslikSatir.appendChild(elemanOlustur("strong", "", urun.ad));
    baslikSatir.appendChild(
      elemanOlustur(
        "span",
        urun.stokta ? "etiket etiket-stok" : "etiket etiket-tukendi",
        urun.stokta ? "Stokta" : "Tükendi"
      )
    );
    bilgi.appendChild(baslikSatir);
    bilgi.appendChild(
      elemanOlustur("p", "kucuk-yazi", `${kategoriEtiketiBul(urun.kategori)} · ${urun.fiyat} TL`)
    );

    const butonlar = elemanOlustur("div", "buton-grup");
    const duzenleBtn = elemanOlustur("button", "ikincil-btn kucuk-btn", "Düzenle");
    duzenleBtn.type = "button";
    duzenleBtn.addEventListener("click", () => islemler.duzenle(urun));

    const silBtn = elemanOlustur("button", "sil-btn kucuk-btn", "Sil");
    silBtn.type = "button";
    silBtn.addEventListener("click", () => islemler.sil(urun, silBtn));

    butonlar.append(duzenleBtn, silBtn);
    satir.append(bilgi, butonlar);
    kapsayici.appendChild(satir);
  }
}

export function yonetimSiparisleriniCiz(kapsayici, siparisler, islemler) {
  kapsayici.replaceChildren();

  for (const siparis of siparisler) {
    const kart = elemanOlustur("article", "siparis-kart");

    const ust = elemanOlustur("div", "siparis-ust");
    ust.appendChild(elemanOlustur("strong", "", `Sipariş #${siparis.id}`));
    ust.appendChild(
      elemanOlustur(
        "span",
        `etiket durum-${siparis.durum}`,
        DURUM_ETIKETLERI[siparis.durum] || siparis.durum
      )
    );

    const saat = new Date(siparis.olusturmaTarihi).toLocaleString("tr-TR", {
      dateStyle: "short",
      timeStyle: "short"
    });
    const meta = elemanOlustur("p", "kucuk-yazi", `Masa ${siparis.masaNo} · ${saat}`);

    const liste = elemanOlustur("ul", "mesaj-liste");
    for (const kalem of siparis.kalemler) {
      liste.appendChild(elemanOlustur("li", "", `${kalem.ad} x${kalem.adet} — ${kalem.araToplam} TL`));
    }

    const toplam = elemanOlustur("p", "mesaj-toplam", `Toplam: ${siparis.toplam} TL`);
    kart.append(ust, meta, liste, toplam);

    if (siparis.durum !== "teslim-edildi") {
      const butonlar = elemanOlustur("div", "buton-grup");

      const sonrakiDurum = siparis.durum === "hazirlaniyor" ? "hazir" : "teslim-edildi";
      const sonrakiEtiket = siparis.durum === "hazirlaniyor" ? "Hazır" : "Teslim edildi";

      const ileriBtn = elemanOlustur("button", "ana-btn kucuk-btn", sonrakiEtiket);
      ileriBtn.type = "button";
      ileriBtn.addEventListener("click", () =>
        islemler.durumDegistir(siparis.id, sonrakiDurum, ileriBtn)
      );
      butonlar.appendChild(ileriBtn);

      if (siparis.durum === "hazirlaniyor") {
        const iptalBtn = elemanOlustur("button", "sil-btn kucuk-btn", "İptal et");
        iptalBtn.type = "button";
        iptalBtn.addEventListener("click", () => islemler.iptalEt(siparis.id, iptalBtn));
        butonlar.appendChild(iptalBtn);
      }

      kart.appendChild(butonlar);
    }

    kapsayici.appendChild(kart);
  }
}