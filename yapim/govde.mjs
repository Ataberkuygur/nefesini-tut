// Dinozorun yontusu: uzaklik alani (SDF). Birim metre, Y yukari, +Z ileri. Oranlar: Sue (FMNH PR 2081) iskelet cizimi + AMNH 5027 kafatasi.
const hp = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);
export const kis = (x, a, b) => x < a ? a : x > b ? b : x;
export const ss = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const kar = (a, b, t) => a + (b - a) * t;
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
export const smax = (a, b, k) => -smin(-a, -b, k);
// ---- gurultu
const hs = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export function gur(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return kar(kar(kar(hs(i, j, k), hs(i + 1, j, k), u), kar(hs(i, j + 1, k), hs(i + 1, j + 1, k), u), v), kar(kar(hs(i, j, k + 1), hs(i + 1, j, k + 1), u), kar(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}
const fbm = (x, y, z) => gur(x, y, z) * .55 + gur(x * 2.1 + 7, y * 2.1, z * 2.1) * .28 + gur(x * 4.3, y * 4.3 + 3, z * 4.3) * .17;
export function hucre(x, y, z) { // F1, F2 (Voronoi)
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let a = 9, b = 9, id = 0;
  for (let l = -1; l < 2; l++) for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) {
    const X = i + l, Y = j + m, Z = k + n, q = hs(X, Y, Z), dx = X + .15 + .7 * q - x, dy = Y + .15 + .7 * hs(X + 91, Y, Z) - y, dz = Z + .15 + .7 * hs(X, Y + 57, Z) - z, d = dx * dx + dy * dy + dz * dz;
    if (d < a) { b = a; a = d; id = q; } else if (d < b) b = d;
  }
  return [Math.sqrt(a), Math.sqrt(b), id];
}
// ---- egme: govde/boyun/kol egilmemis uzayda yontulur; dunya uzayinda govde kisa, bacak uzun
const ZK = .83, YB = 1.9, YU = 2.56; export const zW = z => z > .5 ? .5 + (z - .5) * ZK : z, zT = z => z > .5 ? .5 + (z - .5) / ZK : z, yW = y => y > YB ? y + YU - YB : y * YU / YB, yT = y => y > YU ? y - YU + YB : y * YB / YU;
// ---- iskelet
export const KEMIK = [];
const kno = {}; export const K = kno;
const kemik = (ad, ust, p) => { kno[ad] = KEMIK.length; KEMIK.push({ ad, ust: ust ? kno[ust] : -1, p }); };
export const KAFA = { o: [0, 3.02 + YU - YB, zW(3.42)], egim: .20, cene: [0, -.03, .03], acik: .40, s: 1.24 };
const ce = Math.cos(KAFA.egim), se = Math.sin(KAFA.egim), cj = Math.cos(KAFA.acik), sj = Math.sin(KAFA.acik);
export const kafadan = (x, y, z) => { x *= KAFA.s; y *= KAFA.s; z *= KAFA.s; return [x, KAFA.o[1] + y * ce - z * se, KAFA.o[2] + y * se + z * ce]; };       // kafa -> dunya (egim: burun asagi)
export const kafaya = (x, y, z) => { x /= KAFA.s; y = (y - KAFA.o[1]) / KAFA.s; z = (z - KAFA.o[2]) / KAFA.s; return [x, y * ce + z * se, -y * se + z * ce]; };
export const ceneden = (x, y, z) => { const Y = y * cj - z * sj, Z = y * sj + z * cj; return kafadan(x, Y + KAFA.cene[1], Z + KAFA.cene[2]); };
const ceneye = (y, z) => { y -= KAFA.cene[1]; z -= KAFA.cene[2]; return [y * cj + z * sj, -y * sj + z * cj]; };
export const GV = p => [p[0], yW(p[1]), zW(p[2])], BC = p => [p[0], yW(p[1]), p[2]];
kemik('kalca', null, GV([0, 2.85, 0]));
kemik('bel', 'kalca', GV([0, 2.8, .75])); kemik('gogus', 'bel', GV([0, 2.75, 1.55]));
kemik('boyun1', 'gogus', GV([0, 2.80, 2.3])); kemik('boyun2', 'boyun1', GV([0, 2.98, 2.65])); kemik('boyun3', 'boyun2', GV([0, 3.17, 2.95])); kemik('boyun4', 'boyun3', GV([0, 3.28, 3.2]));
kemik('kafa', 'boyun4', kafadan(0, .27, -.02)); kemik('cene', 'kafa', kafadan(...KAFA.cene));
const KUY = [-.7, -1.25, -1.8, -2.35, -2.95, -3.55, -4.15, -4.8, -5.45, -6.15];
KUY.forEach((z, i) => kemik('kuyruk' + i, i ? 'kuyruk' + (i - 1) : 'kalca', GV([0, 2.85 + z * .035, z])));
export const BACAK = { kalca: [.33, 2.85, 0], diz: [.45, 1.77, .757], bilek: [.37, .783, .187], tarak: [.35, .16, .42] };
export const PARMAK = { // kok, orta, uc
  ic: [[.25, .125, .49], [.165, .10, .77], [.115, .078, .955]], orta: [[.35, .13, .53], [.355, .108, .88], [.36, .08, 1.14]], dis: [[.45, .125, .48], [.59, .10, .73], [.69, .078, .89]] };
export const KOL = { omuz: [.60, 2.24, 2.22], dirsek: [.76, 1.86, 1.93], bilek: [.71, 1.60, 2.17], p1: [.655, 1.47, 2.245], p2: [.735, 1.455, 2.22] };
for (const [y, s] of [['S', 1], ['G', -1]]) { // S: +x
  const a = p => BC([p[0] * s, p[1], p[2]]), kl = p => GV([p[0] * s, p[1], p[2]]);
  kemik('uyluk' + y, 'kalca', a(BACAK.kalca)); kemik('baldir' + y, 'uyluk' + y, a(BACAK.diz)); kemik('tarak' + y, 'baldir' + y, a(BACAK.bilek)); kemik('ayak' + y, 'tarak' + y, a(BACAK.tarak));
  for (const q of ['ic', 'orta', 'dis']) { kemik(q + 'A' + y, 'ayak' + y, a(PARMAK[q][0])); kemik(q + 'B' + y, q + 'A' + y, a(PARMAK[q][1])); }
  kemik('kol' + y, 'gogus', kl(KOL.omuz)); kemik('onkol' + y, 'kol' + y, kl(KOL.dirsek)); kemik('el' + y, 'onkol' + y, kl(KOL.bilek));
}
// ---- tablo: Catmull-Rom ile sik ornekleme
function tablo(satir, n = 400) { // satir: [z, ...degerler]
  const z0 = satir[0][0], z1 = satir.at(-1)[0], m = satir[0].length - 1, T = Array.from({ length: m }, () => new Float64Array(n + 1));
  for (let i = 0; i <= n; i++) {
    const z = kar(z0, z1, i / n); let s = 0; while (s < satir.length - 2 && z > satir[s + 1][0]) s++;
    const A = satir[Math.max(0, s - 1)], B = satir[s], C = satir[s + 1], D = satir[Math.min(satir.length - 1, s + 2)], h = C[0] - B[0], t = kis((z - B[0]) / h, 0, 1), t2 = t * t, t3 = t2 * t;
    for (let q = 1; q <= m; q++) { const m1 = (C[q] - A[q]) / (C[0] - A[0] || 1) * h, m2 = (D[q] - B[q]) / (D[0] - B[0] || 1) * h; T[q - 1][i] = (2 * t3 - 3 * t2 + 1) * B[q] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * C[q] + (t3 - t2) * m2; }
  }
  return (z, q) => { const f = kis((z - z0) / (z1 - z0), 0, 1) * n, i = Math.min(n - 1, f | 0); return T[q][i] + (T[q][i + 1] - T[q][i]) * (f - i); };
}
const dilim = (u, v, w, h, n) => { // superelips kesit, yaklasik uzaklik
  const a = Math.abs(u) / w, b = Math.abs(v) / h, r = n === 2 ? Math.sqrt(a * a + b * b) : Math.pow(Math.pow(a, n) + Math.pow(b, n), 1 / n);
  if (r < 1e-4) return -Math.min(w, h); const L = hp(u, v) / r; return (r - 1) * (r > 1 ? L : Math.min(L, Math.min(w, h) * 1.3));
};
// govde: z, sirt, karin, yari en, en genis yerin oransal yuksekligi
const G = tablo([[-7.05, 2.635, 2.60, .015, .5], [-6.5, 2.70, 2.545, .062, .5], [-5.5, 2.79, 2.46, .125, .5], [-4.5, 2.87, 2.36, .19, .5], [-3.5, 2.955, 2.25, .265, .49], [-2.5, 3.08, 2.09, .39, .47], [-1.7, 3.20, 1.95, .49, .45], [-1.0, 3.37, 1.80, .559, .45], [-.5, 3.52, 1.71, .58, .45], [0, 3.60, 1.62, .59, .45], [.5, 3.54, 1.57, .604, .46], [1.0, 3.45, 1.405, .81, .44], [1.5, 3.406, 1.36, .945, .43], [1.9, 3.35, 1.439, .908, .45], [2.25, 3.26, 1.727, .745, .48], [2.6, 3.2, 2.25, .48, .5], [2.95, 3.0, 2.65, .12, .5]]);
const govde = (x, y, z) => {
  const u = kis(z, -7.05, 2.95), t = G(u, 0), b = G(u, 1), w = G(u, 2), c = b + (t - b) * G(u, 3), ust = y > c, d = dilim(x, y - c, w, ust ? t - c : c - b, ust ? 1.75 : 2.15);
  return z !== u ? hp(Math.max(d, 0), z - u) + Math.min(d, 0) : d;
};
// boyun egrisi: y, z, yari en, yari boy
const BN = [[2.60, 1.95, .50, .52], [2.704, 2.32, .534, .61], [2.985, 2.64, .476, .62], [3.266, 2.93, .411, .562], [3.39, 3.27, .36, .49], [3.34, 3.55, .31, .37]];
const BY = tablo(BN.map((a, i) => [i, ...a]), 200), BO = []; for (let i = 0; i <= 30; i++) BO.push([BY(i / 6, 0), BY(i / 6, 1)]);
let boyunT = 0, bx = 9, by = 9, bz9 = 9, bd = 0;
const boyun = (x, y, z) => { if (x === bx && y === by && z === bz9) return bd; bx = x; by = y; bz9 = z; return bd = boyun0(x, y, z); };
const boyun0 = (x, y, z) => {
  let en = 1e9, t = 0, vy = 0, vz = 0;
  for (let i = 0; i < 30; i++) { const a = BO[i][0], b = BO[i][1], c = BO[i + 1][0], d = BO[i + 1][1], ey = c - a, ez = d - b, h = kis(((y - a) * ey + (z - b) * ez) / (ey * ey + ez * ez), 0, 1), q = (y - a - ey * h) ** 2 + (z - b - ez * h) ** 2; if (q < en) { en = q; t = (i + h) / 6; vy = ey; vz = ez; } }
  boyunT = t; const L = hp(vy, vz), cy = BY(t, 0), cz = BY(t, 1), v = ((y - cy) * vz - (z - cz) * vy) / L, e = ((y - cy) * vy + (z - cz) * vz) / L, d = dilim(x, v, BY(t, 2), BY(t, 3), v > 0 ? 1.9 : 2.1);
  return Math.abs(e) > .002 ? hp(Math.max(d, 0), e) + Math.min(d, 0) : d;
};
// kafatasi (kafa duzlemi): z, ust, alt, yari en, uste dogru daralma
export const KF = tablo([[-.24, .44, .02, .20, .2], [-.12, .566, -.03, .36, .2], [.05, .626, -.06, .45, .18], [.2, .635, -.05, .478, .2], [.36, .616, -.02, .424, .24], [.5, .564, .0, .325, .30], [.64, .504, -.005, .241, .36], [.8, .462, -.030, .202, .38], [.95, .431, -.052, .184, .36], [1.1, .402, -.038, .165, .36], [1.21, .377, -.012, .148, .36], [1.29, .345, .002, .133, .36]]);
const CN = tablo([[-.14, -.02, -.12, .24], [0, .05, -.19, .35], [.15, .09, -.285, .385], [.3, .085, -.320, .365], [.45, .035, -.295, .295], [.6, -.012, -.250, .215], [.8, -.035, -.198, .160], [.95, -.042, -.176, .144], [1.10, -.045, -.150, .124], [1.21, -.048, -.122, .100]]);
export { CN };
const loftZ = (T, x, y, z, a, b, n, dar, on = 0) => { const u = kis(z, a, b), rr = .055 + on * ss(b - .25, b, u), t = T(u, 0), l = T(u, 1), c = (t + l) / 2, h = (t - l) / 2, w = T(u, 2) * (1 - dar * kis((y - c) / h, -1, 1.2)), d = dilim(x, y - c, Math.max(.02, w - rr), Math.max(.02, h - rr), n); return (z !== u ? Math.max(hp(Math.max(d, 0), z - u), 0) : d) - rr; };
const elip = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], q = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + q * q), k1 = hp(a / r[0], b / r[1], q / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
let koniH = 0;
const koni = (x, y, z, a, b, ra, rb, sx = 1) => { const cx = kar(a[0], b[0], .5); let X = x, A = a[0], B = b[0]; if (sx !== 1) { X = cx + (x - cx) / sx; A = cx + (A - cx) / sx; B = cx + (B - cx) / sx; } const px = X - A, py = y - a[1], pz = z - a[2], bx = B - A, by = b[1] - a[1], bz = b[2] - a[2], h = kis((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); koniH = h; const d = hp(px - bx * h, py - by * h, pz - bz * h) - kar(ra, rb, h); return sx < 1 ? d * kar(sx, 1, .35) : d; };
// dis yayi: onde ceyrek elips kapanir (zc: egri basi, zr: one uzama)
export const onYay = (z, zc, zr) => z <= zc ? 1 : Math.sqrt(Math.max(0, 1 - ((z - zc) / zr) ** 2));
const yayU = (x, z, W, zc, zr) => { if (z <= zc) return x - W; const L = hp(x, z - zc), r = hp(x / W, (z - zc) / zr) || 1e-3; return (r - 1) * L / r; };
export const GOZ = { c: [.262, .462, .50], r: .056, yon: [.80, .10, .59] }; // kafa duzleminde; ileri bakan
{ const l = Math.sqrt(GOZ.yon.reduce((a, v) => a + v * v, 0)); GOZ.yon = GOZ.yon.map(v => v / l); }
// ---- parcalar: [ad, islev(x,y,z,h,j), k, yumusaklik, agirlik]
const zincir = (adlar, eklem, s, w, a) => { // omurga boyunca kemik agirligi; eklem artan
  let i = 0; while (i < eklem.length && s > eklem[i]) i++; const ek = (n, v) => { if (v > 0) w[kno[adlar[n]]] += v * a; };
  const on = i > 0 ? (i > 1 ? (eklem[i - 1] - eklem[i - 2]) : 1) : 0, L = i > 0 && i < eklem.length ? eklem[i] - eklem[i - 1] : 1;
  let q = 1; if (i > 0) { const h = .5 * Math.min(on, L), t = .5 + .5 * ss(0, h, s - eklem[i - 1]); ek(i - 1, 1 - t); q -= 1 - t; }
  if (i < eklem.length) { const h = .5 * Math.min(L, i + 1 < eklem.length ? eklem[i + 1] - eklem[i] : 1), t = .5 * (1 - ss(0, h, eklem[i] - s)); ek(i + 1, t); q -= t; } ek(i, q);
};
const GAD = [...KUY.map((_, i) => 'kuyruk' + (KUY.length - 1 - i)), 'kalca', 'bel', 'gogus', 'boyun1'], GEK = [...KUY].reverse().concat([.75, 1.55, 2.45]);
const BAD = ['gogus', 'boyun1', 'boyun2', 'boyun3', 'boyun4', 'kafa'], BEK = [.95, 1.9, 2.9, 3.75, 4.75];
const tek = ad => (p, y, w, a) => { w[kno[ad]] += a; }, yan = ad => (p, y, w, a) => { w[kno[ad + y]] += a; }, iki = (A, B, a0, a1) => (p, y, w, a) => { const h = ss(a0, a1, p.h); w[kno[A[0] === '*' ? A.slice(1) : A + y]] += a * (1 - h); w[kno[B[0] === '*' ? B.slice(1) : B + y]] += a * h; };
const P = []; const BCK = /^(uyluk|diz|baldir|kaval|asil|bilek|tarak|taban|mahmuz|ic|orta|dis)/; const ekle = (ad, f, k, s, w, kur = [0, 0, 0, 1e9]) => P.push({ ad, f, k, s, w, kur, b: BCK.test(ad) });
const B = BACAK, ort = (a, b, t) => a.map((v, i) => kar(v, b[i], t));
ekle('govde', govde, .1, .16, (p, y, w, a) => zincir(GAD, GEK, p.z, w, a), [0, 2.4, -2, 5.6]);
ekle('boyun', boyun, .30, .14, (p, y, w, a) => { boyun(Math.abs(p.x), p.y, p.z); zincir(BAD, BEK, boyunT, w, a); }, [0, 2.95, 2.75, 1.25]);
// Ense kirişi ve gerdan. İkisi de boyun zinciriyle döner.
const boyunPay = (p, y, w, a) => { boyun(Math.abs(p.x), p.y, p.z); zincir(BAD, BEK, boyunT, w, a); };
ekle('ense', (x,y,z) => koni(x,y,z,[.398,2.63,2.42],[.354,3.395,3.26],.196,.096,.81), .14,.125, boyunPay, [.39,3,2.84,.85]);
ekle('gerdan', (x,y,z) => koni(x,y,z,[.076,2.147,2.42],[.078,2.682,3.19],.196,.181,.77), .19,.11, boyunPay, [.08,2.4,2.8,.84]);
ekle('ilium', (x, y, z) => elip(x, y, z, [.24, 2.98, .02], [.22, .30, .80]), .34, .1, tek('kalca'), [.17, 3.22, .05, .8]);
ekle('kurek', (x, y, z) => koni(x, y, z, [.66, 2.74, 1.62], [.56, 2.32, 2.20], .20, .25, .7), .22, .12, tek('gogus'), [.55, 2.5, 1.9, .75]);
ekle('pazu', (x, y, z) => elip(x, y, z, [.25, 2.10, 2.18], [.30, .24, .32]), .26, .12, tek('gogus'), [.2, 2.1, 2.2, .45]);
// bacak
ekle('uyluk', (x, y, z) => koni(x, y, z, [.52, 2.66, .10], [.57, 1.88, .66], .55, .37, .84), .045, .13, iki('*kalca', 'uyluk', .0, .42), [.42, 2.4, .4, 1.3]);
ekle('uylukOn', (x, y, z) => koni(x, y, z, [.54, 2.66, .42], [.56, 1.84, .80], .36, .23, .86), .06, .12, iki('*kalca', 'uyluk', .0, .5), [.45, 2.3, .65, 1.0]);
ekle('uylukArka', (x, y, z) => koni(x, y, z, [.42, 2.62, -.30], [.48, 1.60, .46], .44, .25, .70), .12, .13, iki('*kalca', 'uyluk', .1, .6), [.42, 2.1, 0, 1.25]);
ekle('kuyrukKas', (x, y, z) => koni(x, y, z, [.20, 2.56, -1.75], [.33, 2.36, -.05], .20, .42, .7), .22, .16, (p, y, w, a) => zincir(GAD, GEK, p.z, w, a), [.26, 2.45, -.9, 1.35]);
// Dış uyluk, omuz ve baldırın iki ayrı başı
ekle('uylukDis', (x,y,z) => koni(x,y,z,[.779,2.716,.253],[.726,1.89,.754],.253,.154,.87), .12,.12, iki('*kalca','uyluk',0,.48), [.75,2.32,.48,.83]);
ekle('uylukIc', (x,y,z) => koni(x,y,z,[.75,2.55,-.23],[.765,1.99,.312],.215,.143,.9), .09,.11, iki('*kalca','uyluk',.05,.51), [.75,2.3,.04,.74]);
ekle('omuz', (x,y,z) => koni(x,y,z,[.839,2.75,1.56],[.752,2.237,2.158],.133,.155,.83), .15,.115, tek('gogus'), [.79,2.5,1.85,.72]);
ekle('baldirDis', (x,y,z) => koni(x,y,z,[.67,1.56,.485],[.539,1.047,.195],.211,.084,.88), .09,.086, yan('baldir'), [.58,1.3,.35,.64]);
ekle('diz', (x, y, z) => elip(x, y, z, [.455, 1.80, .80], [.19, .235, .205]), .10, .10, iki('uyluk', 'baldir', -1, 1), [.43, 1.8, .8, .3]);
ekle('baldir', (x, y, z) => koni(x, y, z, [.46, 1.58, .54], [.395, 1.05, .27], .375, .205, .94), .12, .09, yan('baldir'), [.41, 1.33, .42, .72]);
ekle('kaval', (x, y, z) => koni(x, y, z, [.455, 1.66, .735], [.375, .84, .235], .215, .158, .92), .08, .08, yan('baldir'), [.41, 1.25, .48, .72]);
ekle('asil', (x, y, z) => koni(x, y, z, [.385, 1.18, .19], [.365, .74, .045], .075, .062), .07, .07, iki('baldir', 'tarak', .7, 1.1), [.37, .97, .12, .36]);
ekle('bilek', (x, y, z) => elip(x, y, z, [.37, .79, .185], [.158, .16, .172]), .07, .08, iki('baldir', 'tarak', -1, 1), [.37, .79, .185, .2]);
ekle('tarak', (x, y, z) => koni(x, y, z, [.37, .75, .19], [.35, .22, .405], .160, .185, 1), .07, .07, yan('tarak'), [.36, .47, .3, .5]);
ekle('taban', (x, y, z) => elip(x, y, z, [.35, .125, .41], [.225, .15, .235]), .08, .07, yan('ayak'), [.35, .12, .41, .26]);
ekle('mahmuz', (x, y, z) => koni(x, y, z, [.275, .37, .25], [.195, .27, .20], .062, .046), .04, .04, yan('tarak'), [.24, .31, .22, .16]);
for (const q of ['ic', 'orta', 'dis']) {
  const [a, b, c] = PARMAK[q], r = q === 'orta' ? 1.08 : 1, on = ort(a, b, .0);
  ekle(q + 'A', (x, y, z) => { const d = koni(x, y, z, on, b, .125 * r, .108 * r); return smin(d, elip(x, y, z, [kar(a[0], b[0], .55), .092, kar(a[2], b[2], .55)], [.118 * r, .095, .14 * r]), .03); }, .055, .035, yan(q + 'A'), [(a[0] + b[0]) / 2, .1, (a[2] + b[2]) / 2, .38]);
  ekle(q + 'B', (x, y, z) => { const d = koni(x, y, z, b, c, .104 * r, .076 * r); return smin(d, elip(x, y, z, [kar(b[0], c[0], .45), .080, kar(b[2], c[2], .45)], [.098 * r, .082, .12 * r]), .03); }, .03, .035, yan(q + 'B'), [(b[0] + c[0]) / 2, .08, (b[2] + c[2]) / 2, .33]);
}
// kol
ekle('ustkol', (x, y, z) => koni(x, y, z, KOL.omuz, KOL.dirsek, .195, .100), .12, .08, iki('*gogus', 'kol', .0, .4), [.68, 2.05, 2.08, .50]);
ekle('onkol', (x, y, z) => koni(x, y, z, KOL.dirsek, KOL.bilek, .098, .056), .04, .05, yan('onkol'), [.73, 1.73, 2.05, .33]);
ekle('pazu2', (x, y, z) => koni(x, y, z, [.70, 2.13, 2.19], [.755, 1.93, 2.03], .085, .060), .05, .06, iki('*gogus', 'kol', -.6, .2), [.73, 2.03, 2.1, .25]);
ekle('dirsek', (x, y, z) => elip(x, y, z, [.765, 1.855, 1.905], [.082, .090, .085]), .04, .05, iki('kol', 'onkol', -1, 1), [.76, 1.86, 1.91, .12]);
ekle('onkol2', (x, y, z) => koni(x, y, z, [.775, 1.82, 1.985], [.735, 1.70, 2.09], .070, .046), .04, .05, yan('onkol'), [.755, 1.76, 2.04, .17]);
ekle('triseps', (x,y,z) => koni(x,y,z,[.791,2.143,2.091],[.797,1.89,1.96],.116,.081,.91), .057,.07, iki('*gogus','kol',-.25,.39), [.79,2,2,.36]);
ekle('tarakOn', (x,y,z) => koni(x,y,z,[.417,.64,.348],[.455,.2,.544],.049,.092,.86), .041,.049, yan('tarak'), [.426,.4,.44,.39]);
ekle('avuc', (x, y, z) => elip(x, y, z, [.70, 1.548, 2.195], [.066, .082, .044]), .03, .03, yan('el'), [.70, 1.55, 2.2, .11]);
const parmak = (a, b, c, r) => (x, y, z) => smin(Math.min(koni(x, y, z, a, b, r, r * .82), koni(x, y, z, b, c, r * .84, r * .66)), Math.min(hp(x - b[0], y - b[1], z - b[2]) - r * 1.06, hp(x - a[0], y - a[1], z - a[2]) - r * 1.14), .014);
ekle('el1', parmak([.655, 1.500, 2.215], [.622, 1.405, 2.268], [.612, 1.322, 2.272], .037), .016, .025, yan('el'), [.63, 1.41, 2.25, .16]);
ekle('el2', parmak([.735, 1.490, 2.200], [.752, 1.380, 2.246], [.748, 1.285, 2.232], .036), .016, .025, yan('el'), [.745, 1.39, 2.23, .16]);
const GOVDE_SAY = P.length;
// ---- kafa (h: kafa duzlemi, j: cene duzlemi)
const kafatasi = (x, h) => {
  const y = h[1], z = h[2]; let d = loftZ(KF, x, y, z, -.24, 1.29, 2.7 + 1.15 * ss(.7, 1.23, z), .225, .025);
  // Zigomatik kemer, şakak ve gözyaşı kemiği
  d = smin(d, koni(x,y,z,[.451,.195,.135],[.346,.161,.444],.072,.055,.78), .073);
  d = smax(d, -elip(x,y,z,[.453,.401,.222],[.093,.134,.15]), .074);
  d = smax(d, -elip(x,y,z,[.13,.625,.22],[.096,.044,.148]), .065);
  d = smin(d, koni(x,y,z,[.287,.389,.539],[.264,.202,.564],.032,.051), .062);
  d = smin(d, koni(x,y,z,[.264,.186,.553],[.168,.129,.965],.048,.017), .058);
  // Antorbital çöküntü öne doğru daralır. İç duvarı damaktan uzak tut.
  const oy = y + (z - .72) * .185;
  d = smax(d, -elip(x,oy,z,[.218,.278,.805],[.076,.104,.251]), .05);
  d = smin(d, koni(x,y,z,[.083,.391,1.05],[.218,.466,.605],.018,.039), .057);
  if (z > .52 && y > .21) {
    const t = kis(z,.59,1.236), p = gur(x*34,y*20,t*18);
    d = smin(d, hp((x-.045)*.81,y-KF(t,0)+.018,z-t)-.028-.013*p, .041);
    d = smin(d, elip(x,y,z,[.106,.302,1.248],[.052,.061,.101]), .044);
    d = smax(d, -elip(x,y+(z-1.27)*.22,z,[.141,.294,1.28],[.064,.038,.067]), .018);
  }
  // dudak: ust cene kenari boyunca rulo
  const zl = kis(z, .30, 1.5), yl = KF(zl, 1) + .022, wl = KF(zl, 2) * 1.20 * (1 - .14 * ss(.45, .3, zl)); d = smin(d, hp(yayU(x, z, wl - .026, 1.17, .205), (y - yl - .03) * .42, z - zl) - .026, .09);
  return d;
};
export const BOYNUZ = [[.300, .534, .430, .050, .040, .088], [.362, .478, .312, .036, .056, .040], [.418, .190, .215, .034, .042, .055]];
export const boynuzD = (x, h) => { let d = 9; if (x < .06 || h[1] < .1 || h[2] < .05 || h[2] > 1) return d; for (const b of BOYNUZ) d = Math.min(d, elip(x, h[1], h[2], b, [b[3], b[4], b[5]])); return d; };
const agizUst = (x, h) => { const z = h[2], u = kis(z, .12, 1.26), w = Math.max(.02, (KF(u, 2) * 1.10 - .085) * (.42 + .58 * ss(.28, .62, z))), t = KF(u, 1) + .085 * ss(1.31, 1.0, u); // Enine damak kıvrımları, ortada boyuna oluk
  const faz = 78*u - 18*x + 1.1*Math.sin(14*u) + .55*gur(24*x,7,26*u);
  const oluk = ss(.0,.027,x) * ss(.14,.31,u) * ss(1.22,1.02,u);
  const d = dilim(x, h[1] - (t - .16) + oluk * (.009 + .007*Math.sin(faz) + .002*Math.sin(faz*2)), w, .16, 3); return z !== u ? hp(Math.max(d, 0), z - u) : d; };
const cene = (x, j) => {
  const y = j[0], z = j[1]; let d = loftZ(CN, x, y, z, -.14, 1.21, 2.4, -.06, -.010);
  const zl = kis(z, .42, 1.5), yl = CN(zl, 0) - .012, wl = CN(zl, 2) * 1.0; d = smin(d, hp(yayU(x, z, wl - .020, 1.08, .20), (y - yl + .02) * .5, z - zl) - .022, .08);
  return d;
};
const agizAlt = (x, j) => { const z = j[1], u = kis(z, .10, 1.20), w = Math.max(.015, (CN(u, 2) - .055) * (.45 + .55 * ss(.28, .62, z))), t = CN(u, 0) - .085 * ss(1.14, .74, u); const d = dilim(x, j[0] - (t + .16), w, .16, 3); return z !== u ? hp(Math.max(d, 0), z - u) : d; };
const dil = (x, j) => {
  const y = j[0], z = j[1], u = kis(z, .11, .952), k = ss(.13,.95,u);
  const w = kar(.143,.071,k), r = kar(.062,.042,k);
  const c = CN(u,0)-.061+.015*k-.011*Math.exp(-((x/.022)**2))+.0035*Math.sin(u*17)+.00057*Math.sin(153*u+43*x+1.7*gur(19*x,3,26*u)) + .0011*gur(58*x,3,62*u);
  return (hp(x/w,(y-c)/r,(z-u)/.075)-1)*r;
};
// ---- disler ve dis eti: iki yan ayri; boy, egim ve suruyor olma duzensiz
const DISW = (z, ust) => ust ? KF(z, 2) * 1.20 * (1 - .14 * ss(.45, .3, z)) - .054 : CN(z, 2) - .042;
export const DISR = (z, ust) => DISW(z, ust) * (ust ? onYay(z, 1.17, .205) : onYay(z, 1.08, .20));
export const DIS = []; { let sd = 77; const rs = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) rs();
  const UZ = [1.367, 1.338, 1.290, 1.232, 1.160, 1.082, 1.002, .924, .850, .780, .716, .660, .610, .566], UB = [.066, .074, .080, .086, .100, .118, .132, .126, .114, .100, .084, .068, .052, .038], AZ = [1.268, 1.236, 1.180, 1.112, 1.040, .968, .898, .830, .766, .706, .650, .600, .554], AB = [.040, .058, .082, .096, .100, .096, .088, .078, .068, .058, .048, .040, .032];
  for (const ust of [true, false]) (ust ? UZ : AZ).forEach((z, i) => { for (const s of [1, -1]) { const yeni = rs() < .17, b = (ust ? UB : AB)[i] * (yeni ? .42 + .2 * rs() : .80 + .34 * rs()); DIS.push({ ust, s, z: z + (rs() - .5) * .012, b, r: .0105 + (ust ? UB : AB)[i] * .125 * (yeni ? .85 : 1), egri: .42 + .46 * rs(), a: (rs() - .5) * .22, d: (rs() - .5) * .20, leke: rs(), on: ust ? i < 4 : i < 2 }); } }); }
const etiT = ust => { const Z = DIS.filter(d => d.ust === ust && d.s > 0).map(d => d.z), T = new Float64Array(181); for (let i = 0; i <= 180; i++) { const z = .5 + i * .005; T[i] = Math.max(0, ...Z.map(q => 1 - Math.abs(z - q) / .034)); } return z => T[kis(Math.round((z - .5) / .005), 0, 180)]; };
const etU = etiT(true), etA = etiT(false);
export const disEti = (x, h, j) => { let d = 9; { const z = h[2], zl = kis(z, .50, 1.40), b = etU(zl), y = h[1] - (KF(zl, 1) + .020 - .008 * b); if (z > .4 && Math.abs(y) < .12) d = hp(yayU(x, z, DISW(zl, true), 1.17, .178), y * .75, z - zl) - (.020 + .011 * b); }
  { const z = j[1], zl = kis(z, .48, 1.30), b = etA(zl), y = j[0] - (CN(zl, 0) - .021 + .007 * b); if (z > .4 && Math.abs(y) < .12) d = Math.min(d, hp(yayU(x, z, DISW(zl, false), 1.08, .172), y * .75, z - zl) - (.018 + .009 * b)); } return d; };
const cenekas = (x, h) => elip(x, h[1], h[2], [.373, .053, .124], [.152, .335, .223]);
const yanak = (x, h, j) => { const z = h[2]; if (z < .02 || z > .64 || x < .1) return .2; const ust = KF(z, 1) + .03, alt = h[1], ac = kis((ust - alt) / .20, 0, 1), on = .56 - .075 * Math.sin(Math.PI * kis((ust - alt) / Math.max(.05, .42 * z), 0, 1)), xs = kar(KF(kis(z, .1, .7), 2) * 1.05, CN(kis(j[1], .1, .7), 2) * .97, ac) - .030; return Math.max(Math.abs(x - xs) - .017, z - on, .06 - z, alt - ust - .02, -(j[0] - CN(kis(j[1], 0, 1), 0)) - .04); };
const girtlak = (x, h) => elip(x, h[1], h[2], [0, -.30, .10], [.27, .20, .42]);
export const KAFA_K = [zW(3.42) + .68, 3.02 + YU - YB + .06, 1.45]; // kaba sinir: z, y, r
let kafaD = [0, 0, 0, 0, 0, 0], agizIc = 0;
export function kafaSDF(x, y, z) {
  const h = kafaya(x, y, z); x = h[0]; const j = ceneye(h[1], h[2]); let a = kafatasi(x, h); const au = agizUst(x, h), c0 = cene(x, j), aa = agizAlt(x, j), dl = dil(x, j);
  kafaD = [a, c0, cenekas(x, h), yanak(x, h, j), girtlak(x, h), dl];
  const ust = smax(a, -au, .022), alt = Math.min(smin(smax(c0, -aa, .022), 9, .01), 9);
  let d = smin(ust, alt, .05); d = smin(d, kafaD[2], .10); d = smin(d, kafaD[4], .16); d = smin(d, boynuzD(x, h) + .012 * gur(x * 24, h[1] * 28, h[2] * 15) + .006 * gur(x * 55, h[1] * 60, h[2] * 34), .10);
  // yanak zari, agzin icini kapatmasin
  
  d = smax(d, -Math.max(Math.min(au, aa), -(h[2] - .10)) - .0, .03);
  agizIc = Math.min(au, aa); d = smin(d, kafaD[3], .030); d = smin(d, dl, .018); d = smin(d, disEti(x, h, j), .010);
  // goz cukuru ve kapaklar
  const G0 = GOZ, dx = x - G0.c[0], dy = h[1] - G0.c[1], dz = h[2] - G0.c[2], r = hp(dx, dy, dz);
  if (r < .30) {
    const on = dx * G0.yon[0] + dy * G0.yon[1] + dz * G0.yon[2];
    d = smax(d, -(hp(dx - .030, dy * .92 + .004, dz - .02) - .073), .070);            // yuva
    const kap = hp(dx, dy, dz) - (G0.r + .0155);                                      // goz kapagi kuresi
    const u = -dx * .59 + dz * .80, yarik = smax(Math.abs(u) - .055, Math.abs(dy + .002 + u * .16) - .038 * Math.sqrt(Math.max(.02, 1 - (u / .059) ** 2)), .012); // acikliK: yatik badem
    let k = smin(d, kap, .030); k = smin(k, smin(Math.abs(kap + .004) + .0, 9, .01) * 0 + Math.max(kap - .004, Math.abs(yarik - .006) - .006), .012);
    d = on > 0 ? smax(k, -Math.max(yarik, -(r - .001)), .007) : k;
    d = smax(d, -(r - G0.r - .0008), .003);                                                   // goz kuresi yeri
    { const kn = koni(x, h[1], h[2], [.21, .49, .66], [.35, .56, .373], .031, .048); d = smin(d, kn + .0045 * Math.sin(koniH * 17 + 2 * gur(x * 9, h[1] * 9, h[2] * 9)) + .005 * gur(x * 38, h[1] * 38, h[2] * 26), .060); }           // kas cikintisi goze golge dusurur
  }
  return d * KAFA.s;
}
// ---- butun
export function kaba(x, y, z) {
  x = Math.abs(x); let d = 1e9; const Y0 = y, Z0 = z, zt = zT(z); y = yT(y);
  for (let i = 0; i < GOVDE_SAY; i++) { const p = P[i], q = p.kur; z = p.b ? Z0 : zt; { const e1 = x - q[0], e2 = y - q[1], e3 = z - q[2], R = q[3] + Math.max(0, d > 1e8 ? 1e8 : d + p.k); if (e1 * e1 + e2 * e2 + e3 * e3 > R * R) continue; } d = smin(d, p.f(x, y, z), p.k); }
  y = Y0; z = Z0;
  const kr = hp(x, y - KAFA_K[1], z - KAFA_K[0]) - KAFA_K[2]; if (kr < d + .3) { const e = kafaSDF(x, y, z); d = smin(d, e, .20 * ss(.55, .15, zt - 3.32) + .02); if (zt > 3.25) { const h = kafaya(x, y, z), j = ceneye(h[1], h[2]), ic = Math.min(agizUst(h[0], h), agizAlt(h[0], j)); if (h[2] > .1) d = Math.max(d, Math.min(-ic, dil(h[0], j), yanak(h[0], h, j), disEti(h[0], h, j)) * KAFA.s); } }
  if (y < 1.4 && z > -.4) d = Math.max(d, .012 - x); // iki ayak birbirine yapismasin
  if (y < .2) d = smax(d, -y + .002, .03);
  return d;
}
const sirt = z => G(kis(z, -7, 2.9), 0);
export function detay(X, y, z) { // ince kabartma (disari +)
  const x = Math.abs(X); let e = 0; const ZG = z;
  const h = kafaya(x, y, z); y = yT(y); z = zT(z); const kf = z > 3.1 ? ss(-.12, .12, h[2]) : 0;
  e += .010 * fbm(X * 2.2, y * 2.2, z * 2.2) * (1 - kf);
  if (z > 2 && z < 3.85) { // boyun kirisiklari
    boyun(x, y, z); const t = boyunT, alt = ss(3.25 + (z - 3) * .35, 2.5 + (z - 3) * .35, y), m = ss(.3, 1.4, t) * ss(-.04, -.30, h[2]), n = gur(X * 2.4, y * 2.4, z * 2.4), a = Math.abs(Math.sin(Math.PI * (t * 3.1 + n * .55 + y * .6))), b = Math.abs(Math.sin(Math.PI * (t * 7.3 + n * .9 + x * 1.3)));
    { const q = gur(X * 1.1 + 3, y * 1.3, z * 1.3), q2 = gur(X * 2.7, y * 2.7 + 8, z * 2.7), f = (z * .75 + y * .95) * 5.6 + q * 1.5 + q2 * .8, a = 1 - Math.abs(Math.sin(Math.PI * f)), yer = ss(2.0, 2.35, z) * ss(3.45, 3.0, z) * ss(3.25, 2.75, y) * ss(1.95, 2.25, y); e += yer * (1 - kf) * (.008 * (1 - a) - .021 * Math.pow(a, 3)) * (.15 + 1.0 * ss(-.35, .45, q2)); }
    e -= m * ((.004 + .012 * alt) * Math.pow(1 - a, 4) * (.45 + .9 * ss(-.4, .4, gur(X * 3 + 9, y * 3, z * 3))) + .007 * Math.pow(1 - b, 4)) - m * alt * .008;
  }
  if (z > -3.2 && z < 2.4 && y > 1.2) { // govde: kaburga izi + kalca onu ve kuyruk koku kivrimlari
    const n = gur(X * 1.7, y * 1.7 + 4, z * 1.7), kb = ss(.55, .9, z) * ss(2.1, 1.7, z) * ss(1.6, 2.0, y) * ss(3.1, 2.7, y); e += kb * .018 * Math.sin((z - .22 * (y-2.22)**2 - .2*y) * 27 + n * 1.35) * (.8 + n*.45);
    const f = ss(.35, .75, z) * ss(1.35, .85, z) + ss(-.55, -.95, z) * ss(-2.2, -1.3, z) * .8, a = Math.abs(Math.sin(Math.PI * (z * 5.2 + y * 1.6 + n * .9))); e -= f * ss(3.3, 2.7, y) * .012 * Math.pow(1 - a, 5) * ss(-.35, .3, gur(X * 2.3 + 5, y * 1.9, z * 2.1));
  }
  if (z > .3 && z < 1.35 && y > 1.5 && y < 2.9) { const q = gur(X * 3.1, y * 3.1, z * 3.1), f = (z * 1.05 - (2.6 - y) * .28 - .70) * 7 + q * .5, a = 1 - Math.abs(Math.sin(Math.PI * f)); e -= ss(-.6, .1, f) * ss(2.4, 1.2, f) * ss(1.5, 1.8, y) * ss(2.9, 2.4, y) * .034 * Math.pow(a, 4); }
  if (z < -.55 && y > 1.9) { // Kuyruk kasının boyuna oluğu
    const a = (y-2.61)/Math.max(.12,sirt(z)-2.61);
    e += ss(-.55,-1.4,z)*ss(-6.6,-3.5,z)*(.022*Math.exp(-((a/.32)**2))-.02*Math.exp(-(((a-.29)/.153)**2)));
  }
  if (z > .54 && z < 2.58 && y > 1.19 && y < 2.2) {
    const alt = ss(1.24,1.40,y)*ss(2.12,1.59,y)*ss(.65,1.08,z)*ss(2.53,2.25,z)*ss(.85,.48,x);
    const a = z*8.6 - 1.55*x*x + .22*gur(X*4,y*6,z*6);
    e += alt*(.004-.012*(1-Math.abs(Math.sin(Math.PI*a)))**2);
  }
  z = ZG;
  if (y < 2.4 && z > -.5 && z < 1.4) { // bacak
    const n = gur(X * 5, y * 5, z * 5), dz = Math.exp(-(((y - 1.72) / .17) ** 2)), bl = Math.exp(-(((y - .8) / .13) ** 2)); let a = Math.abs(Math.sin(Math.PI * ((y - z * .5) * 15 + n * .7))); e -= (dz * .010 + bl * .008) * Math.pow(1 - a, 3);
    if (y < .72) { // tarak on yuzu ve parmak ustu: enine levhalar
      const on = ss(.0, .06, z - (.19 + (.75 - y) * .405)) , pr = ss(.45, .55, z), s = pr > .5 ? z : -y, q = s * 24 + gur(X * 9, 0, z * 3) * .35, f = q - Math.floor(q), ustu = pr > .5 ? ss(.05, .11, y) : on; e += ustu * (.0065+.0045*ss(.07,.17,y)) * (1 - Math.pow(Math.abs(f * 2 - 1), 5)) - ustu * .003; }
  }
  z = zT(ZG);
  { const t = sirt(z), m = z < 2.3 && z > -6.6 ? Math.exp(-((x / .092) ** 2)) * ss(t - .12, t - .03, y) : 0; if (m > .01) { const q = z * 7.4 + .24*gur(0,2,z*3.1), f = q - Math.floor(q); e += m * .028 * (1 - Math.abs(f * 2 - 1) ** 1.6) * (.20 + 1.23 * hs(Math.floor(q), 3, 1)); } } // sirt cizgisi pullari
  if (kf > 0) {
    const ic = agizIcinde(X, yW(y), ZG), dis = 1 - ic, ust = ss(.30, .52, h[1]) + ss(.75, 1.0, h[2]) * .6, gz = hp(h[0] - GOZ.c[0], h[1] - GOZ.c[1], h[2] - GOZ.c[2]), gm = ss(.075, .15, gz);
    const bz = ss(.012, -.002, boynuzD(h[0], h)), w = gur(X * 7, h[1] * 7, h[2] * 7) * .35, b1 = hucre(X * 24 + w, h[1] * 24 + w, h[2] * 24), b2 = hucre(X * 52, h[1] * 52 + w, h[2] * 52), t1 = ss(.02, .32, b1[1] - b1[0]), t2 = ss(.02, .3, b2[1] - b2[0]);
    e += kf * dis * gm * (kar(.0012, .0026, kis(ust, 0, 1)) * (t1 - .5) * (1 - bz) * (.6 + .8 * b1[2]) + .0010 * (t2 - .5));
    { const ks = ss(.44, .52, h[1] + Math.max(0, h[2] - .55) * .25) * ss(.10, .16, h[0]) * ss(.2, .32, h[2]) * ss(1., .8, h[2]); e += kf * ks * gm * .005 * fbm(X * 13, y * 13, z * 13) + kf * bz * (.004 * fbm(X * 20, y * 20, z * 20) - .0016 * Math.pow(1 - Math.abs(Math.sin(Math.PI * (h[2] * 38 + h[1] * 22 + w * 2))), 4)); }
    { const zq = h[2], ust = h[1] - KF(zq, 1), q = zq * 15 + .5, f = q - Math.floor(q), sr = hs(Math.floor(q), 7, 3), dy = ust - (.074 + .022 * (sr - .5)), dz = (f - .5) / 15; if (zq > .5 && zq < 1.36) e -= kf * dis * .0075 * Math.exp(-(dy * dy * .5 + dz * dz) / (.0085 * .0085)) * (sr > .15 ? 1 : 0); // dudak ustu damar delikleri
      const on = ss(1.12, 1.30, zq) * ss(.06, .14, ust); if (on > 0) e += kf * dis * on * .010 * (fbm(X * 11 + 3, h[1] * 11, zq * 6) + .5 * Math.abs(gur(X * 22, h[1] * 20, zq * 9))); } // burun onu puruzu
    e += kf * dis * .0035 * fbm(X * 9, h[1] * 9, h[2] * 9) * ss(.05, .12, gz);
    if (gz < .20) { const a = Math.atan2(h[1] - GOZ.c[1], h[2] - GOZ.c[2]), n = gur(X * 16, h[1] * 16, h[2] * 16), q = Math.abs(Math.sin(Math.PI * (gz * 62 + n * .5 + .15 * Math.sin(a * 3)))); e -= .0032 * ss(.068, .08, gz) * ss(.17, .1, gz) * Math.pow(1 - q, 2.2); const hb = hucre(X * 95, h[1] * 95, h[2] * 95); e += .0011 * ss(.066, .075, gz) * ss(.18, .12, gz) * ss(.03, .3, hb[1] - hb[0]); }
    e += kf * ic * .0022 * Math.sin(h[2] * 150 + 2 * gur(X * 20, 0, h[2] * 20)) * ss(.02, .06, h[1]);
    // agiz kosesi kirisiklari
    const ak = hp(h[0] - .33, h[1] + .03, h[2] - .38); e -= dis * .007 * ss(.2, .06, ak) * Math.pow(1 - Math.abs(Math.sin(Math.PI * (h[2] * 13 + h[1] * 9 + w * 2))), 3);
  }
  return e;
}
export function agizIcinde(X, y, z) { const x = Math.abs(X); if (zT(z) < 3.35) return 0; const h = kafaya(x, y, z), j = ceneye(h[1], h[2]); return h[2] < .02 ? 0 : ss(.016, .0, Math.min(agizUst(h[0], h), agizAlt(h[0], j), dil(h[0], j), disEti(h[0], h, j) + .006)); }
export const perdede = (X, y, z) => { if (zT(z) < 3.35) return 0; const h = kafaya(Math.abs(X), y, z), j = ceneye(h[1], h[2]); return ss(.022, .004, yanak(h[0], h, j)) * ss(.02, -.03, h[1] - KF(h[2], 1)) * ss(-.01, .035, j[0] - CN(kis(j[1], 0, 1), 0)); };
// agza bakan ic yanak yuzu (normal ice donuk) de et rengi olsun
export const icYuz = (X, y, z, nx) => { if (zT(z) < 3.35) return 0; const h = kafaya(Math.abs(X), y, z), j = ceneye(h[1], h[2]); if (h[2] < -.04 || h[2] > 1.24 || h[1] > KF(h[2], 1) + .11 || j[1] > 1.19 && h[1] < KF(h[2], 1) - .02 || j[0] < CN(kis(j[1], 0, 1.2), 0) - kar(.11, .012, ss(.80, 1.12, j[1]))) return 0; const x = Math.abs(h[0]), alt = j[0] < CN(kis(j[1], 0, 1.2), 0) + .02 && j[1] > .10, sn = alt ? DISR(Math.min(j[1], 1.27), false) - .004 : h[2] > .5 ? (DISR(h[2], true) + .004) : KF(kis(h[2], .1, .7), 2) * 1.05 - .038; return ss(sn + .008, sn - .006, x) * Math.max(ss(sn - .012, sn - .03, x), ss(.45, .15, nx * Math.sign(X))); };
export const boynuzda = (X, y, z) => zT(z) < 3.35 ? 0 : ss(.024, -.008, boynuzD(Math.abs(X) / KAFA.s, kafaya(X, y, z)));
export const dilde = (X, y, z) => { if (zT(z) < 3.35) return 0; const h = kafaya(Math.abs(X), y, z), j = ceneye(h[1], h[2]); return Math.max(ss(.012, .003, dil(h[0], j)), .5 * ss(.010, .002, disEti(h[0], h, j))); }; // 1 dil, .5 dis eti
export const tam = (x, y, z) => kaba(x, y, z) - detay(x, y, z);
export function agirlik(X, y, z) { // en buyuk 4 kemik
  const x = Math.abs(X), yn = X >= 0 ? 'S' : 'G', w = new Float64Array(KEMIK.length), p = { x: X, y: yT(y), z, h: 0 }, Y0 = y, Z0 = z, zt = zT(z); y = yT(y);
  for (const q of P) { const kr = q.kur; z = p.z = q.b ? Z0 : zt; if (kr[3] < 1e8 && hp(x - kr[0], y - kr[1], z - kr[2]) - kr[3] > q.s * 4) continue; koniH = .5; const d = Math.max(0, q.f(x, y, z)); p.h = koniH; let a = (q.s / (d + q.s)) ** 5; if (a < .0005) continue; q.w(p, yn, w, a); }
  y = Y0; z = Z0;
  if (zt > 2.95) {
    kafaSDF(x, y, z); const h = kafaya(x, y, z), D = kafaD, f = (d, s) => (s / (Math.max(0, d) + s)) ** 5, on = ss(-.25, .05, h[2]);
    // boyun ile kafa gecisi: kafa icinde boyun etkisi silinsin
    for (let i = 0; i < w.length; i++) w[i] *= 1 - on * .97;
    const ust = f(D[0], .05) * on, alt = f(D[1], .05) * on * ss(.0, .14, ceneye(h[1], h[2])[1] + .10), ck = f(D[2], .05) * on, ck2 = ss(.12, -.16, h[1]), yn2 = f(D[3], .04) * on, g = f(D[4], .07) * on;
    w[kno.kafa] += ust * 1.2 + ck * (1 - ck2) + yn2 * ss(-.16, .06, h[1]); w[kno.cene] += alt * 1.2 + ck * ck2 + yn2 * (1 - ss(-.16, .06, h[1])) + g * ss(-.1, .25, h[2]) * .8 + 2 * f(D[5], .006) * ss(.2, .4, h[2]); w[kno.boyun4] += g * (1 - ss(-.1, .25, h[2])) * .7; w[kno.kafa] += g * .3 * (1 - ss(-.1, .25, h[2]));
    if (h[2] > .60) { const u = D[0] < D[1] && D[5] > .012; w.fill(0); w[u ? kno.kafa : kno.cene] = 1; } // agiz acikligi onunde keskin ayrim
    const gz = hp(h[0] - GOZ.c[0], h[1] - GOZ.c[1], h[2] - GOZ.c[2]); if (gz < .16) { w.fill(0); w[kno.kafa] = 1; }
  }
  const s = [...w].map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 4), t = s.reduce((a, b) => a + b[0], 0) || 1; return s.map(([v, i]) => [v / t, i]);
}
export { G as GOVDE_T };
