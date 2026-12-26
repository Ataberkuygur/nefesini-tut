// Avcinin akli: gorur (aci, uzaklik, arada agac var mi), duyar (yaricap), kovalar, izini surer, comelmis avi koklar.
// gez -> dinle -> gel -> ara -> gez | gordu: bagir -> kov -> kap | yakinda comelmis av: yanas -> kokla -> gec
import { yolBul } from './yolbul.js';
const kis = (x, a, b) => x < a ? a : x > b ? b : x, S = (x, a, b) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, aci = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
export const DUR = 4.55, KAP_HIZ = .16, KAP_SN = .56, NEFES_ARA = [2.5, 6.4]; // durma uzakligi, koklarken yakalatan hiz, nefesin tutulacagi sure
export const TOP_HIZ = 4.75;
export function avciKur({ P, oy, agac, kutuk = [], egrelti = [], sinir, bak, rs = Math.random }) {
  const A = { hal: 'gez', t: 0, iz: { x: 0, z: 0 }, hed: { x: 0, z: 0 }, sus: 0, fark: 0, yakin: 0, fov: 0, gorur: false, gormedi: 0, supe: 0, dur: 0, uyari: 0 }, Y = A.yol = yolBul({ agac, kutuk, sinir }); let yenile = 0, adim = 0, gezH = null, sikis = 0;
  const gec = h => { if (h !== A.hal) { A.hal = h; A.t = 0; yenile = 0; } };
  A.basla = () => { Object.assign(A, { hal: 'gez', t: 0, sus: 0, fark: 0, yakin: 0, fov: 0, gorur: false, gormedi: 0, supe: 0, uyari: 0 }); gezH = null; yenile = 0; adim = 0; sikis = 0; };
  const arada = comuk => { const ax = P.bas.x + Math.sin(P.yon) * 2.6, az = P.bas.z + Math.cos(P.yon) * 2.6, bx = oy.p.x - ax, bz = oy.p.z - az, L2 = bx * bx + bz * bz || 1, kes = (x, z, r) => { const u = ((x - ax) * bx + (z - az) * bz) / L2; return u > .04 && u < .97 && Math.hypot(ax + bx * u - x, az + bz * u - z) < r; }; for (const a of agac) if (kes(a[0], a[1], a[2] * 1.15)) return true; if (comuk) for (const q of kutuk) for (let i = 0; i <= 12; i++) if (kes(q[0] + (q[2] - q[0]) * i / 12, q[1] + (q[3] - q[1]) * i / 12, q[4] + .1)) return true; return false; };
  const ortude = () => { let n = 0; for (const e of egrelti) if (Math.abs(e[0] - oy.p.x) < 1.3 && Math.abs(e[1] - oy.p.z) < 1.3) n++; return Math.min(1, n / 2); };
  // gorus uzakligi: kosan 30, yuruyen 21, ayakta duran 15, comelip ilerleyen 9, comelip duran 3.5 m; egrelti icinde comelmek yariya indirir
  A.gorus = () => { const v = Math.hypot(oy.hv.x, oy.hv.z), c = oy.comuk; return (c > .5 ? (v > .25 ? 9 : 3.5) * (1 - .5 * ortude()) : v > 2.6 ? 30 : v > .4 ? 21 : 15) * (A.hal === 'kov' ? 1.25 : 1); };
  // bir ses: yaricap icinde ise iz olur
  A.duy = (x, z, r) => { if (A.sus > 0 || !(r > 0) || ['kap', 'bagir', 'kokla'].includes(A.hal)) return false; const u = Math.hypot(P.bas.x - x, P.bas.z - z); if (u > r) return false; if (A.hal === 'kov' && A.gorur) return false; A.iz.x = x; A.iz.z = z; A.uyari = 1; if (A.hal === 'gez' || A.hal === 'gec' || A.hal === 'ara') gec('dinle'); else if (A.hal === 'kov') A.gormedi = Math.min(A.gormedi, 1); return true; };
  const rast = (mx, mz, a, b, on = null) => { let en = null, ep = 1e9; for (let i = 0; i < 24; i++) { const f = rs() * 6.283, r = a + (b - a) * rs(), x = mx + Math.sin(f) * r, z = mz + Math.cos(f) * r; if (x < sinir[0] + 1 || x > sinir[1] - 1 || z < sinir[2] + 1 || z > sinir[3] - 1 || !Y.acik(x, z)) continue; const d = Math.abs(aci(Math.atan2(x - P.bas.x, z - P.bas.z) - P.yon)), p = (on ? d * 2 : d * .6) - Math.min(3, Y.bos(x, z)) * .3 + rs(); if (p < ep) { ep = p; en = { x, z }; } } return en || { x: mx, z: mz }; };
  A.adim = dt => {
    const b = P.bas, dx = oy.p.x - b.x, dz = oy.p.z - b.z, ku = Math.hypot(dx, dz), v = Math.hypot(oy.hv.x, oy.hv.z), sf = aci(Math.atan2(dx, dz) - P.yon), comuk = oy.comuk > .5; A.t += dt; A.sus = Math.max(0, A.sus - dt); A.uyari = Math.max(0, A.uyari - dt * .4); A.uzak = ku;
    A.duy(oy.p.x, oy.p.z, oy.sesR || 0);
    // gorme
    const gR = A.gorus(), bas = aci(sf - P.kafaYaw * .8), kor = ['kap', 'kokla', 'bagir'].includes(A.hal) || (A.sus > 0 && comuk); A.gorur = !kor && ku < gR && (Math.abs(bas) < (A.hal === 'kov' ? 1.5 : 1.08) || ku < 3) && !arada(comuk);
    if (A.gorur) A.fark = Math.min(1, A.fark + dt * (.22 + 2.1 * (1 - ku / gR) ** 1.3) * (v > 2.6 ? 1.5 : comuk ? .6 : 1)); else if (A.hal !== 'kov') A.fark = Math.max(0, A.fark - dt * .28);
    if (A.gorur) { A.iz.x = oy.p.x; A.iz.z = oy.p.z; }
    if (ku < 1.9 && !kor) A.fark = 1; // govdeye degdi
    const izU = Math.hypot(A.iz.x - b.x, A.iz.z - b.z); let hx = b.x + Math.sin(P.yon) * 4, hz = b.z + Math.cos(P.yon) * 4, hizH = 0, git = null, dogru = false;
    if (['gez', 'dinle', 'gel', 'ara', 'gec', 'yanas'].includes(A.hal)) {
      if (A.fark >= 1) gec('bagir');
      else if (A.gorur && A.fark > .3 && ['gez', 'gec', 'ara'].includes(A.hal)) gec('dinle');
      else if (['gez', 'gel', 'ara'].includes(A.hal) && A.sus <= 0 && comuk && ku < 7.5 && Math.abs(sf) < 1.25 && !arada(false)) gec('yanas'); }
    switch (A.hal) {
      case 'gez': // oyuncunun cevresinde dolanir: uzaksa yaklasir, yakinsa gecip gider
        if (!gezH || Math.hypot(gezH.x - b.x, gezH.z - b.z) < 3.5 || A.t > 40) { gezH = ku > 15 ? rast(oy.p.x, oy.p.z, 5, 11) : rast(b.x, b.z, 9, 20); A.t = 0; } git = gezH; hizH = 1.45; break;
      case 'dinle': hizH = Math.abs(aci(Math.atan2(A.iz.x - b.x, A.iz.z - b.z) - P.yon)) > .9 ? .7 : 0; git = A.iz; dogru = true; if (A.t > 1.3) gec('gel'); break;
      case 'gel': git = A.iz; hizH = 2.3; if (izU < 5.2 || A.t > 22 || (Y.uzak(b.x, b.z) < 2.2 && A.t > 1)) { adim = 3; gezH = null; gec('ara'); } break;
      case 'ara': if (!gezH || Math.hypot(gezH.x - b.x, gezH.z - b.z) < 3 || A.t > 7) { if (adim-- <= 0) { gezH = null; gec('gez'); break; } gezH = rast(A.iz.x, A.iz.z, 3, 9); A.t = 0; } git = gezH; hizH = 1.5; break;
      case 'yanas': { const kal = ku - DUR; git = { x: oy.p.x - .55 * Math.cos(P.yon), z: oy.p.z + .55 * Math.sin(P.yon) }; dogru = ku < 8; hizH = kal < .05 ? 0 : 1.55 * Math.min(1, kal / 1.7 + .12); if (!comuk && v > .3) A.fark = Math.min(1, A.fark + dt * 1.2); if (ku > 10) { A.iz.x = oy.p.x; A.iz.z = oy.p.z; gec('gel'); } else if (hizH === 0 && P.hiz < .14) { A.supe = 0; gec('kokla'); } else if (A.t > 14) { A.sus = 8; gezH = null; gec('gez'); } break; }
      case 'kokla': git = { x: oy.p.x - .55 * Math.cos(P.yon), z: oy.p.z + .55 * Math.sin(P.yon) }; dogru = true; if (ku > 7) { A.fark = 1; gec('bagir'); break; } if (A.t > NEFES_ARA[0] && A.t < NEFES_ARA[1] && !oy.tut) A.supe += dt; if (A.t > .8 && (v > KAP_HIZ || !comuk || A.supe > .85)) gec('kap'); else if (A.t > 8.3) { A.sus = 9; A.fark = 0; gezH = rast(b.x, b.z, 14, 26, true); gec('gec'); } break;
      case 'gec': git = gezH; hizH = 1.6; if (A.t > 14 || !gezH || Math.hypot(gezH.x - b.x, gezH.z - b.z) < 3.5) { gezH = null; gec('gez'); } break;
      case 'bagir': git = oy.p; dogru = true; hizH = Math.abs(sf) > .5 ? .8 : 0; if (A.t > 1.25) { A.gormedi = 0; gec('kov'); } break;
      case 'kov': git = A.iz; hizH = TOP_HIZ - 1.5 * S(A.t, 9, 14); // uzun kovalamada yorulur
        dogru = A.gorur && Y.duz(b.x, b.z, oy.p.x, oy.p.z); A.gormedi = A.gorur ? 0 : A.gormedi + dt; if (A.gormedi < .7) { A.iz.x = oy.p.x; A.iz.z = oy.p.z; } A.fark = Math.max(.35, 1 - A.gormedi * .16);
        if (A.gormedi < .9 && ((ku < 5 && Math.abs(sf) < .5 && !arada(false)) || (ku < 3.2 && Math.abs(sf) < 1.3))) gec('kap'); else if ((A.gormedi > .9 && (izU < 4.5 || A.gormedi > 7)) || A.t > 24) { A.fark = .3; adim = 4; gezH = null; gec('ara'); } break;
      case 'kap': git = oy.p; dogru = true; hizH = kis((ku - 4.0) * 5, 0, 6); break; }
    if (git) { yenile -= dt; if (!dogru && yenile <= 0) { yenile = A.hal === 'kov' ? .25 : .6; Y.hedefle(git.x, git.z, A.hal === 'gec' ? oy.p : null); } const s = dogru ? git : Y.sonraki(b.x, b.z); hx = s.x; hz = s.z; if (!dogru && Math.hypot(hx - b.x, hz - b.z) < .9) { hx = git.x; hz = git.z; } }
    // koklayip giderken avin ustune basmaz: genis olan yanindan gecer
    if (A.hal === 'gec' && ku < 6 && Math.abs(sf) < 1.7) { const sx = Math.cos(P.yon), sz = -Math.sin(P.yon), b1 = Y.bos(oy.p.x + sx * 3, oy.p.z + sz * 3), b2 = Y.bos(oy.p.x - sx * 3, oy.p.z - sz * 3); if (!A.yan) A.yan = b1 > b2 ? 1 : -1; hx = oy.p.x + sx * 3.1 * A.yan + Math.sin(P.yon); hz = oy.p.z + sz * 3.1 * A.yan + Math.cos(P.yon); } else if (A.hal !== 'gec') A.yan = 0;
    // takilirsa yeni hedef
    if (hizH > 1 && P.hiz < .25) { sikis += dt; if (sikis > 2.5) { sikis = 0; gezH = null; if (A.hal !== 'kov') gec('gez'); } } else sikis = 0;
    const kos = A.hal === 'kov' || A.hal === 'kap', f = aci(Math.atan2(hx - b.x, hz - b.z) - P.yon); hizH *= kos ? kis(1.25 - Math.abs(f) * .75, .34, 1) : kis(1.3 - Math.abs(f) * .45, .55, 1);
    P.hiz += kis(hizH - P.hiz, -(A.hal === 'kap' ? 11 : kos ? 5 : A.hal === 'kokla' ? 1 : 2.2) * dt, (A.hal === 'kap' ? 12 : kos ? 2.4 : 1.1) * dt); const dm = kos ? 1.15 : ['bagir', 'dinle', 'gel'].includes(A.hal) ? .55 : A.hal === 'gec' && ku < 6 ? .62 : .42, dh = kis(f * (kos ? 2.4 : 1.1), -dm, dm) * Math.min(1, P.hiz / .7); P.donus += (dh - P.donus) * (1 - Math.exp(-dt * 6));
    // agaca girmesin
    if (P.hiz > .1) for (const a of agac) { const ax = b.x - a[0], az = b.z - a[1], r = a[2] * 1.3 + .8; if (Math.abs(ax) < r && Math.abs(az) < r) { const d = Math.hypot(ax, az) || 1; if (d < r) { const m = Math.min(r - d, dt * 2.5); b.x += ax / d * m; b.z += az / d * m; } } }
    basDurusu(dt, ku, sf, izU);
    return A.hal === 'kap' && A.t > KAP_SN ? 'kap' : A.hal; };
  function basDurusu(dt, ku, sf, izU) {
    const h = A.hal, k = h === 'kokla' ? A.t : 0, yan = h === 'yanas' || h === 'kokla', b = P.bas, izA = aci(Math.atan2(A.iz.x - b.x, A.iz.z - b.z) - P.yon), yk = yan || h === 'kap' ? S(ku, 16.5, 8.2) : h === 'ara' ? .75 : h === 'gel' ? S(izU, 14, 6) * .8 : 0, yn = yan || h === 'kap' ? S(ku, 11, 6.5) : 0, yb = S(k, 1.5, 3.5) * (1 - S(k, 7.2, 8.2));
    let yaw = 0, pit = .04 + .05 * Math.sin(P.t * .8) + .15 * yn + S(k, 1.3, 3.2) * .27, uz = .10 + 1.40 * yk, eg = .45 * yk + .45 * yn + .15 * S(k, .1, 2.8), ag = .04 + (yan ? (.13 + .05 * yn) * S(ku, 17, 11) : 0) * (1 - .6 * S(k, 1.2, 2.6)) + .06 * S(k, 1.2, 2.2) * (1 - S(k, 3, 4)) + .02 * Math.sin(P.t * 1.7), hzl = 1.5, roll = yb * -.28;
    if (h === 'gez' || h === 'gec') yaw = .55 * Math.sin(P.t * .5) + (A.gorur ? kis(sf, -.6, .6) : 0); else if (h === 'dinle') { yaw = kis(izA, -.95, .95); uz = -.12; pit = -.06; ag = .01; hzl = 3.6; } else if (h === 'gel') yaw = kis(izA, -.6, .6); else if (h === 'ara') { yaw = .7 * Math.sin(P.t * .9); pit += .12; }
    else if (h === 'bagir') { const y = S(A.t, .12, .42) * (1 - S(A.t, .95, 1.2)); yaw = kis(sf, -.9, .9) + .10 * y * Math.sin(P.t * 21); uz = -.42 + .75 * S(A.t, .25, .6); pit = -.34 + .30 * S(A.t, .3, .7); ag = .03 + .66 * y; eg = .25; hzl = 7; }
    else if (h === 'kov') { yaw = kis(sf, -.8, .8) * (A.gorur ? 1 : .4); uz = .42 + .35 * S(ku, 12, 6); pit = .06; eg = .40 + .3 * S(ku, 12, 6); ag = .16 + .10 * Math.sin(P.t * 5.2) + .30 * S(ku, 9, 5.5); hzl = 4; }
    else yaw = (kis(sf, -.6, .6) * .6 + .62 * yn) * (1 - yb) + yb * .72;
    if (h === 'kap') { const e = S(A.t, .20, .50), G = { u: [.95, 1.15], p: [-.18, -.06], a: .74 }; yaw = kis(sf, -1.1, 1.1); uz = G.u[0] + (G.u[1] - G.u[0]) * e; pit = G.p[0] + (G.p[1] - G.p[0]) * e; eg = .5; ag = .25 * S(A.t, 0, .2) + (G.a - .25) * S(A.t, 0, .22); hzl = 11; }
    const y = 1 - Math.exp(-dt * hzl); P.kafaYaw += (yaw - P.kafaYaw) * y; P.kafaPitch += (pit - P.kafaPitch) * y; P.uzan += (uz - P.uzan) * y; P.egil += (eg - P.egil) * (1 - Math.exp(-dt * (h === 'kap' ? 6 : h === 'kov' ? 2.5 : 1.2))); /* agiz acik kalir, yoksa kamera burnun icinden gecer */ P.agiz = h === 'kap' ? Math.max(ag, P.agiz) : P.agiz + (ag - P.agiz) * (1 - Math.exp(-dt * (h === 'bagir' ? 14 : 6))); P.kafaRoll += (roll - P.kafaRoll) * (1 - Math.exp(-dt * 8)); P.koku = S(k, .9, 2) * (1 - S(k, 6.5, 8)); P.bakis = ku < 20 ? bak() : null;
    A.yakin = yb; A.fov = -9 * yb - (h === 'kap' ? 16 * S(A.t, .05, .35) : 0); }
  return A;
}
// cekimde bakis: bas ile goz arasini yumusak izler; yakin (0..1) goze kilitler. kap: girtlaga hizla doner
export const izleKafa = (dt, D, kam, oy, yakin, kap = false) => { const e = D.gozler.map(g => { g.e.updateWorldMatrix(true, false); const m = g.e.matrixWorld.elements; return [m[12], m[13], m[14]]; }), u = q => Math.hypot(q[0] - kam.position.x, q[1] - kam.position.y, q[2] - kam.position.z), g = u(e[0]) < u(e[1]) ? e[0] : e[1], c = D.kem.find(b => b.name === 'cene').matrixWorld.elements, h = [c[12] + c[8] * .75, c[13] + c[9] * .75, c[14] + c[10] * .75]; // h: cene ortasi
  const w = .48 + .46 * yakin, kf = D.kem.find(b => b.name === 'kafa').matrixWorld.elements, hiz = Math.min(1, dt * (kap ? 13 : 2.2)), p = kap ? [0, 1, 2].map(i => (kf[12 + i] + kf[8 + i] * .45 - kf[4 + i] * .22) * .5 + (c[12 + i] + c[8 + i] * .5) * .5) : h.map((v, i) => v + (g[i] - v) * w), dx = p[0] - kam.position.x, dy = p[1] - kam.position.y, dz = p[2] - kam.position.z, y = Math.atan2(dx, dz), a = Math.atan2(dy, Math.hypot(dx, dz)); oy.yaw += aci(y - oy.yaw) * hiz; oy.pitch += (a - .01 - oy.pitch) * hiz; };
