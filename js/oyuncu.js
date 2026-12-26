// Oyuncu: yurume, kosu, comelme, ziplama, dayaniklilik, nefes, carpisma, cikan ses. Goruntuden bagimsiz, node'da sinanir
import { Vector3 } from 'three';
const kis = (x, a, b) => x < a ? a : x > b ? b : x;
export const HIZ = { yuru: 1.9, kos: 5.0, comel: .85, yorgun: 3.1 }, BOY = { ayak: 1.62, comel: 1.12 }, NEFES = 6.5, DAYAN = 7;
// duyulma yaricapi (m)
export const SES = { yuru: 10, kos: 24, comel: 2, inis: 13, solu: 9, tas: 24 };
export function oyuncuKur({ zemin, SU, agac, kutuk, sinir }) {
  const o = { p: new Vector3(), hv: new Vector3(), v: 0, yaw: 0, pitch: 0, boy: BOY.ayak, comuk: 0, yerde: true, vy: 0, dayan: 1, nefes: 1, tut: false, yorgun: 0, adimF: 0, cokus: 0, cokusV: 0, ses: 0, kos: 0, yat: 0, olay: [] };
  // ustune cikilabilen devrik govdeler
  const kutukAt = (x, z) => { let en = -99, itis = null; for (const q of kutuk) { const ex = q[2] - q[0], ez = q[3] - q[1], u = kis(((x - q[0]) * ex + (z - q[1]) * ez) / (ex * ex + ez * ez), 0, 1), dx = x - q[0] - ex * u, dz = z - q[1] - ez * u, d = Math.hypot(dx, dz) || 1e-3, r = q[4]; if (d < r + .3) { const ust = r > 1 ? 99 : zemin(q[0] + ex * u, q[1] + ez * u) + r * 1.7; if (ust > en) { en = ust; itis = { dx: dx / d, dz: dz / d, m: r + .3 - d }; } } } return { ust: en, itis }; };
  o.sifirla = (x, z, yaw = 0) => { o.p.set(x, zemin(x, z), z); o.hv.set(0, 0, 0); Object.assign(o, { yaw, pitch: 0, comuk: 0, boy: BOY.ayak, yerde: true, vy: 0, dayan: 1, nefes: 1, tut: false, yorgun: 0, cokus: 0, cokusV: 0, ses: 0, kos: 0, yat: 0 }); o.olay.length = 0; };
  // k: ileri, yan (-1..1), kos, comel, zipla, tut
  o.adim = (dt, k) => {
    o.olay.length = 0; const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n; for (let i = 0; i < n; i++) ilerle(h, k, i === 0);
    const v = Math.hypot(o.hv.x, o.hv.z), suda = o.yerde && zemin(o.p.x, o.p.z) < SU + .03, m = v < .12 ? 0 : o.comuk > .5 ? SES.comel * v / HIZ.comel : v <= HIZ.yuru ? SES.yuru * (v / HIZ.yuru) ** 1.6 : SES.yuru + (SES.kos - SES.yuru) * (v - HIZ.yuru) / (HIZ.kos - HIZ.yuru);
    let r = o.yerde ? m * (suda ? 1.35 : 1) : 0; for (const e of o.olay) if (e === 'inis') r = Math.max(r, SES.inis); else if (e === 'solu') r = Math.max(r, SES.solu); o.sesR = r; o.ses += (r - o.ses) * (1 - Math.exp(-dt * (r > o.ses ? 18 : 5))); };
  function ilerle(h, k, ilk) {
    // nefes: dolu 6.5 sn; biterse solur ve duyulur
    const tut = !!k.tut && o.yorgun <= 0 && o.nefes > 0; if (tut) { o.nefes = Math.max(0, o.nefes - h / NEFES); if (o.nefes === 0) { o.yorgun = 2.2; o.olay.push('solu'); } } else o.nefes = Math.min(1, o.nefes + h / (o.yorgun > 0 ? 8 : 3.5)); o.tut = tut; o.yorgun = Math.max(0, o.yorgun - h);
    let mx = k.yan || 0, mz = k.ileri || 0; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; }
    const isterKos = k.kos && mz > .1 && !k.comel; if (isterKos && l && !o.bitkin) { o.dayan = Math.max(0, o.dayan - h / DAYAN); if (!o.dayan) o.bitkin = true; } else { o.dayan = Math.min(1, o.dayan + h / 6 * (l ? .7 : 1)); if (o.dayan > .35) o.bitkin = false; }
    const hd = k.comel ? HIZ.comel : isterKos ? (o.bitkin ? HIZ.yorgun : HIZ.kos) : HIZ.yuru, hz = hd * (mz < 0 ? .75 : 1), c = Math.cos(o.yaw), s = Math.sin(o.yaw), hx = (-mx * c + mz * s) * hz, hy = (mx * s + mz * c) * hz;
    const ivme = !o.yerde ? 1.6 : l ? 9 : 13, a = 1 - Math.exp(-h * ivme); o.hv.x += (hx - o.hv.x) * a; o.hv.z += (hy - o.hv.z) * a; if (!l && Math.hypot(o.hv.x, o.hv.z) < .02) o.hv.x = o.hv.z = 0;
    const x0 = o.p.x, z0 = o.p.z; o.p.x += o.hv.x * h; o.p.z += o.hv.z * h;
    for (const q of agac) { const dx = o.p.x - q[0], dz = o.p.z - q[1], r = q[2] * 1.45 + .28; if (Math.abs(dx) < r && Math.abs(dz) < r) { const d = Math.hypot(dx, dz) || 1e-3; if (d < r) { o.p.x = q[0] + dx / d * r; o.p.z = q[1] + dz / d * r; } } }
    let kt = kutukAt(o.p.x, o.p.z); if (kt.itis && o.p.y < kt.ust - .22) { o.p.x += kt.itis.dx * kt.itis.m; o.p.z += kt.itis.dz * kt.itis.m; kt = { ust: -99 }; }
    o.p.x = kis(o.p.x, sinir[0], sinir[1]); o.p.z = kis(o.p.z, sinir[2], sinir[3]);
    // carpinca hiz da kesilsin: duvara yaslanip kosma sesi cikmasin
    const gx = (o.p.x - x0) / h, gz = (o.p.z - z0) / h, g = Math.hypot(gx, gz), v = Math.hypot(o.hv.x, o.hv.z); if (g < v * .98) { o.hv.x = gx; o.hv.z = gz; }
    const yer = Math.max(zemin(o.p.x, o.p.z), kt.ust > 50 ? -99 : kt.ust);
    if (o.yerde && ilk && k.zipla && o.comuk < .3) { o.vy = 4.3; o.yerde = false; o.dayan = Math.max(0, o.dayan - .08); }
    if (o.yerde) { if (o.p.y - yer > .4) o.yerde = false; else o.p.y += (yer - o.p.y) * (1 - Math.exp(-h * 16)); }
    if (!o.yerde) { o.vy -= 11.5 * h; o.p.y += o.vy * h; if (o.p.y <= yer && o.vy <= 0) { o.p.y = yer; o.yerde = true; o.cokusV -= Math.min(2.6, -o.vy * .42); o.olay.push('inis'); o.vy = 0; } }
    o.comuk += ((k.comel ? 1 : 0) - o.comuk) * (1 - Math.exp(-h * 9)); o.boy = BOY.ayak + (BOY.comel - BOY.ayak) * o.comuk;
    o.cokusV += (-150 * o.cokus - 17 * o.cokusV) * h; o.cokus += o.cokusV * h; // inis yayi
    const hizim = Math.hypot(o.hv.x, o.hv.z), e = o.adimF; if (o.yerde) o.adimF += hizim * h / (hizim > 2.6 ? 1.25 : o.comuk > .5 ? .55 : .78); if (Math.floor(e) !== Math.floor(o.adimF)) o.olay.push('adim');
    o.kos += (kis((hizim - HIZ.yuru) / (HIZ.kos - HIZ.yuru), 0, 1) - o.kos) * (1 - Math.exp(-h * 6)); o.yat += ((l ? -mx : 0) * Math.min(1, hizim / 2) - o.yat) * (1 - Math.exp(-h * 7));
  }
  return o;
}
