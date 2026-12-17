// Tek şarj istasyonlu güncel düzende bir günlük (24 saat) drone uçuş maliyeti: çevre devriyesi ve 7/24 güvenlik.
// Girdi: ../devriye-maliyet/alan.json (alan, rüzgâr, maliyet ayarları) + uygulamanın varsayılan filosu + kalkış noktasının yanındaki tek istasyon.
// Kullanım: node gunluk-maliyet.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'uygulama', 'index.html'), 'utf8');
const Engine = new Function(html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1] + '\nreturn Engine;')();
const S = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'devriye-maliyet', 'alan.json'), 'utf8'));

const spec = (id) => Engine.PRESETS.find((p) => p.id === id).spec;
const FLEET = [['Kartal-1', 'kompakt'], ['Kartal-2', 'kompakt'], ['Kartal-3', 'kompakt'], ['Kartal-4', 'kompakt'], ['Doğan-1', 'devriye'], ['Doğan-2', 'devriye']];
const drones = FLEET.map(([name, p]) => Object.assign({ name, preset: p, enabled: true, manualParcel: 0, manualHome: 0 }, spec(p)));
const home = S.homes[0].ll;
const station = [home[0], home[1] + 15 / (111320 * Math.cos(home[0] * Math.PI / 180))]; // kalkış noktasının 15 m doğusu
const input = Object.assign({}, S, { drones, stations: [station], defense: { enabled: false } });
const C = S.costs, DAY = 86400;
const tlPerWh = (C.elecPrice / 1000) / (C.chargerEff / 100);
const wearPerCycle = C.batteryPrice / C.batteryCycles;

// Zaman çizelgesinden ilk 24 saatteki havada kalma süresi ve uçulan yol
function flown(tl) {
  let air = 0, dist = 0;
  for (let k = 1; k < (tl || []).length; k++) {
    const a = tl[k - 1], b = tl[k];
    if (a.t >= DAY) break;
    const f = b.t > DAY ? (DAY - a.t) / (b.t - a.t || 1) : 1;
    if (a.z > 0.5 || b.z > 0.5) {
      air += (Math.min(b.t, DAY) - a.t);
      dist += Math.hypot(b.x - a.x, b.y - a.y, (b.z || 0) - (a.z || 0)) * f;
    }
  }
  return { air, dist };
}

function rows(r, scale, energyOf) {
  return r.drones.filter((d) => !d.empty && d.used !== false).map((d) => {
    const wh = energyOf(d) * scale, cyc = wh / d.full, fl = flown(d.timeline);
    const air = fl.air * (r.windowSec >= DAY ? 1 : scale), km = fl.dist / 1000 * (r.windowSec >= DAY ? 1 : scale);
    return { name: d.name, tip: d.spec ? (FLEET.find((x) => x[0] === d.name) || [])[1] : '', airH: air / 3600, km, kWh: wh / 1000, cycles: cyc,
      elecTL: wh * tlPerWh, wearTL: cyc * wearPerCycle, totalTL: wh * tlPerWh + cyc * wearPerCycle };
  });
}

const out = {};
// 1) Çevre devriyesi, 24 saat sürekli gözlem, uygulamadaki otomatik drone seçimi
const per = Engine.planMission(Object.assign({}, input, { mission: Object.assign({}, S.mission, { mode: 'perimeter', continuous: true, opsHours: 24 }) }));
if (per.error) throw new Error(per.error);
out.perimeter = { totals: per.totals, revisitSec: per.totals.revisitSec, drones: rows(per, 1, (d) => d.contEnergyWh),
  warnings: per.warnings.map((w) => w.level + ': ' + w.msg) };
// 2) 7/24 güvenlik (benzetim penceresi 24 saat)
const sec = Engine.planSecurity(Object.assign({}, input, { mission: Object.assign({}, S.mission, { mode: 'security' }) }));
if (sec.error) throw new Error(sec.error);
out.security = { totals: sec.totals, coverage: sec.rep.coverage, k: sec.k, reserve: sec.reserve, revisitSec: sec.revisitSec,
  drones: rows(sec, DAY / sec.windowSec, (d) => d.energyWh), warnings: sec.warnings.map((w) => w.level + ': ' + w.msg) };

// Duyarlılık: batarya fiyatı ve ömrü, elektrik fiyatı
const sens = (T) => {
  const wh = T.dailyWh, cyc = T.batCycles, e = (p) => wh / 1000 / (C.chargerEff / 100) * p;
  return {
    'batarya 300 çevrim (temel)': T.dailyTL,
    'batarya 500 çevrim': e(C.elecPrice) + cyc * C.batteryPrice / 500,
    'batarya 800 çevrim': e(C.elecPrice) + cyc * C.batteryPrice / 800,
    'batarya fiyatı 7.000 TL': e(C.elecPrice) + cyc * 7000 / C.batteryCycles,
    'batarya fiyatı 12.000 TL': e(C.elecPrice) + cyc * 12000 / C.batteryCycles,
    'elektrik 2 katı': e(C.elecPrice * 2) + cyc * wearPerCycle,
  };
};
out.perimeter.sensitivity = sens(per.totals);
out.security.sensitivity = sens(sec.totals);
out.assumptions = { station, costs: C, env: S.env, wearPerCycle, tlPerKWh: tlPerWh * 1000 };

fs.mkdirSync(path.join(__dirname, 'sonuclar'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'sonuclar', 'gunluk-maliyet.json'), JSON.stringify(out, null, 1));

const f = (v, d = 0) => v.toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
for (const [key, title] of [['perimeter', 'ÇEVRE DEVRİYESİ (24 sa)'], ['security', '7/24 GÜVENLİK']]) {
  const o = out[key], T = o.totals;
  console.log(`\n== ${title}`);
  console.log('drone\tsaat\tkm\tkWh\tçevrim\telektrik\taşınma\ttoplam');
  let A = { airH: 0, km: 0 };
  o.drones.forEach((d) => { A.airH += d.airH; A.km += d.km; console.log([d.name, f(d.airH, 1), f(d.km, 0), f(d.kWh, 2), f(d.cycles, 1), f(d.elecTL, 1), f(d.wearTL, 0), f(d.totalTL, 0)].join('\t')); });
  console.log(['TOPLAM', f(A.airH, 1), f(A.km, 0), f(T.dailyWh / 1000, 2), f(T.batCycles, 1), f(T.dailyElecTL, 1), f(T.dailyWearTL, 0), f(T.dailyTL, 0)].join('\t'));
  console.log(`saatlik ${f(T.dailyTL / 24)} TL, uçuş saati başına ${f(T.dailyTL / A.airH)} TL, km başına ${f(T.dailyTL / A.km, 2)} TL, aylık ${f(T.dailyTL * 30)} TL, yıllık ${f(T.dailyTL * 365)} TL`);
  if (o.coverage != null) console.log(`kapsama %${f(o.coverage * 100, 1)}, ${o.k} devriye + ${o.reserve} yedek`);
  console.log(`ortalama tekrar ${f(o.revisitSec, 0)} sn`);
  Object.entries(o.sensitivity).forEach(([k, v]) => console.log(`  ${k}: ${f(v)} TL/gün`));
  o.warnings.filter((w) => w.startsWith('crit')).forEach((w) => console.log('  ' + w));
}
