import "./style.css";
import { musteriBaslat } from "./musteri.js";
import { yonetimBaslat } from "./yonetim.js";

const SEKME_ANAHTARI = "odev2-sekme";
console.log("BPR103 Ödev 2 | Cemil Altunay | 260053015");

const musteriBtn = document.getElementById("sekme-musteri-btn");
const yonetimBtn = document.getElementById("sekme-yonetim-btn");
const bolumMusteri = document.getElementById("bolum-musteri");
const bolumYonetim = document.getElementById("bolum-yonetim");

let menuGuncellemeGerekli = false;

const musteri = musteriBaslat();
const yonetim = yonetimBaslat(() => {
  menuGuncellemeGerekli = true;
});

function sekmeGoster(sekme) {
  const musteriMi = sekme !== "yonetim";

  musteriBtn.classList.toggle("secili", musteriMi);
  yonetimBtn.classList.toggle("secili", !musteriMi);
  bolumMusteri.classList.toggle("gizli", !musteriMi);
  bolumYonetim.classList.toggle("gizli", musteriMi);

  localStorage.setItem(SEKME_ANAHTARI, musteriMi ? "musteri" : "yonetim");

  if (!musteriMi) {
    yonetim.yukle();
  } else if (menuGuncellemeGerekli) {
    menuGuncellemeGerekli = false;
    musteri.urunleriTazele();
  }
}

musteriBtn.addEventListener("click", () => sekmeGoster("musteri"));
yonetimBtn.addEventListener("click", () => sekmeGoster("yonetim"));

const kayitliSekme = localStorage.getItem(SEKME_ANAHTARI) || "musteri";
sekmeGoster(kayitliSekme);