import confetti from "canvas-confetti";
import { KATEGORILER } from "./config.js";
import {
  urunYoluOlustur,
  urunleriGetir,
  siparisOlustur,
  siparisGetir
} from "./api.js";
import { kurlariGetir } from "./doviz.js";
import {
  durumMesajiGoster,
  listeMesajGoster,
  mesajGizle,
  urunKartlariniCiz,
  sepetiCiz,
  siparisOnayiniCiz,
  siparisTakipCiz
} from "./ekran.js";

const SEPET_ANAHTARI = "odev2-sepet";
const SON_SIPARIS_ANAHTARI = "odev2-sonSiparis";

function sepetiOku() {
  try {
    const ham = localStorage.getItem(SEPET_ANAHTARI);
    const veri = ham ? JSON.parse(ham) : [];
    return Array.isArray(veri) ? veri : [];
  } catch {
    return [];
  }
}

function sepetiKaydet(sepet) {
  localStorage.setItem(SEPET_ANAHTARI, JSON.stringify(sepet));
}

export function musteriBaslat() {
  const dovizBilgi = document.getElementById("doviz-bilgi");
  const dovizUyari = document.getElementById("doviz-uyari");
  const kategoriButonlari = document.getElementById("kategori-butonlari");
  const aramaForm = document.getElementById("arama-form");
  const aramaGirdi = document.getElementById("arama-girdi");
  const aramaBtn = document.getElementById("arama-btn");
  const vejetaryenKutu = document.getElementById("filtre-vejetaryen");
  const stoktaKutu = document.getElementById("filtre-stokta");
  const siralaArtanBtn = document.getElementById("sirala-artan-btn");
  const siralaAzalanBtn = document.getElementById("sirala-azalan-btn");
  const istekYolu = document.getElementById("istek-yolu");
  const menuDurum = document.getElementById("menu-durum");
  const urunListesi = document.getElementById("urun-listesi");

  const sepetListesi = document.getElementById("sepet-listesi");
  const sepetToplam = document.getElementById("sepet-toplam");
  const siparisForm = document.getElementById("siparis-form");
  const masaNoGirdi = document.getElementById("masa-no");
  const siparisGonderBtn = document.getElementById("siparis-gonder-btn");
  const siparisSonuc = document.getElementById("siparis-sonuc");

  const takipForm = document.getElementById("takip-form");
  const takipIdGirdi = document.getElementById("takip-id");
  const takipBtn = document.getElementById("takip-btn");
  const takipSonuc = document.getElementById("takip-sonuc");

  const durum = {
    tumUrunler: [],
    kurlar: null,
    sepet: sepetiOku(),
    filtreler: {
      kategori: "",
      ara: "",
      vejetaryen: false,
      stokta: false,
      sirala: ""
    }
  };

  function dovizAlaniGuncelle() {
    if (durum.kurlar) {
      dovizBilgi.textContent = `Kur tarihi: ${durum.kurlar.tarih}`;
      dovizUyari.textContent = "";
      dovizUyari.classList.add("gizli");
    } else {
      dovizBilgi.textContent = "";
      dovizUyari.textContent = "Döviz kurları şu an alınamıyor.";
      dovizUyari.classList.remove("gizli");
    }
  }

  function sepetiYenile() {
    sepetiCiz(sepetListesi, sepetToplam, durum.sepet, durum.tumUrunler, {
      artir: (urunId) => {
        const kalem = durum.sepet.find((k) => k.urunId === urunId);
        if (kalem) {
          kalem.adet += 1;
          sepetiKaydet(durum.sepet);
          sepetiYenile();
        }
      },
      azalt: (urunId) => {
        const indeks = durum.sepet.findIndex((k) => k.urunId === urunId);
        if (indeks === -1) return;
        if (durum.sepet[indeks].adet > 1) {
          durum.sepet[indeks].adet -= 1;
        } else {
          durum.sepet.splice(indeks, 1);
        }
        sepetiKaydet(durum.sepet);
        sepetiYenile();
      },
      cikar: (urunId) => {
        durum.sepet = durum.sepet.filter((k) => k.urunId !== urunId);
        sepetiKaydet(durum.sepet);
        sepetiYenile();
      }
    });
  }

  function sepeteEkle(urunId) {
    const mevcut = durum.sepet.find((k) => k.urunId === urunId);
    if (mevcut) {
      mevcut.adet += 1;
    } else {
      durum.sepet.push({ urunId, adet: 1 });
    }
    sepetiKaydet(durum.sepet);
    sepetiYenile();
  }

  function filtreButonlariniGuncelle() {
    const katBtnler = kategoriButonlari.querySelectorAll(".kategori-btn");
    katBtnler.forEach((btn) => {
      btn.classList.toggle("secili", btn.dataset.kategori === durum.filtreler.kategori);
    });
    siralaArtanBtn.classList.toggle("secili", durum.filtreler.sirala === "fiyat-artan");
    siralaAzalanBtn.classList.toggle("secili", durum.filtreler.sirala === "fiyat-azalan");
  }

  function kategoriButonlariniKur() {
    kategoriButonlari.replaceChildren();
    const secenekler = [{ deger: "", etiket: "Tümü" }, ...KATEGORILER];

    for (const secenek of secenekler) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "kategori-btn";
      btn.dataset.kategori = secenek.deger;
      btn.textContent = secenek.etiket;
      btn.addEventListener("click", () => {
        durum.filtreler.kategori = secenek.deger;
        filtreButonlariniGuncelle();
        menuyuGetir(btn);
      });
      kategoriButonlari.appendChild(btn);
    }

    filtreButonlariniGuncelle();
  }

  async function menuyuGetir(tetikleyenBtn = null) {
    const yol = urunYoluOlustur(durum.filtreler);
    istekYolu.textContent = `İstek: ${yol}`;
    durumMesajiGoster(menuDurum, "Yükleniyor...", "bilgi");
    urunListesi.replaceChildren();

    if (tetikleyenBtn) {
      tetikleyenBtn.disabled = true;
    }

    try {
      const urunler = await urunleriGetir(durum.filtreler);

      if (urunler.length === 0) {
        durumMesajiGoster(menuDurum, "Aradığınız özelliklerde ürün bulunamadı.", "bilgi");
        return;
      }

      durumMesajiGoster(menuDurum, "");
      urunKartlariniCiz(urunListesi, urunler, durum.kurlar, sepeteEkle);
    } catch (hata) {
      durumMesajiGoster(menuDurum, hata.message, "hata");
    } finally {
      if (tetikleyenBtn) {
        tetikleyenBtn.disabled = false;
      }
    }
  }

  async function ilkYukleme() {
    istekYolu.textContent = "İstek: /api/urunler";
    durumMesajiGoster(menuDurum, "Yükleniyor...", "bilgi");
    urunListesi.replaceChildren();

    try {
      const [urunler, kurlar] = await Promise.all([urunleriGetir(), kurlariGetir()]);
      durum.tumUrunler = urunler;
      durum.kurlar = kurlar;

      dovizAlaniGuncelle();
      sepetiYenile();

      if (urunler.length === 0) {
        durumMesajiGoster(menuDurum, "Aradığınız özelliklerde ürün bulunamadı.", "bilgi");
        return;
      }

      durumMesajiGoster(menuDurum, "");
      urunKartlariniCiz(urunListesi, urunler, durum.kurlar, sepeteEkle);
    } catch (hata) {
      durumMesajiGoster(menuDurum, hata.message, "hata");
    }
  }

  async function urunleriTazele() {
    try {
      const [tumUrunler, filtrelenmisUrunler] = await Promise.all([
        urunleriGetir(),
        urunleriGetir(durum.filtreler)
      ]);
      durum.tumUrunler = tumUrunler;
      sepetiYenile();

      istekYolu.textContent = `İstek: ${urunYoluOlustur(durum.filtreler)}`;
      if (filtrelenmisUrunler.length === 0) {
        urunListesi.replaceChildren();
        durumMesajiGoster(menuDurum, "Aradığınız özelliklerde ürün bulunamadı.", "bilgi");
        return;
      }

      durumMesajiGoster(menuDurum, "");
      urunKartlariniCiz(urunListesi, filtrelenmisUrunler, durum.kurlar, sepeteEkle);
    } catch (hata) {
      durumMesajiGoster(menuDurum, hata.message, "hata");
    }
  }

  aramaForm.addEventListener("submit", (olay) => {
    olay.preventDefault();
    durum.filtreler.ara = aramaGirdi.value;
    menuyuGetir(aramaBtn);
  });

  vejetaryenKutu.addEventListener("change", () => {
    durum.filtreler.vejetaryen = vejetaryenKutu.checked;
    menuyuGetir();
  });

  stoktaKutu.addEventListener("change", () => {
    durum.filtreler.stokta = stoktaKutu.checked;
    menuyuGetir();
  });

  siralaArtanBtn.addEventListener("click", () => {
    durum.filtreler.sirala = durum.filtreler.sirala === "fiyat-artan" ? "" : "fiyat-artan";
    filtreButonlariniGuncelle();
    menuyuGetir(siralaArtanBtn);
  });

  siralaAzalanBtn.addEventListener("click", () => {
    durum.filtreler.sirala = durum.filtreler.sirala === "fiyat-azalan" ? "" : "fiyat-azalan";
    filtreButonlariniGuncelle();
    menuyuGetir(siralaAzalanBtn);
  });

  siparisForm.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    siparisGonderBtn.disabled = true;
    listeMesajGoster(siparisSonuc, "Yükleniyor...", [], "basari");
    siparisSonuc.className = "sonuc-kutusu";

    const gonderilecek = {
      masaNo: Number(masaNoGirdi.value),
      kalemler: durum.sepet.map((k) => ({
        urunId: Number(k.urunId),
        adet: Number(k.adet)
      }))
    };

    try {
      const yeniSiparis = await siparisOlustur(gonderilecek);
      siparisOnayiniCiz(siparisSonuc, yeniSiparis);

      durum.sepet = [];
      sepetiKaydet(durum.sepet);
      sepetiYenile();

      localStorage.setItem(SON_SIPARIS_ANAHTARI, String(yeniSiparis.id));
      takipIdGirdi.value = String(yeniSiparis.id);
      masaNoGirdi.value = "";

      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 }
      });
    } catch (hata) {
      listeMesajGoster(siparisSonuc, hata.message, hata.ayrintilar, "hata");
    } finally {
      siparisGonderBtn.disabled = false;
    }
  });

  takipForm.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    const idMetni = takipIdGirdi.value.trim();

    if (idMetni === "") {
      durumMesajiGoster(takipSonuc, "Lütfen bir sipariş numarası girin.", "hata");
      return;
    }

    takipBtn.disabled = true;
    durumMesajiGoster(takipSonuc, "Yükleniyor...", "bilgi");

    try {
      const siparis = await siparisGetir(idMetni);
      siparisTakipCiz(takipSonuc, siparis);
    } catch (hata) {
      durumMesajiGoster(takipSonuc, hata.message, "hata");
    } finally {
      takipBtn.disabled = false;
    }
  });

  const sonSiparisId = localStorage.getItem(SON_SIPARIS_ANAHTARI);
  if (sonSiparisId) {
    takipIdGirdi.value = sonSiparisId;
  }

  mesajGizle(siparisSonuc);
  kategoriButonlariniKur();
  sepetiYenile();
  ilkYukleme();

  return {
    urunleriTazele
  };
}