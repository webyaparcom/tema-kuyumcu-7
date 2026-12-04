/* kuyumcu-pirlanta-4c — pırlanta 4C rehberi + «taşımı yorumla» aracı (3 Ara 2026 · g-20261203-fbc1). Kaynak: eski yan sistem kuyumcu-rehber.js
   (yalnız 4C bölümü; yüzük ölçüsü mevcut body/yuzuk-olcu-rehberi modülünde). Dört kart: Karat (SVG boy karşılaştırması, ct → yaklaşık çap mm),
   Renk (D→M renk şeridi + gruplar), Berraklık (FL…I3 ölçeği), Kesim (ışık geri dönüş çubukları). Altta araç: karat · renk · berraklık · kesim →
   çap, 0–100 puan, sınıf ve öneri. Sunucu varsayılan seçimin yorumunu basar (JS'siz okunur); JS seçim değişince yorumu yeniden yazar.
   Formül: çap ≈ 6,5 mm × ∛ct (yuvarlak brilliant); puan = kesim %40 + renk %30 + berraklık %30.
   desing: ust · baslik · metin · kartlar{karat,renk,berraklik,kesim:{baslik,metin}} · renkGrup[{harf,ad}] · berraklik[{kod,puan,metin}] · kesim[{kod,puan,ad,metin}]
          · arac{…etiketler} · siniflar{ust,cokIyi,dengeli,ekonomik} · oneri{kesim,renk,berraklik,dengeli} · varsayilan{karat,renk,berraklik,kesim} · not */
const P = "modulex-k4c";
const lang = String(json.lang || "tr");
const pick = (v) => {
  if (v == null) return "";
  if (typeof v !== "object") return String(v);
  if (typeof wmPickLang === "function") { try { return wmPickLang(v, lang) || ""; } catch (e) { /* alt satır */ } }
  return String(v[lang] ?? Object.values(v)[0] ?? "");
};
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\{\{/g, "&#123;&#123;");
const fmt = (s, o) => String(s || "").replace(/\{(\w+)\}/g, (m, k) => (o[k] == null ? "" : String(o[k])));
const des = json.desing && typeof json.desing === "object" ? json.desing : {};
const numLang = `${lang}-u-nu-latn`;
const sayiF = (n, h) => { try { return new Intl.NumberFormat(numLang, { minimumFractionDigits: h, maximumFractionDigits: h }).format(n); } catch (x) { return n.toFixed(h); } };
const RENK = "DEFGHIJKLM".split("");
const renkGrup = (Array.isArray(des.renkGrup) ? des.renkGrup : []).map((g) => ({ harf: String(g.harf || ""), ad: pick(g.ad).trim() })).filter((g) => g.harf);
const BER = (Array.isArray(des.berraklik) ? des.berraklik : []).map((b) => ({ kod: String(b.kod || "").toUpperCase(), puan: Number(b.puan) || 0, metin: pick(b.metin).trim() })).filter((b) => b.kod);
const KES = (Array.isArray(des.kesim) ? des.kesim : []).map((k) => ({ kod: String(k.kod || ""), puan: Number(k.puan) || 0, ad: pick(k.ad).trim(), metin: pick(k.metin).trim() })).filter((k) => k.kod && k.ad);
const A = des.arac && typeof des.arac === "object" ? des.arac : {};
const a = (k) => pick(A[k]).trim();
const S = des.siniflar || {}, O = des.oneri || {};
const kart = (k) => (des.kartlar && des.kartlar[k]) || {};
const cap = (ct) => Math.round(6.5 * Math.cbrt(ct) * 10) / 10;

/* yorum — istemcideki yorum() ile aynı kural */
const yorum = (ct, renk, ber, kes) => {
  const ri = RENK.indexOf(renk), bi = BER.findIndex((b) => b.kod === ber), ki = KES.findIndex((k) => k.kod === kes);
  if (!(ct > 0) || ri < 0 || bi < 0 || ki < 0) return null;
  const kp = KES[ki].puan / Math.max(1, ...KES.map((k) => k.puan));
  const bp = BER[bi].puan / Math.max(1, ...BER.map((b) => b.puan));
  const puan = Math.round((kp * 0.4 + (1 - ri / (RENK.length - 1)) * 0.3 + bp * 0.3) * 100);
  const sinif = pick(puan >= 85 ? S.ust : puan >= 65 ? S.cokIyi : puan >= 45 ? S.dengeli : S.ekonomik);
  const oneri = pick(kp < 0.75 ? O.kesim : (bi <= 3 && ri <= 2) ? O.renk : BER[bi].puan <= 2 ? O.berraklik : O.dengeli);
  return { cap: cap(ct), puan, sinif, oneri };
};
const V = des.varsayilan || {};
const v0 = { karat: Number(V.karat) || 0.5, renk: String(V.renk || "G"), berraklik: String(V.berraklik || "VS2"), kesim: String(V.kesim || (KES[0] && KES[0].kod) || "") };
const y0 = yorum(v0.karat, v0.renk, v0.berraklik, v0.kesim);
const yorumH = (y, ct) => (!y ? "" : `<p class="${P}-ycap">${esc(fmt(a("capFmt"), { ct: sayiF(ct, 2), mm: sayiF(y.cap, 1) }))}</p>`
  + `<div class="${P}-ypuan"><span class="${P}-ysayi">${y.puan}</span><span class="${P}-ysinif">${esc(y.sinif)}</span></div>`
  + `<div class="${P}-yserit" aria-hidden="true"><span style="inline-size:${y.puan}%"></span></div>`
  + `<p class="${P}-yoneri">${esc(y.oneri)}</p>`);

const svgKarat = () => {
  const ornek = [0.25, 0.5, 1, 2];
  let x = 4;
  const ogeler = ornek.map((ct) => {
    /* yuva en az 56 birim: küçük taşlarda «0,25 ct» etiketleri çakışmasın */
    const d = cap(ct) * 5.2, r = d / 2, yuva = Math.max(d, 56), cx = x + yuva / 2;
    x += yuva + 8;
    return `<g><circle cx="${cx.toFixed(1)}" cy="62" r="${r.toFixed(1)}" class="${P}-tas" /><path d="M${(cx - r * 0.62).toFixed(1)} ${(62 - r * 0.3).toFixed(1)} L${cx.toFixed(1)} ${(62 + r * 0.7).toFixed(1)} L${(cx + r * 0.62).toFixed(1)} ${(62 - r * 0.3).toFixed(1)} Z" class="${P}-faset" />`
      + `<text x="${cx.toFixed(1)}" y="118" text-anchor="middle">${esc(sayiF(ct, ct < 1 ? 2 : 1))} ct</text><text x="${cx.toFixed(1)}" y="134" text-anchor="middle" class="${P}-mm">${esc(sayiF(cap(ct), 1))} mm</text></g>`;
  }).join("");
  return `<svg class="${P}-svg" viewBox="0 0 ${Math.ceil(x)} 140" role="img" aria-label="${esc(pick(kart("karat").baslik))}">${ogeler}</svg>`;
};
const renkSerit = `<ol class="${P}-renk" aria-label="D–M">${RENK.map((h, i) => `<li style="--k4c-t:${(i / 9 * 0.55).toFixed(3)}"><b>${h}</b></li>`).join("")}</ol>`
  + (renkGrup.length ? `<ul class="${P}-gruplar" role="list">${renkGrup.map((g) => `<li><b>${esc(g.harf)}</b> ${esc(g.ad)}</li>`).join("")}</ul>` : "");
const berOlcek = `<ol class="${P}-ber">${BER.map((b) => `<li title="${esc(b.metin)}"><b>${esc(b.kod)}</b><span>${esc(b.metin)}</span></li>`).join("")}</ol>`;
const kesCubuk = `<ul class="${P}-kes" role="list">${KES.map((k) => `<li><span class="${P}-kad">${esc(k.ad)}</span><span class="${P}-kbar" aria-hidden="true"><i style="inline-size:${Math.round(k.puan / Math.max(1, ...KES.map((x) => x.puan)) * 100)}%"></i></span><span class="${P}-kmet">${esc(k.metin)}</span></li>`).join("")}</ul>`;
const kartH = (k, harf, ic) => `<article class="${P}-kart"><p class="${P}-harf" aria-hidden="true">${harf}</p><h3>${esc(pick(kart(k).baslik))}</h3><p class="${P}-kmetin">${esc(pick(kart(k).metin))}</p>${ic}</article>`;
const secenek = (val, txt, s) => `<option value="${esc(val)}"${s ? " selected" : ""}>${esc(txt)}</option>`;
const arac = `<form class="${P}-arac" data-k4c-form aria-labelledby="${P}-{{id}}-a"><h3 id="${P}-{{id}}-a">${esc(a("baslik"))}</h3><p class="${P}-ametin">${esc(a("metin"))}</p>`
  + `<div class="${P}-alanlar"><div class="${P}-alan"><label for="${P}-{{id}}-ct">${esc(a("karat"))}</label><input id="${P}-{{id}}-ct" name="karat" type="number" inputmode="decimal" min="0.1" max="5" step="0.05" value="${v0.karat}" /></div>`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-r">${esc(a("renk"))}</label><select id="${P}-{{id}}-r" name="renk">${RENK.map((h) => secenek(h, h, h === v0.renk)).join("")}</select></div>`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-b">${esc(a("berraklik"))}</label><select id="${P}-{{id}}-b" name="berraklik">${BER.map((b) => secenek(b.kod, b.kod, b.kod === v0.berraklik)).join("")}</select></div>`
  + `<div class="${P}-alan"><label for="${P}-{{id}}-k">${esc(a("kesim"))}</label><select id="${P}-{{id}}-k" name="kesim">${KES.map((k) => secenek(k.kod, k.ad, k.kod === v0.kesim)).join("")}</select></div></div>`
  + `<div class="${P}-yorum" role="status" aria-live="polite" data-k4c-yorum>${yorumH(y0, v0.karat)}</div></form>`;

const istemci = { renk: RENK, ber: BER.map((b) => [b.kod, b.puan]), kes: KES.map((k) => [k.kod, k.puan]), capFmt: a("capFmt"), lang: numLang,
  s: { ust: pick(S.ust), cokIyi: pick(S.cokIyi), dengeli: pick(S.dengeli), ekonomik: pick(S.ekonomik) },
  o: { kesim: pick(O.kesim), renk: pick(O.renk), berraklik: pick(O.berraklik), dengeli: pick(O.dengeli) } };
const B = { ust: pick(des.ust).trim(), baslik: pick(des.baslik).trim(), metin: pick(des.metin).trim(), not: pick(des.not).trim() };
const govde = !B.baslik || !BER.length || !KES.length ? "" : `<header class="${P}-bas">${B.ust ? `<p class="${P}-ust">${esc(B.ust)}</p>` : ""}<h2 class="${P}-baslik" id="${P}-{{id}}-t">${esc(B.baslik)}</h2>${B.metin ? `<p class="${P}-metin">${esc(B.metin)}</p>` : ""}</header>`
  + `<div class="${P}-izgara">${kartH("karat", "C¹", svgKarat())}${kartH("renk", "C²", renkSerit)}${kartH("berraklik", "C³", berOlcek)}${kartH("kesim", "C⁴", kesCubuk)}</div>`
  + arac + (B.not ? `<p class="${P}-not">${esc(B.not)}</p>` : "")
  + `<script type="application/json" data-k4c-veri>${JSON.stringify(istemci).replace(/</g, "\\u003c").replace(/\{\{/g, "{\\u007b")}</script>`;
html = govde ? html.replaceAll("{{k4cgovde}}", () => govde) : "";
