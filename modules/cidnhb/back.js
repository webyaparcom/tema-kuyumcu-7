/* kuyumcu-vitrin-acilis — Kuyumcu vitrin açılışı (3 Ara 2026 · g-20261203-fbc1 · webyapar teması kuyumcu-7).
   Solda üst etiket, h1, metin, iki düğme (katalog + WhatsApp) ve güven çipleri; sağda büyük vitrin görseli (mobilde ayrı dikey kare,
   <picture>) ve üstüne binen üç ürünlük ayar damgalı kolaj. JS yok; LCP görseli eager + fetchpriority=high, kolaj lazy.
   Veri: desing (metinler dil sözlüğü): ust · baslik · metin · img · imgMobil · imgKucuk (srcset) · alt · cta_ad/cta_url · wa · waAd · waMetin · waNot
         · demoNot; data: { cipler:[{ikon, metin}], kolaj:[{img, ad, damga}] } */
const P = "modulex-kva";
const IMG_KOK = "/img/";
const pick = (v) => {
  if (v == null) return "";
  if (typeof v !== "object") return String(v);
  if (typeof wmPickLang === "function") { try { return wmPickLang(v, json.lang) || ""; } catch (e) { /* alt satır */ } }
  return String(v[json.lang] ?? Object.values(v)[0] ?? "");
};
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\{\{/g, "&#123;&#123;");
const medya = (v) => {
  const s = String(v ?? "").trim();
  if (!s || /^\s*(javascript|vbscript|file|data):/i.test(s)) return "";
  return s.startsWith("/") || /^https?:\/\//i.test(s) ? s : `${IMG_KOK}${s}`;
};
const href = (v) => {
  const s = String(v ?? "").trim();
  if (!s || /^\s*(javascript|vbscript|data):/i.test(s)) return "";
  if (/^(https?:)?\/\//i.test(s) || /^(mailto:|tel:|#)/i.test(s)) return s;
  return typeof wxLangInternalHref === "function" ? wxLangInternalHref(s) : s;
};
const ikonAd = (v) => String(v ?? "").trim().replace(/[^a-z0-9_]/gi, "");
const des = json.desing && typeof json.desing === "object" ? json.desing : {};
const veri = json.data && typeof json.data === "object" && !Array.isArray(json.data) ? json.data : {};
const t = (k) => pick(des[k]).trim();

const baslik = t("baslik");
const img = medya(des.img), imgMobil = medya(des.imgMobil), imgKucuk = medya(des.imgKucuk);
const alt = t("alt") || baslik;
const waNo = String(des.wa ?? "").replace(/\D/g, "");
const waUrl = waNo ? `https://wa.me/${waNo}?text=${encodeURIComponent(t("waMetin"))}` : "";

const ikon = (ad) => (ad ? `<span class="material-symbols-outlined" aria-hidden="true">${ad}</span>` : "");
const cta = [
  t("cta_ad") && href(des.cta_url) ? `<a class="${P}-btn" href="${esc(href(des.cta_url))}">${esc(t("cta_ad"))}${ikon("arrow_forward")}</a>` : "",
  waUrl && t("waAd") ? `<a class="${P}-btn ${P}-btn--wa" href="${esc(waUrl)}" target="_blank" rel="noopener">${ikon("chat")}${esc(t("waAd"))}</a>` : ""
].join("");
const cipler = (Array.isArray(veri.cipler) ? veri.cipler : []).map((c) => ({ ikon: ikonAd(c.ikon), metin: pick(c.metin).trim() })).filter((c) => c.metin);
const kolaj = (Array.isArray(veri.kolaj) ? veri.kolaj : []).slice(0, 3).map((k) => ({ img: medya(k.img), ad: pick(k.ad).trim(), damga: pick(k.damga).trim() })).filter((k) => k.img);

let sahne = "";
if (img) {
  const kaynaklar = (imgMobil ? `<source media="(max-width: 720px)" srcset="${esc(imgMobil)}" />` : "")
    + (imgKucuk ? `<source media="(max-width: 1100px)" srcset="${esc(imgKucuk)}" />` : "");
  sahne = `<div class="${P}-sahne"><picture>${kaynaklar}<img class="${P}-ana" src="${esc(img)}" alt="${esc(alt)}" width="1600" height="900" loading="eager" fetchpriority="high" decoding="async" /></picture>`
    + (kolaj.length ? `<ul class="${P}-kolaj" role="list">${kolaj.map((k) => `<li class="${P}-kare"><img src="${esc(k.img)}" alt="${esc(k.ad)}" width="480" height="480" loading="lazy" decoding="async" />${k.damga ? `<span class="${P}-damga">${esc(k.damga)}</span>` : ""}${k.ad ? `<span class="${P}-kad">${esc(k.ad)}</span>` : ""}</li>`).join("")}</ul>` : "")
    + `</div>`;
}

const govde = baslik ? `<div class="${P}-yazi">`
  + (t("ust") ? `<p class="${P}-ust">${esc(t("ust"))}</p>` : "")
  + `<h1 class="${P}-baslik" id="${P}-{{id}}-b">${esc(baslik)}</h1>`
  + (t("metin") ? `<p class="${P}-metin">${esc(t("metin"))}</p>` : "")
  + (cta ? `<div class="${P}-cta">${cta}</div>` : "")
  + (waUrl && t("waNot") ? `<p class="${P}-not">${esc(t("waNot"))}</p>` : "")
  + (cipler.length ? `<ul class="${P}-cipler" role="list">${cipler.map((c) => `<li>${ikon(c.ikon)}<span>${esc(c.metin)}</span></li>`).join("")}</ul>` : "")
  + (t("demoNot") ? `<p class="${P}-demo">${esc(t("demoNot"))}</p>` : "")
  + `</div>${sahne}` : "";

html = baslik ? html.replaceAll("{{kvagovde}}", () => govde) : "";
