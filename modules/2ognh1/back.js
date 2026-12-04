/* yuzuk-olcu-rehberi back.js — adımlar + çevre/çap/numara tablosu sunucuda basılır.
   numara = iç çevre (mm) − desing.numaraFark; çap = çevre / π (1 ondalık). Hesaplayıcı istemci tarafında aynı formülü kullanır. */
var yoL = json.lang || "tr";
var yoD = json.desing && typeof json.desing === "object" ? json.desing : {};

function yoEsc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
    .replace(/\{\{/g, "&#123;&#123;");
}
function yoT(v) { return yoEsc(wmPickLang(v, yoL)); }
function yoSet(k, val) { html = html.replace(new RegExp("\\{\\{" + k + "\\}\\}", "g"), function () { return val; }); }

var yoFark = Number(yoD.numaraFark);
if (!isFinite(yoFark)) { yoFark = 40; }
var yoMin = Math.max(30, Math.round(Number(yoD.minCevre) || 44));
var yoMax = Math.min(90, Math.round(Number(yoD.maxCevre) || 70));
if (yoMax < yoMin) { yoMax = yoMin; }
var yoFmt1 = new Intl.NumberFormat(yoL + "-u-nu-latn", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

var yoSteps = "";
(Array.isArray(yoD.steps) ? yoD.steps : []).forEach(function (s) { yoSteps += "<li>" + yoT(s) + "</li>"; });

var yoRows = "";
for (var c = yoMin; c <= yoMax; c++) {
  yoRows += '<tr data-yo-c="' + c + '"><th scope="row">' + (c - yoFark) + "</th><td>" + c + "</td><td>" + yoEsc(yoFmt1.format(c / Math.PI)) + "</td></tr>";
}

yoSet("yoSteps", yoSteps);
yoSet("yoRows", yoRows);
yoSet("yoFark", String(yoFark));
yoSet("yoMin", String(yoMin));
yoSet("yoMax", String(yoMax));
["title", "description", "stepsTitle", "calcTitle", "modeLabel", "modeCevre", "modeCap", "valueLabel", "calcButton", "resultFmt",
  "rangeText", "tableTitle", "colNumara", "colCevre", "colCap", "note"].forEach(function (k) { yoSet(k, yoT(yoD[k])); });
