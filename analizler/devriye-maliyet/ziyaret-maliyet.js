// Ataköy alanında çevre devriyesi: drone sayısına göre rota noktalarının gerçek ziyaret aralığı (24 saat, ilk 30 dk kurulum hariç) ve günlük maliyet.
// Kullanım: node ziyaret-maliyet.js <kompakt|devriye> <katman 0|1> <drone sayıları, virgülle>
// Örnek:    node ziyaret-maliyet.js kompakt 0 2,4,6,8,10,16,24,32
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', '..', 'uygulama', 'index.html'), 'utf8');
const Engine = new Function(html.match(/<script id="motor">([\s\S]*?)<\/script>/)[1] + '\nreturn Engine;')();
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'alan.json'), 'utf8'));
const presetId = process.argv[2] || 'kompakt', layering = process.argv[3] === '1';
const Ns = (process.argv[4] || '4,5,6,7,8,9,10,11,12').split(',').map(Number);
const WARM = 1800, PASS_M = 30, NPTS = 120;
const out = [];
for (const n of Ns) {
  const sp = Engine.PRESETS.find((p) => p.id === presetId).spec;
  const drones = Array.from({ length: n }, (_, i) => Object.assign({}, sp, { name: presetId + '-' + (i + 1), manualParcel: 0, manualHome: i % S.stations.length }));
  const r = Engine.planMission({ parcels: S.parcels, homes: S.homes, pois: [], obstacles: S.obstacles, drones, env: S.env, costs: S.costs, stations: S.stations, active: 0, defense: { enabled: false },
    security: S.security, mission: Object.assign({}, S.mission, { mode: 'perimeter', continuous: true, opsHours: 24, selection: 'manual', layering }) });
  if (r.error) { out.push({ n, error: r.error }); continue; }
  const pj = Engine.projector(r.origin[0], r.origin[1]);
  const ring = r.drones.find((d) => d.loops && d.loops.length).loops[0].map(pj.toXY);
  // halka üzerinde eşit aralıklı noktalar
  const cum = [0]; for (let i = 1; i < ring.length; i++) cum.push(cum[i - 1] + Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]));
  const L = cum[cum.length - 1], pts = [];
  for (let q = 0; q < NPTS; q++) { const s = q * L / NPTS; let i = 1; while (cum[i] < s) i++; const f = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); pts.push([ring[i - 1][0] + (ring[i][0] - ring[i - 1][0]) * f, ring[i - 1][1] + (ring[i][1] - ring[i - 1][1]) * f]); }
  const visits = pts.map(() => []);
  const H = 24 * 3600;
  for (const d of r.drones) {
    const tl = d.timeline; if (!tl || tl.length < 2) continue;
    const inside = pts.map(() => false);
    for (let k = 1; k < tl.length; k++) {
      const a = tl[k - 1], b = tl[k];
      if (!(a.z > 5 && b.z > 5)) { inside.fill(false); continue; }
      for (let t = Math.ceil(a.t); t < b.t && t <= H; t++) {
        const f = (t - a.t) / (b.t - a.t || 1), x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
        for (let q = 0; q < NPTS; q++) {
          const near = Math.hypot(x - pts[q][0], y - pts[q][1]) <= PASS_M;
          if (near && !inside[q]) visits[q].push(t);
          inside[q] = near;
        }
      }
    }
  }
  const gaps = [];
  let worst = 0;
  visits.forEach((v) => { v.sort((p, q) => p - q); const w = v.filter((t) => t >= WARM); for (let i = 1; i < w.length; i++) gaps.push(w[i] - w[i - 1]); if (w.length) worst = Math.max(worst, w[0] - WARM, H - w[w.length - 1]); });
  gaps.sort((p, q) => p - q);
  const pct = (p) => gaps[Math.min(gaps.length - 1, Math.floor(p * gaps.length))];
  const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const ok30 = gaps.filter((g) => g <= 30).length / gaps.length;
  const row = { n, onAir: +r.parcels[0].onStationMean.toFixed(2), v: +r.parcels[0].vPatrol.toFixed(1), ringKm: +(L / 1000).toFixed(2), alt: Math.round(r.drones[0].alt),
    gapMean: +mean.toFixed(1), gapP50: pct(0.5), gapP95: pct(0.95), gapMax: gaps[gaps.length - 1], ok30: +(ok30 * 100).toFixed(1),
    dailyTL: Math.round(r.totals.dailyTL), elecTL: Math.round(r.totals.dailyElecTL), wearTL: Math.round(r.totals.dailyWearTL), batCycles: +r.totals.batCycles.toFixed(1), kWh: +(r.totals.dailyWh / 1000).toFixed(2),
    crit: r.warnings.filter((w) => w.level === 'crit').map((w) => w.msg.slice(0, 60)) };
  out.push(row);
  console.error(JSON.stringify(row));
}
fs.writeFileSync(path.join(__dirname, 'sonuclar', `rev-${presetId}-L${layering ? 1 : 0}.json`), JSON.stringify(out, null, 1));
