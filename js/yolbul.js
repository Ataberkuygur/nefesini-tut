// Dinozorun yol bulmasi: engel uzakligi kaftesinde hedeften yayilan alan
const kis = (x, a, b) => x < a ? a : x > b ? b : x;
export function yolBul({ agac, kutuk, sinir: [x0, x1, z0, z1], c = .75, pay = 1.05 }) {
  const w = Math.ceil((x1 - x0) / c), h = Math.ceil((z1 - z0) / c), N = w * h, bos = new Float32Array(N), D = new Float64Array(N), yk = [], hx = i => x0 + (i % w + .5) * c, hz = i => z0 + ((i / w | 0) + .5) * c;
  const engel = agac.map(a => [a[0], a[1], a[2] * 1.3]); const alcak = [], ek = new Uint8Array(N); for (const q of kutuk) { const L = Math.hypot(q[2] - q[0], q[3] - q[1]), n = Math.max(1, Math.ceil(L / .6)); for (let i = 0; i <= n; i++) (q[4] < 1 ? alcak : engel).push([q[0] + (q[2] - q[0]) * i / n, q[1] + (q[3] - q[1]) * i / n, q[4]]); }
  for (let i = 0; i < N; i++) { let d = 9; for (const e of engel) d = Math.min(d, Math.hypot(e[0] - hx(i), e[1] - hz(i)) - e[2]); bos[i] = d; if (alcak.some(e => Math.hypot(e[0] - hx(i), e[1] - hz(i)) < e[2] + .9)) ek[i] = 1; } // alcak kutugun ustunden gecer ama sevmez
  const no = (x, z) => kis(Math.floor((x - x0) / c), 0, w - 1) + w * kis(Math.floor((z - z0) / c), 0, h - 1), acik = i => bos[i] > pay;
  const yakinAcik = i => { if (acik(i)) return i; const a = i % w, b = i / w | 0; for (let r = 1; r < 9; r++) { let en = -1, eu = 99; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { if (Math.max(Math.abs(p), Math.abs(q)) !== r) continue; const x = a + p, z = b + q; if (x < 0 || z < 0 || x >= w || z >= h) continue; const j = x + w * z, u = Math.hypot(p, q); if (acik(j) && u < eu) { eu = u; en = j; } } if (en >= 0) return en; } return i; };
  // yigin
  const it = (i, d) => { yk.push([d, i]); let k = yk.length - 1; while (k) { const u = k - 1 >> 1; if (yk[u][0] <= yk[k][0]) break; [yk[u], yk[k]] = [yk[k], yk[u]]; k = u; } }, cek = () => { const t = yk[0], s = yk.pop(); if (yk.length) { yk[0] = s; let k = 0; for (;;) { let m = k; for (const q of [2 * k + 1, 2 * k + 2]) if (q < yk.length && yk[q][0] < yk[m][0]) m = q; if (m === k) break; [yk[m], yk[k]] = [yk[k], yk[m]]; k = m; } } return t; };
  const KOM = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]]; let hed = -1;
  const Y = { hx, hz, bos: (x, z) => bos[no(x, z)], acik: (x, z) => acik(no(x, z)),
    hedefle(x, z, kac = null) { const i = yakinAcik(no(x, z)); if (i === hed && !kac) return; hed = kac ? -1 : i; D.fill(1e9); D[i] = 0; yk.length = 0; it(i, 0); while (yk.length) { const [d, k] = cek(); if (d > D[k]) continue; const a = k % w, b = k / w | 0; for (const [p, q, u] of KOM) { const X = a + p, Z = b + q; if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const j = X + w * Z; if (!acik(j)) continue; let m = u * (bos[j] < 1.9 ? 2.2 : 1) * (ek[j] ? 4 : 1); if (kac && Math.hypot(hx(j) - kac.x, hz(j) - kac.z) < 2.6) m *= 12; if (d + m < D[j]) { D[j] = d + m; it(j, d + m); } } } },
    uzak: (x, z) => D[yakinAcik(no(x, z))] * c,
    duz(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / (c * .5)); for (let i = 1; i <= n; i++) { const j = no(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (!acik(j)) return false; } return true; },
    // bulundugu yerden inen patikada, duz gidilebilen en uzak nokta
    sonraki(x, z) { let i = yakinAcik(no(x, z)), en = i; for (let s = 0; s < 11; s++) { let m = i; const a = i % w, b = i / w | 0; for (const [p, q] of KOM) { const X = a + p, Z = b + q; if (X < 0 || Z < 0 || X >= w || Z >= h) continue; const j = X + w * Z; if (D[j] < D[m]) m = j; } if (m === i) break; i = m; if (s < 2 || Y.duz(x, z, hx(i), hz(i))) en = i; else break; } return { x: hx(en), z: hz(en) }; } };
  return Y;
}
