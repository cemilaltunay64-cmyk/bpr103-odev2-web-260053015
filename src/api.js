import { API_ADRESI } from "./config.js";

async function istekGonder(yol, secenekler = {}) {
  const ayarlar = {
    method: secenekler.method || "GET",
    headers: { ...secenekler.headers }
  };

  if (secenekler.govde !== undefined) {
    ayarlar.headers["Content-Type"] = "application/json";
    ayarlar.body = JSON.stringify(secenekler.govde);
  }

  let cevap;
  try {
    cevap = await fetch(`${API_ADRESI}${yol}`, ayarlar);
  } catch {
    throw new Error("Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.");
  }

  if (cevap.status === 204) {
    return null;
  }

  let veri = null;
  try {
    veri = await cevap.json();
  } catch {
    veri = {};
  }

  if (!cevap.ok) {
    const hata = new Error(veri?.hata || "İstek başarısız oldu.");
    hata.durumKodu = cevap.status;
    hata.ayrintilar = veri?.ayrintilar || [];
    throw hata;
  }

  return veri;
}

export function urunYoluOlustur(filtreler = {}) {
  const parametreler = new URLSearchParams();

  if (filtreler.kategori) {
    parametreler.append("kategori", filtreler.kategori);
  }
  if (filtreler.ara && filtreler.ara.trim() !== "") {
    parametreler.append("ara", filtreler.ara.trim());
  }
  if (filtreler.vejetaryen) {
    parametreler.append("vejetaryen", "true");
  }
  if (filtreler.stokta) {
    parametreler.append("stokta", "true");
  }
  if (filtreler.sirala) {
    parametreler.append("sirala", filtreler.sirala);
  }

  const sorgu = parametreler.toString();
  return sorgu ? `/api/urunler?${sorgu}` : "/api/urunler";
}

export function urunleriGetir(filtreler = {}) {
  const yol = urunYoluOlustur(filtreler);
  return istekGonder(yol);
}

export function istatistikGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function urunEkle(urun) {
  return istekGonder("/api/urunler", { method: "POST", govde: urun });
}

export function urunGuncelle(id, urun) {
  return istekGonder(`/api/urunler/${id}`, { method: "PUT", govde: urun });
}

export function urunSil(id) {
  return istekGonder(`/api/urunler/${id}`, { method: "DELETE" });
}

export function siparisleriGetir(durum = "") {
  const parametreler = new URLSearchParams();
  if (durum) {
    parametreler.append("durum", durum);
  }
  const sorgu = parametreler.toString();
  const yol = sorgu ? `/api/siparisler?${sorgu}` : "/api/siparisler";
  return istekGonder(yol);
}

export function siparisGetir(id) {
  return istekGonder(`/api/siparisler/${id}`);
}

export function siparisOlustur(siparis) {
  return istekGonder("/api/siparisler", { method: "POST", govde: siparis });
}

export function siparisDurumGuncelle(id, durum) {
  return istekGonder(`/api/siparisler/${id}`, {
    method: "PUT",
    govde: { durum }
  });
}

export function siparisIptalEt(id) {
  return istekGonder(`/api/siparisler/${id}`, { method: "DELETE" });
}