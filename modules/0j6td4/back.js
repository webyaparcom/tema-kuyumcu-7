/* kuyumcu-vitrin-galeri — vitrin camı galerisi (3 Ara 2026 · g-20261203-fbc1 · webyapar teması kuyumcu-7; D17: galeri-* şablonlarının kotası dolu).
   Asimetrik ızgara: ilk kare 2×2 büyük, diğerleri kare; her karede ayar damgası çipi ve alt yazı. Kareye tıklanınca yerel <dialog> büyütücü
   (önceki/sonraki, Esc, ok tuşları); JS yoksa kare tam boy görselin bağlantısıdır. Küçük görsel lazy, büyük görsel yalnız açılınca yüklenir.
   Veri: data = [{ img, imgKucuk, w, h, ad, damga }] (ad dil sözlüğü); desing: ust · baslik · metin · kapatAd · oncekiAd · sonrakiAd · buyutAd */
const P = "modulex-kvg";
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
const des = json.desing && typeof json.desing === "object" ? json.desing : {};
const t = (k) => pick(des[k]).trim();
const kareler = (Array.isArray(json.data) ? json.data : []).map((g) => ({
  img: medya(g.img), kucuk: medya(g.imgKucuk || g.img), w: parseInt(g.w, 10) || 1024, h: parseInt(g.h, 10) || 1024, ad: pick(g.ad).trim(), damga: pick(g.damga).trim()
})).filter((g) => g.img);
const baslik = t("baslik");
const govde = !kareler.length || !baslik ? "" : `<header class="${P}-bas">${t("ust") ? `<p class="${P}-ust">${esc(t("ust"))}</p>` : ""}<h2 class="${P}-baslik" id="${P}-{{id}}-b">${esc(baslik)}</h2>${t("metin") ? `<p class="${P}-metin">${esc(t("metin"))}</p>` : ""}</header>`
  + `<ul class="${P}-izgara" role="list">${kareler.map((g, i) => `<li class="${P}-kare${i === 0 ? ` ${P}-kare--buyuk` : ""}">`
    + `<a class="${P}-bag" href="${esc(g.img)}" data-kvg-ac="${i}" data-kvg-buyuk="${esc(g.img)}" data-kvg-ad="${esc(g.ad)}" data-kvg-w="${g.w}" data-kvg-h="${g.h}">`
    + `<img src="${esc(i === 0 ? g.img : g.kucuk)}" alt="${esc(g.ad)}" width="${i === 0 ? g.w : 480}" height="${i === 0 ? g.h : 480}" loading="lazy" decoding="async" />`
    + `<span class="${P}-alt">${g.damga ? `<span class="${P}-damga">${esc(g.damga)}</span>` : ""}<span class="${P}-ad">${esc(g.ad)}</span></span>`
    + `<span class="${P}-gizli">${esc(t("buyutAd"))}</span></a></li>`).join("")}</ul>`
  + `<dialog class="${P}-dialog" data-kvg-dialog aria-label="${esc(baslik)}"><figure class="${P}-fig"><img data-kvg-img alt="" />`
  + `<figcaption data-kvg-yazi></figcaption></figure>`
  + `<button type="button" class="${P}-dbtn ${P}-kapat" data-kvg-kapat aria-label="${esc(t("kapatAd"))}"><span class="material-symbols-outlined" aria-hidden="true">close</span></button>`
  + `<button type="button" class="${P}-dbtn ${P}-onceki" data-kvg-git="-1" aria-label="${esc(t("oncekiAd"))}"><span class="material-symbols-outlined mx-flip" aria-hidden="true">chevron_left</span></button>`
  + `<button type="button" class="${P}-dbtn ${P}-sonraki" data-kvg-git="1" aria-label="${esc(t("sonrakiAd"))}"><span class="material-symbols-outlined mx-flip" aria-hidden="true">chevron_right</span></button></dialog>`;
html = govde ? html.replaceAll("{{kvggovde}}", () => govde) : "";
