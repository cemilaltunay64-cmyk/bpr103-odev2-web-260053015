import {
  istatistikGetir,
  urunleriGetir,
  urunEkle,
  urunGuncelle,
  urunSil,
  siparisleriGetir,
  siparisDurumGuncelle,
  siparisIptalEt
} from "./api.js";
import {
  durumMesajiGoster,
  listeMesajGoster,
  mesajGizle,
  istatistikleriCiz,
  yonetimUrunleriniCiz,
  yonetimSiparisleriniCiz
} from "./ekran.js";

const SIPARIS_FILTRELERI = [
  { deger: "", etiket: "Tümü" },
  { deger: "hazirlaniyor", etiket: "Hazırlanıyor" },
  { deger: "hazir", etiket: "Hazır" },
  { deger: "teslim-edildi", etiket: "Teslim edildi" }
];

export function yonetimBaslat(urunDegistiFn) {
  const istatistikYenileBtn = document.getElementById("istatistik-yenile-btn");
  const istatistikDurum = document.getElementById("istatistik-durum");
  const istatistikKartlari = document.getElementById("istatistik-kartlari");

  const urunFormBaslik = document.getElementById("urun-form-baslik");
  const urunFormMesaj = document.getElementById("urun-form-mesaj");
  const urunForm = document.getElementById("urun-form");
  const urunAdGirdi = document.getElementById("urun-ad");
  const urunKategoriSecim = document.getElementById("urun-kategori");
  const urunFiyatGirdi = document.getElementById("urun-fiyat");
  const urunAciklamaGirdi = document.getElementById("urun-aciklama");
  const urunVejetaryenKutu = document.getElementById("urun-vejetaryen");
  const urunStoktaKutu = document.getElementById("urun-stokta");
  const urunKaydetBtn = document.getElementById("urun-kaydet-btn");
  const urunVazgecBtn = document.getElementById("urun-vazgec-btn");

  const urunYenileBtn = document.getElementById("yonetim-urun-yenile-btn");
  const urunDurum = document.getElementById("yonetim-urun-durum");
  const urunListesi = document.getElementById("yonetim-urun-listesi");

  const siparisYenileBtn = document.getElementById("siparis-yenile-btn");
  const siparisFiltreButonlari = document.getElementById("siparis-filtre-butonlari");
  const siparisPanelDurum = document.getElementById("siparis-panel-durum");
  const siparisListesi = document.getElementById("siparis-listesi");

  let duzenlenenId = null;
  let seciliSiparisDurum = "";

  function formuSifirla(mesajiGizle = true) {
    duzenlenenId = null;
    urunFormBaslik.textContent = "Yeni Ürün Ekle";
    urunKaydetBtn.textContent = "Ekle";
    urunForm.reset();
    urunKategoriSecim.value = "kahve";
    urunVejetaryenKutu.checked = false;
    urunStoktaKutu.checked = true;
    if (mesajiGizle) {
      mesajGizle(urunFormMesaj);
    }
  }

  function formuDoldur(urun) {
    duzenlenenId = urun.id;
    urunFormBaslik.textContent = `Ürün Düzenle (#${urun.id})`;
    urunKaydetBtn.textContent = "Güncelle";
    urunAdGirdi.value = urun.ad;
    urunKategoriSecim.value = urun.kategori;
    urunFiyatGirdi.value = String(urun.fiyat);
    urunAciklamaGirdi.value = urun.aciklama;
    urunVejetaryenKutu.checked = Boolean(urun.vejetaryen);
    urunStoktaKutu.checked = Boolean(urun.stokta);
    mesajGizle(urunFormMesaj);
    urunForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function istatistikleriYukle(tetikleyenBtn = null) {
    durumMesajiGoster(istatistikDurum, "Yükleniyor...", "bilgi");
    istatistikKartlari.replaceChildren();
    if (tetikleyenBtn) {
      tetikleyenBtn.disabled = true;
    }

    try {
      const veri = await istatistikGetir();
      durumMesajiGoster(istatistikDurum, "");
      istatistikleriCiz(istatistikKartlari, veri);
    } catch (hata) {
      durumMesajiGoster(istatistikDurum, hata.message, "hata");
    } finally {
      if (tetikleyenBtn) {
        tetikleyenBtn.disabled = false;
      }
    }
  }

  async function urunleriYukle(tetikleyenBtn = null) {
    durumMesajiGoster(urunDurum, "Yükleniyor...", "bilgi");
    urunListesi.replaceChildren();
    if (tetikleyenBtn) {
      tetikleyenBtn.disabled = true;
    }

    try {
      const urunler = await urunleriGetir();
      if (urunler.length === 0) {
        durumMesajiGoster(urunDurum, "Henüz ürün yok.", "bilgi");
        return;
      }

      durumMesajiGoster(urunDurum, "");
      yonetimUrunleriniCiz(urunListesi, urunler, {
        duzenle: (urun) => formuDoldur(urun),
        sil: async (urun, silBtn) => {
          const onay = confirm(`"${urun.ad}" ürününü silmek istediğinize emin misiniz?`);
          if (!onay) return;

          silBtn.disabled = true;
          try {
            await urunSil(urun.id);
            if (duzenlenenId === urun.id) {
              formuSifirla(false);
            }
            listeMesajGoster(urunFormMesaj, `"${urun.ad}" silindi.`, [], "basari");
            await Promise.all([urunleriYukle(), istatistikleriYukle()]);
            urunDegistiFn();
          } catch (hata) {
            listeMesajGoster(urunFormMesaj, hata.message, hata.ayrintilar, "hata");
            silBtn.disabled = false;
          }
        }
      });
    } catch (hata) {
      durumMesajiGoster(urunDurum, hata.message, "hata");
    } finally {
      if (tetikleyenBtn) {
        tetikleyenBtn.disabled = false;
      }
    }
  }

  function siparisFiltreButonlariniGuncelle() {
    const butonlar = siparisFiltreButonlari.querySelectorAll(".siparis-filtre-btn");
    butonlar.forEach((btn) => {
      btn.classList.toggle("secili", btn.dataset.durum === seciliSiparisDurum);
    });
  }

  function siparisFiltreButonlariniKur() {
    siparisFiltreButonlari.replaceChildren();
    for (const filtre of SIPARIS_FILTRELERI) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "siparis-filtre-btn";
      btn.dataset.durum = filtre.deger;
      btn.textContent = filtre.etiket;
      btn.addEventListener("click", () => {
        seciliSiparisDurum = filtre.deger;
        siparisFiltreButonlariniGuncelle();
        siparisleriYukle(btn);
      });
      siparisFiltreButonlari.appendChild(btn);
    }
    siparisFiltreButonlariniGuncelle();
  }

  async function siparisleriYukle(tetikleyenBtn = null) {
    durumMesajiGoster(siparisPanelDurum, "Yükleniyor...", "bilgi");
    siparisListesi.replaceChildren();
    if (tetikleyenBtn) {
      tetikleyenBtn.disabled = true;
    }

    try {
      const siparisler = await siparisleriGetir(seciliSiparisDurum);
      if (siparisler.length === 0) {
        durumMesajiGoster(siparisPanelDurum, "Henüz sipariş yok.", "bilgi");
        return;
      }

      durumMesajiGoster(siparisPanelDurum, "");
      yonetimSiparisleriniCiz(siparisListesi, siparisler, {
        durumDegistir: async (id, yeniDurum, btn) => {
          btn.disabled = true;
          try {
            await siparisDurumGuncelle(id, yeniDurum);
            await siparisleriYukle();
          } catch (hata) {
            durumMesajiGoster(siparisPanelDurum, hata.message, "hata");
            btn.disabled = false;
          }
        },
        iptalEt: async (id, btn) => {
          const onay = confirm(`#${id} numaralı siparişi iptal etmek istediğinize emin misiniz?`);
          if (!onay) return;

          btn.disabled = true;
          try {
            await siparisIptalEt(id);
            await siparisleriYukle();
          } catch (hata) {
            durumMesajiGoster(siparisPanelDurum, hata.message, "hata");
            btn.disabled = false;
          }
        }
      });
    } catch (hata) {
      durumMesajiGoster(siparisPanelDurum, hata.message, "hata");
    } finally {
      if (tetikleyenBtn) {
        tetikleyenBtn.disabled = false;
      }
    }
  }

  urunForm.addEventListener("submit", async (olay) => {
    olay.preventDefault();
    urunKaydetBtn.disabled = true;

    const veri = {
      ad: urunAdGirdi.value,
      kategori: urunKategoriSecim.value,
      fiyat: Number(urunFiyatGirdi.value),
      aciklama: urunAciklamaGirdi.value,
      vejetaryen: urunVejetaryenKutu.checked,
      stokta: urunStoktaKutu.checked
    };

    try {
      if (duzenlenenId === null) {
        const eklenen = await urunEkle(veri);
        formuSifirla(false);
        listeMesajGoster(urunFormMesaj, `"${eklenen.ad}" eklendi.`, [], "basari");
      } else {
        const guncel = await urunGuncelle(duzenlenenId, veri);
        formuSifirla(false);
        listeMesajGoster(urunFormMesaj, `"${guncel.ad}" güncellendi.`, [], "basari");
      }

      await Promise.all([urunleriYukle(), istatistikleriYukle()]);
      urunDegistiFn();
    } catch (hata) {
      listeMesajGoster(urunFormMesaj, hata.message, hata.ayrintilar, "hata");
    } finally {
      urunKaydetBtn.disabled = false;
    }
  });

  urunVazgecBtn.addEventListener("click", () => {
    formuSifirla(true);
  });

  istatistikYenileBtn.addEventListener("click", () => istatistikleriYukle(istatistikYenileBtn));
  urunYenileBtn.addEventListener("click", () => urunleriYukle(urunYenileBtn));
  siparisYenileBtn.addEventListener("click", () => siparisleriYukle(siparisYenileBtn));

  siparisFiltreButonlariniKur();

  return {
    yukle: () => Promise.all([istatistikleriYukle(), urunleriYukle(), siparisleriYukle()])
  };
}