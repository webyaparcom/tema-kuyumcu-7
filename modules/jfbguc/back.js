/* kuyumcu-katalog-whatsapp — filtreli kuyumcu kataloğu + ürün detayı + WhatsApp «fiyat sor / sipariş» (3 Ara 2026 · g-20261203-fbc1).
   Kaynak: eski yan sistem kuyumcu-katalog.js (sil/20261203-205356-webmaker-yan-sistem, yalnız okundu) — saf yardımcılar (tahmini fiyat,
   süzgeç, wa.me iletisi) buraya taşındı; render webmaker motorunda, istemci kodu index.html'deki tek IIFE.
   Izgara + filtre + ilk ürünün detayı sunucuda TAM basılır (JS'siz gezilir, WhatsApp bağlantıları JS'siz çalışır); JS kartları gizler/sıralar,
   ?ayar=&tur=&gmin=&gmax=&sirala=&urun= ile URL'yi eşler, detayı değiştirir, adet girilince sipariş iletisini günceller.
   Veri: data = [{ id, ad, tur, ayar, gram, img, imgKucuk, aciklama, karat, renk, berraklik }] (ad/aciklama dil sözlüğü)
   desing: ust · baslik · metin · wa · waGoster · waDemo · firma · fiyat{has,ayar22,ayar18,ayar14,gram,ceyrek,yarim,tam,ata,gumus} · fiyatDemo
          · limit · filtre · detay · katalogUrl · tumuAd · turlar{tur:{dil}} · waFiyatSor · waSiparis · etiket{…} (tümü dil sözlüğü) */
const P = "modulex-kkw";
const IMG_KOK = "/img/";
const lang = String(json.lang || "tr");
const pick = (v) => {
  if (v == null) return "";
  if (typeof v !== "object") return String(v);
  if (typeof wmPickLang === "function") { try { return wmPickLang(v, lang) || ""; } catch (e) { /* alt satır */ } }
  return String(v[lang] ?? Object.values(v)[0] ?? "");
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
  if (/^(https?:)?\/\//i.test(s) || /^(mailto:|tel:|#|\?)/i.test(s)) return s;
  return typeof wxLangInternalHref === "function" ? wxLangInternalHref(s) : s;
};
const dogru = (v, d) => (v === undefined || v === null || v === "") ? d : !(v === false || v === "false" || v === 0 || v === "0");
const des = json.desing && typeof json.desing === "object" ? json.desing : {};
const E = des.etiket && typeof des.etiket === "object" ? des.etiket : {};
const e = (k, yedek) => pick(E[k]).trim() || yedek || "";
const fmt = (sablon, o) => String(sablon || "").replace(/\{(\w+)\}/g, (m, k) => (o[k] == null ? "" : String(o[k])));
const numLang = `${lang}-u-nu-latn`;
const sayiF = (n, h) => { try { return new Intl.NumberFormat(numLang, { maximumFractionDigits: h }).format(n); } catch (x) { return String(n); } };
const para = (n) => { try { return new Intl.NumberFormat(numLang, { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n); } catch (x) { return `${Math.round(n)} TL`; } };

const F = des.fiyat && typeof des.fiyat === "object" ? des.fiyat : {};
const SIKKE = { ceyrek: 1, yarim: 1, tam: 1, ata: 1 };
/* Tahmini fiyat (TRY, işçilik hariç): sikke → adet satış; pırlantalı → null («sorunuz»); altın → gram × ayarın gram satışı. */
const tahmini = (u) => {
  const s = (k) => (typeof F[k] === "number" && isFinite(F[k]) ? F[k] : null);
  if (u.karat) return null;
  if (SIKKE[u.tur]) return s(u.tur);
  const g = Number(u.gram);
  if (!isFinite(g) || g <= 0) return null;
  const birim = u.tur === "gram-altin" ? s("gram")
    : u.ayar === 24 ? s("has") : u.ayar === 22 ? s("ayar22") : u.ayar === 14 ? s("ayar14")
    : u.ayar === 18 ? (s("ayar18") ?? (s("has") != null ? s("has") * 0.75 : null))
    : u.ayar === 925 ? s("gumus") : null;
  return birim == null ? null : Math.round(birim * g);
};

const turAd = (t) => pick((des.turlar || {})[t]).trim() || t;
const ayarYaz = (a) => (a === 925 ? e("gumus925", "925") : fmt(e("ayarFmt", "{n}K"), { n: a }));
const gramYaz = (g) => fmt(e("gramFmt", "{n} g"), { n: sayiF(g, 3) });
const items = (Array.isArray(json.data) ? json.data : []).map((u) => ({
  id: String(u.id || "").replace(/[^\w-]/g, ""), ad: pick(u.ad).trim(), tur: String(u.tur || ""), turAd: turAd(String(u.tur || "")),
  ayar: Number(u.ayar) || 0, gram: Number(u.gram) || 0, img: medya(u.img), imgKucuk: medya(u.imgKucuk || u.img),
  aciklama: pick(u.aciklama).trim(), karat: Number(u.karat) || 0, renk: String(u.renk || ""), berraklik: String(u.berraklik || "")
})).filter((u) => u.id && u.ad);
items.forEach((u) => { u.fiyat = tahmini(u); });

const firma = pick(des.firma).trim();
const waNo = String(des.wa ?? "").replace(/\D/g, "");
const waGoster = pick(des.waGoster).trim();
const urunOzet = (u) => `${u.ad} — ${ayarYaz(u.ayar)}, ${gramYaz(u.gram)} (${u.id})`;
const waLink = (metin) => `https://wa.me/${waNo}?text=${encodeURIComponent(metin)}`;
const waSor = (u) => waLink(fmt(pick(des.waFiyatSor), { firma, urun: urunOzet(u) }));
const waSip = (u, adet) => waLink(fmt(pick(des.waSiparis), { firma, urun: urunOzet(u), adet: adet || 1 }));

const limit = Math.max(0, parseInt(des.limit, 10) || 0);
const filtreVar = dogru(des.filtre, true);
const detayVar = dogru(des.detay, true);
const katalogUrl = href(des.katalogUrl);
const gorunen = limit ? items.slice(0, limit) : items;
const ikon = (ad) => `<span class="material-symbols-outlined" aria-hidden="true">${ad}</span>`;
const fiyatH = (u) => (u.fiyat == null
  ? `<span class="${P}-sor">${esc(e("fiyatSorunuz", "—"))}</span>`
  : `<span class="${P}-tutar">${esc(para(u.fiyat))}</span><small>${esc(SIKKE[u.tur] ? e("tahmini") : e("iscilikHaric"))}</small>`);
const incHref = (u) => (detayVar ? `?urun=${encodeURIComponent(u.id)}#urun-detay` : `${katalogUrl || ""}?urun=${encodeURIComponent(u.id)}#urun-detay`);

const kart = (u) => `<li class="${P}-kart" data-kkw-kart="${esc(u.id)}" data-ayar="${u.ayar}" data-tur="${esc(u.tur)}" data-gram="${u.gram}">`
  + `<article class="${P}-kap"><div class="${P}-gorsel"><img src="${esc(u.imgKucuk)}" alt="${esc(u.ad)}" width="480" height="480" loading="lazy" decoding="async" />`
  + `<span class="${P}-damga">${esc(ayarYaz(u.ayar))}</span></div>`
  + `<div class="${P}-govde"><p class="${P}-etiket">${esc(u.turAd)} · ${esc(gramYaz(u.gram))}</p><h3 class="${P}-ad">${esc(u.ad)}</h3>`
  + `<p class="${P}-fiyat" data-kkw-fiyat="${esc(u.id)}">${fiyatH(u)}</p>`
  + `<div class="${P}-eylem"><a class="${P}-btn ${P}-btn--ikincil" href="${esc(incHref(u))}" data-kkw-incele="${esc(u.id)}">${esc(e("incele"))}<span class="${P}-gizli"> — ${esc(u.ad)}</span></a>`
  + (waNo ? `<a class="${P}-btn ${P}-btn--wa" href="${esc(waSor(u))}" target="_blank" rel="noopener">${ikon("chat")}${esc(e("fiyatSor"))}<span class="${P}-gizli"> — ${esc(u.ad)}</span></a>` : "")
  + `</div></div></article></li>`;

const nitelik = (u) => {
  const s = [[e("tur"), u.turAd], [e("ayar"), ayarYaz(u.ayar)], [e("gram"), gramYaz(u.gram)]];
  if (u.karat) s.push([e("karat", "ct"), `${sayiF(u.karat, 2)} ct`]);
  if (u.renk) s.push([e("renk"), u.renk]);
  if (u.berraklik) s.push([e("berraklik"), u.berraklik]);
  return s.map((x) => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join("");
};
const detayIc = (u) => (!u ? "" : `<div class="${P}-dkap" data-kkw-secili="${esc(u.id)}">`
  + `<img class="${P}-dimg" src="${esc(u.img)}" alt="${esc(u.ad)}" width="1024" height="1024" loading="lazy" decoding="async" />`
  + `<div class="${P}-dgovde"><p class="${P}-etiket">${esc(u.turAd)}</p><h3 class="${P}-dad" id="urun-detay-ad" tabindex="-1">${esc(u.ad)}</h3>`
  + (u.aciklama ? `<p class="${P}-aciklama">${esc(u.aciklama)}</p>` : "")
  + `<dl class="${P}-nitelik">${nitelik(u)}</dl><p class="${P}-fiyat ${P}-fiyat--buyuk">${fiyatH(u)}</p>`
  + (waNo ? `<div class="${P}-adet"><label for="${P}-{{id}}-adet">${esc(e("adet"))}</label><input id="${P}-{{id}}-adet" data-kkw-adet type="number" inputmode="numeric" min="1" max="99" value="1" /></div>`
    + `<div class="${P}-eylem"><a class="${P}-btn ${P}-btn--wa" href="${esc(waSor(u))}" target="_blank" rel="noopener">${ikon("chat")}${esc(e("fiyatSor"))}</a>`
    + `<a class="${P}-btn" data-kkw-siparis href="${esc(waSip(u, 1))}" target="_blank" rel="noopener">${ikon("shopping_bag")}${esc(e("siparis"))}</a></div>` : "")
  + (dogru(des.waDemo, false) && waGoster ? `<p class="${P}-demono">${esc(fmt(e("demoNo"), { no: waGoster }))}</p>` : "")
  + (e("fiyatNot") ? `<p class="${P}-not">${esc(e("fiyatNot"))}</p>` : "")
  + `<p><a class="${P}-geri" href="#${P}-{{id}}-b">${esc(e("geri"))}</a></p></div></div>`);

const secenek = (d, m, s) => `<option value="${esc(d)}"${s ? " selected" : ""}>${esc(m)}</option>`;
const turler = [...new Set(items.map((u) => u.tur))];
const ayarlar = [...new Set(items.map((u) => u.ayar))].sort((a, b) => b - a);
const gEn = items.length ? Math.floor(Math.min(...items.map((u) => u.gram))) : 0;
const gEc = items.length ? Math.ceil(Math.max(...items.map((u) => u.gram))) : 0;
const filtre = !filtreVar || !items.length ? "" : `<form class="${P}-filtre" data-kkw-form role="search" aria-label="${esc(e("filtreAria", e("baslik")))}">`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-ayar">${esc(e("ayar"))}</label><select id="${P}-{{id}}-ayar" name="ayar">${secenek("", e("tumu"), true)}${ayarlar.map((a) => secenek(a, ayarYaz(a))).join("")}</select></div>`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-tur">${esc(e("tur"))}</label><select id="${P}-{{id}}-tur" name="tur">${secenek("", e("tumu"), true)}${turler.map((t) => secenek(t, turAd(t))).join("")}</select></div>`
  + `<fieldset class="${P}-alan ${P}-gram"><legend>${esc(e("gramAralik"))}</legend>`
  + `<label class="${P}-gizli" for="${P}-{{id}}-gmin">${esc(e("gramMin"))}</label><input id="${P}-{{id}}-gmin" name="gmin" type="number" inputmode="decimal" step="0.5" min="0" max="${gEc}" placeholder="${gEn}" />`
  + `<span aria-hidden="true">–</span>`
  + `<label class="${P}-gizli" for="${P}-{{id}}-gmax">${esc(e("gramMax"))}</label><input id="${P}-{{id}}-gmax" name="gmax" type="number" inputmode="decimal" step="0.5" min="0" max="${gEc}" placeholder="${gEc}" /></fieldset>`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-sirala">${esc(e("sirala"))}</label><select id="${P}-{{id}}-sirala" name="sirala">`
  + secenek("onerilen", e("onerilen"), true) + secenek("gram-artan", e("gramArtan")) + secenek("gram-azalan", e("gramAzalan")) + secenek("fiyat-artan", e("fiyatArtan")) + `</select></div>`
  + `<button type="reset" class="${P}-btn ${P}-btn--ikincil ${P}-temizle">${ikon("restart_alt")}${esc(e("temizle"))}</button></form>`;

const B = { ust: pick(des.ust).trim(), baslik: pick(des.baslik).trim(), metin: pick(des.metin).trim() };
const rozet = dogru(des.fiyatDemo, false) && e("demoRozet") ? `<span class="${P}-rozet">${esc(e("demoRozet"))}</span>` : "";
const istemci = { fiyatSorunuz: e("fiyatSorunuz", "—"), sayac: e("sayac", "{n}") };
const veriJson = JSON.stringify({
  firma, wa: waNo, waSor: pick(des.waFiyatSor), waSip: pick(des.waSiparis),
  urunler: items.map((u) => ({ id: u.id, ad: u.ad, ozet: urunOzet(u), tur: u.tur, ayar: u.ayar, gram: u.gram, fiyat: u.fiyat })), e: istemci
}).replace(/</g, "\\u003c").replace(/\{\{/g, "{\\u007b");

const govde = !items.length || !B.baslik ? "" : `<header class="${P}-bas"><div>`
  + (B.ust ? `<p class="${P}-ust">${esc(B.ust)}</p>` : "")
  + `<h2 class="${P}-baslik" id="${P}-{{id}}-b">${esc(B.baslik)}</h2>${B.metin ? `<p class="${P}-metin">${esc(B.metin)}</p>` : ""}</div>${rozet}</header>`
  + filtre
  + (filtreVar ? `<p class="${P}-sayac" aria-live="polite" data-kkw-sayac>${esc(fmt(e("sayac", "{n}"), { n: gorunen.length }))}</p>` : "")
  + `<ul class="${P}-izgara" role="list" data-kkw-izgara>${gorunen.map(kart).join("")}</ul>`
  + (filtreVar ? `<p class="${P}-bos" data-kkw-bos hidden>${esc(e("bos"))}</p>` : "")
  + (limit && katalogUrl && e("tumuAd") ? `<p class="${P}-tumu"><a class="${P}-btn" href="${esc(katalogUrl)}">${esc(fmt(e("tumuAd"), { n: items.length }))}${ikon("arrow_forward")}</a></p>` : "")
  + (detayVar ? `<section class="${P}-detay" id="urun-detay" aria-labelledby="${P}-{{id}}-db"><h2 class="${P}-dbaslik" id="${P}-{{id}}-db">${esc(e("detayBaslik"))}</h2><div data-kkw-detay>${detayIc(items[0])}</div></section>` : "")
  + `<script type="application/json" data-kkw-veri>${veriJson}</script>`
  + (detayVar ? `<template data-kkw-sablon>${items.map((u) => `<div data-kkw-d="${esc(u.id)}">${detayIc(u)}</div>`).join("")}</template>` : "");

html = govde ? html.replaceAll("{{kkwgovde}}", () => govde) : "";
