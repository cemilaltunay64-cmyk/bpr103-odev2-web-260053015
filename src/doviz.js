const FRANKFURTER_ADRESI = "https://api.frankfurter.dev/v1/latest";

export async function kurlariGetir() {
  const parametreler = new URLSearchParams({
    base: "TRY",
    symbols: "EUR,USD"
  });

  try {
    const cevap = await fetch(`${FRANKFURTER_ADRESI}?${parametreler.toString()}`);
    if (!cevap.ok) {
      return null;
    }
    const veri = await cevap.json();
    if (!veri?.rates?.EUR || !veri?.rates?.USD) {
      return null;
    }
    return {
      tarih: veri.date,
      eur: veri.rates.EUR,
      usd: veri.rates.USD
    };
  } catch {
    return null;
  }
}