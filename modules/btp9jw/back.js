/* kuyumcu-set-secici — düğün / nişan seti seçici (3 Ara 2026 · g-20261203-fbc1). Kaynak: eski yan sistem kuyumcu-set-secici.js (yalnız okundu).
   Tür çipleri (Tümü / Düğün / Nişan) → set kartı (radyo) → özet: setin parçaları onay kutusuyla (istemediğini çıkar), toplam gram,
   tahmini fiyat (işçilik hariç; pırlantalı parça «sorunuz» olarak ayrı sayılır) ve wa.me «bu seti sor» iletisi (parça listesi + toplam).
   Sunucu tüm set kartlarını ve İLK setin özetini basar (JS'siz okunur, WhatsApp bağlantısı çalışır); JS seçim değişince özeti yeniden kurar.
   Veri: data = { setler:[{ id, ad, tur:'dugun'|'nisan', aciklama, parcalar:[urunId] }], urunler:[{ id, ad, tur, ayar, gram, img, karat }] }
   desing: ust · baslik · metin · wa · waGoster · waDemo · firma · fiyat{…} · turlar{dugun,nisan} · waSet · randevuUrl · etiket{…} */
const P = "modulex-kss";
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
  if (/^(https?:)?\/\//i.test(s) || /^(mailto:|tel:|#)/i.test(s)) return s;
  return typeof wxLangInternalHref === "function" ? wxLangInternalHref(s) : s;
};
const dogru = (v, d) => (v === undefined || v === null || v === "") ? d : !(v === false || v === "false" || v === 0 || v === "0");
const des = json.desing && typeof json.desing === "object" ? json.desing : {};
const E = des.etiket && typeof des.etiket === "object" ? des.etiket : {};
const e = (k, y) => pick(E[k]).trim() || y || "";
const fmt = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (o[k] == null ? "" : String(o[k])));
const numLang = `${lang}-u-nu-latn`;
const sayiF = (n, h) => { try { return new Intl.NumberFormat(numLang, { maximumFractionDigits: h }).format(n); } catch (x) { return String(n); } };
const F = des.fiyat && typeof des.fiyat === "object" ? des.fiyat : {};
const SIKKE = { ceyrek: 1, yarim: 1, tam: 1, ata: 1 };
const tahmini = (u) => {
  const s = (k) => (typeof F[k] === "number" && isFinite(F[k]) ? F[k] : null);
  if (u.karat) return null;
  if (SIKKE[u.tur]) return s(u.tur);
  const g = Number(u.gram);
  if (!isFinite(g) || g <= 0) return null;
  const b = u.tur === "gram-altin" ? s("gram") : u.ayar === 24 ? s("has") : u.ayar === 22 ? s("ayar22") : u.ayar === 14 ? s("ayar14")
    : u.ayar === 18 ? (s("ayar18") ?? (s("has") != null ? s("has") * 0.75 : null)) : null;
  return b == null ? null : Math.round(b * g);
};
const veri = json.data && typeof json.data === "object" && !Array.isArray(json.data) ? json.data : {};
const urunler = (Array.isArray(veri.urunler) ? veri.urunler : []).map((u) => ({
  id: String(u.id || "").replace(/[^\w-]/g, ""), ad: pick(u.ad).trim(), tur: String(u.tur || ""), ayar: Number(u.ayar) || 0,
  gram: Number(u.gram) || 0, img: medya(u.img), karat: Number(u.karat) || 0
})).filter((u) => u.id && u.ad);
urunler.forEach((u) => { u.fiyat = tahmini(u); });
const dizin = {};
urunler.forEach((u) => { dizin[u.id] = u; });
const setler = (Array.isArray(veri.setler) ? veri.setler : []).map((s) => ({
  id: String(s.id || "").replace(/[^\w-]/g, ""), ad: pick(s.ad).trim(), tur: s.tur === "nisan" ? "nisan" : "dugun", aciklama: pick(s.aciklama).trim(),
  parcalar: (Array.isArray(s.parcalar) ? s.parcalar : []).map(String).filter((id) => dizin[id])
})).filter((s) => s.id && s.ad && s.parcalar.length);

const firma = pick(des.firma).trim();
const waNo = String(des.wa ?? "").replace(/\D/g, "");
const turAd = { dugun: pick((des.turlar || {}).dugun).trim() || "dugun", nisan: pick((des.turlar || {}).nisan).trim() || "nisan" };
const ayarYaz = (a) => fmt(e("ayarFmt", "{n}K"), { n: a });
const gramYaz = (g) => fmt(e("gramFmt", "{n} g"), { n: sayiF(g, 3) });
const toplamGram = (s) => Math.round(s.parcalar.reduce((t, id) => t + dizin[id].gram, 0) * 1000) / 1000;

const B = { ust: pick(des.ust).trim(), baslik: pick(des.baslik).trim(), metin: pick(des.metin).trim() };
const ikon = (ad) => `<span class="material-symbols-outlined" aria-hidden="true">${ad}</span>`;
const turlerVar = [...new Set(setler.map((s) => s.tur))];
const cipler = turlerVar.length > 1 ? `<div class="${P}-cipler" role="radiogroup" aria-label="${esc(e("turAria"))}">`
  + [["", e("tumu")], ...turlerVar.map((t) => [t, turAd[t]])].map((c, i) => `<label class="${P}-cip"><input type="radio" name="${P}-{{id}}-tur" value="${esc(c[0])}" data-kss-tur${i === 0 ? " checked" : ""} /><span>${esc(c[1])}</span></label>`).join("")
  + `</div>` : "";
const kartlar = `<ul class="${P}-setler" role="list">${setler.map((s, i) => `<li class="${P}-set" data-kss-set-li="${esc(s.tur)}"><label class="${P}-setkart">`
  + `<input type="radio" name="${P}-{{id}}-set" value="${esc(s.id)}" data-kss-set${i === 0 ? " checked" : ""} />`
  + `<span class="${P}-setust"><span class="${P}-settur">${esc(turAd[s.tur])}</span><span class="${P}-setsay">${esc(fmt(e("parcaSay", "{n}"), { n: s.parcalar.length }))}</span></span>`
  + `<span class="${P}-setad">${esc(s.ad)}</span>${s.aciklama ? `<span class="${P}-setacik">${esc(s.aciklama)}</span>` : ""}`
  + `<span class="${P}-setgram">${esc(gramYaz(toplamGram(s)))}</span></label></li>`).join("")}</ul>`;

const istemci = {
  firma, wa: waNo, waSet: pick(des.waSet), demo: dogru(des.waDemo, false) ? fmt(e("demoNo"), { no: pick(des.waGoster) }) : "",
  e: { parcalar: e("parcalar"), parca: e("parca"), toplamGram: e("toplamGram"), tahmini: e("tahminiFiyat"), pirlantaEk: e("pirlantaEk"), sorunuz: e("sorunuz"),
    waAd: e("waAd"), randevuAd: e("randevuAd"), not: e("not"), ayarFmt: e("ayarFmt", "{n}K"), gramFmt: e("gramFmt", "{n} g"), turAd },
  randevu: href(des.randevuUrl), lang: numLang,
  setler, urunler: urunler.map((u) => ({ id: u.id, ad: u.ad, ayar: u.ayar, gram: u.gram, img: u.img, fiyat: u.fiyat }))
};
/* Sunucu özeti — istemcideki ozet() ile aynı biçim (JS yokken ilk set) */
const para = (n) => { try { return new Intl.NumberFormat(numLang, { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n); } catch (x) { return `${Math.round(n)} TL`; } };
const ozetHtml = (s) => {
  const ps = s.parcalar.map((id) => dizin[id]);
  const gram = Math.round(ps.reduce((t, u) => t + u.gram, 0) * 1000) / 1000;
  const fiyat = ps.reduce((t, u) => t + (u.fiyat || 0), 0);
  const sor = ps.filter((u) => u.fiyat == null).length;
  const liste = ps.map((u, i) => `${i + 1}) ${u.ad} — ${ayarYaz(u.ayar)}, ${gramYaz(u.gram)} (${u.id})`).join("\n");
  const wa = waNo ? `https://wa.me/${waNo}?text=${encodeURIComponent(fmt(pick(des.waSet), { firma, set: s.ad, liste, gram: gramYaz(gram) }))}` : "";
  return `<h3 class="${P}-oad" tabindex="-1">${esc(s.ad)} <small>${esc(turAd[s.tur])}</small></h3>`
    + `<fieldset class="${P}-parcalar"><legend>${esc(e("parcalar"))}</legend><ul role="list">${ps.map((u) => `<li><label class="${P}-parca"><input type="checkbox" value="${esc(u.id)}" data-kss-parca checked />`
    + (u.img ? `<img src="${esc(u.img)}" alt="" width="56" height="56" loading="lazy" decoding="async" />` : "")
    + `<span class="${P}-pad">${esc(u.ad)}</span><span class="${P}-poz">${esc(ayarYaz(u.ayar))} · ${esc(gramYaz(u.gram))} · ${esc(u.fiyat == null ? e("sorunuz") : para(u.fiyat))}</span></label></li>`).join("")}</ul></fieldset>`
    + `<dl class="${P}-toplam" aria-live="polite" data-kss-toplam><div><dt>${esc(e("parca"))}</dt><dd>${ps.length} / ${ps.length}</dd></div><div><dt>${esc(e("toplamGram"))}</dt><dd>${esc(gramYaz(gram))}</dd></div>`
    + `<div><dt>${esc(e("tahminiFiyat"))}</dt><dd>${esc(para(fiyat))}${sor ? `<small>${esc(fmt(e("pirlantaEk"), { n: sor }))}</small>` : ""}</dd></div></dl>`
    + (e("not") ? `<p class="${P}-not">${esc(e("not"))}</p>` : "")
    + `<div class="${P}-eylem">${wa ? `<a class="${P}-btn ${P}-btn--wa" data-kss-wa href="${esc(wa)}" target="_blank" rel="noopener">${ikon("chat")}${esc(e("waAd"))}</a>` : ""}`
    + (istemci.randevu && e("randevuAd") ? `<a class="${P}-btn ${P}-btn--ikincil" href="${esc(istemci.randevu)}">${ikon("event")}${esc(e("randevuAd"))}</a>` : "") + `</div>`
    + (istemci.demo ? `<p class="${P}-demo">${esc(istemci.demo)}</p>` : "");
};
const veriJson = JSON.stringify(istemci).replace(/</g, "\\u003c").replace(/\{\{/g, "{\\u007b");
const govde = !B.baslik || !setler.length ? "" : `<header class="${P}-bas">${B.ust ? `<p class="${P}-ust">${esc(B.ust)}</p>` : ""}<h2 class="${P}-baslik" id="${P}-{{id}}-b">${esc(B.baslik)}</h2>${B.metin ? `<p class="${P}-metin">${esc(B.metin)}</p>` : ""}</header>`
  + `<div class="${P}-duzen"><div class="${P}-sol">${cipler}${kartlar}</div><div class="${P}-ozet" data-kss-ozet>${ozetHtml(setler[0])}</div></div>`
  + `<script type="application/json" data-kss-veri>${veriJson}</script>`;
html = govde ? html.replaceAll("{{kssgovde}}", () => govde) : "";
