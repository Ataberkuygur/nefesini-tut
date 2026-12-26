// Sesler: hepsi burada hesaplanir, hazir ses dosyasi yok. Oyunda AudioContext, filmde OfflineAudioContext ayni kodu calistirir
const TAU = 6.28318530718, kis = (x, a, b) => x < a ? a : x > b ? b : x, S = (x, a, b) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, kar = (a, b, t) => a + (b - a) * t;
export const zar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// durum degiskenli suzgec; adim() sonrasi al: alcak, ban: orta, yuk: yuksek
const suz = (sr, f, q) => { const o = { a: 0, b: 0, al: 0, ban: 0, yuk: 0, kur(f, q) { o.g = Math.tan(Math.PI * Math.min(f, sr * .45) / sr); o.k = 1 / q; o.d = 1 / (1 + o.g * (o.g + o.k)); }, adim(x) { const v3 = x - o.b, v1 = o.d * (o.a + o.g * v3), v2 = o.b + o.g * v1; o.a = 2 * v1 - o.a; o.b = 2 * v2 - o.b; o.al = v2; o.ban = v1 * o.k; o.yuk = x - o.k * v1 - v2; return o; } }; o.kur(f, q); return o; };
const tepe = (d, t) => { let m = 0; for (const x of d) m = Math.max(m, Math.abs(x)); const k = t / (m || 1); for (let i = 0; i < d.length; i++) d[i] *= k; return d; };
const yap = (sr, sn, tp, f) => { const n = Math.round(sr * sn), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = f(i / sr, i); const u = Math.round(sr * .012); for (let i = 0; i < u; i++) d[n - 1 - i] *= i / u; return tepe(d, tp); };
// yavas gezinen rastgele sayi, 0 cevresinde
const gez = (rs, sr, hz) => { let a = 0, b = rs() * 2 - 1, f = 0; return () => { f += hz / sr; if (f >= 1) { f -= 1; a = b; b = rs() * 2 - 1; } const u = f * f * (3 - 2 * f); return a + (b - a) * u; }; };
// dikissiz dongu: sonu basina kaynar
const dongu = (sr, sn, tp, f) => { const n = Math.round(sr * sn), u = Math.round(sr * .8), h = new Float32Array(n + u), d = new Float32Array(n); for (let i = 0; i < n + u; i++) h[i] = f(i / sr, i); for (let i = 0; i < n; i++) d[i] = i < u ? h[i] * Math.sin(i / u * TAU / 4) + h[n + i] * Math.cos(i / u * TAU / 4) : h[i]; return tepe(d, tp); };

// giriş: kukreme / hirlama gövdesi. f0 (Hz), ac(t) ceneyi, sid(t) siddeti verir
const girtlak = (sr, sn, tohum, { f0, ac, sid, puruz = 31, tiz = .2, hava = .6 }) => { const rs = zar(tohum), g1 = gez(rs, sr, 9), g2 = gez(rs, sr, 23), g3 = gez(rs, sr, 5), F = [270, 610, 1230, 2350].map(f => suz(sr, f, 3.2)), kz = [.8, 1.5, 1.9, 1.7], on = suz(sr, 190, .7), hp = suz(sr, 34, .7), tz = suz(sr, 1500, 1.6); let p = 0, p2 = 0, am = 0;
  return yap(sr, sn, .95, (t, i) => { const s = sid(t), a = ac(t); if (i % 48 === 0) F.forEach((f, j) => f.kur([270, 610, 1230, 2350][j] * (.74 + .42 * a) * (1 + .05 * g3()), 2.6 + j * .5)); const f = f0(t) * (1 + .045 * g1() + .03 * g2()); p += TAU * f / sr; p2 += TAU * f * 2.94 / sr; am += TAU * puruz * (1 + .25 * g1()) / sr;
    const n = rs() * 2 - 1, darbe = Math.tanh(6 * Math.sin(p + 1.2 * g2()) + 2.4 * Math.sin(2 * p + .6) + 2.2 * Math.sin(p / 2)), kab = 1 - .52 * (.5 + .5 * Math.sin(am + 1.6 * g2())), x = on.adim((darbe * .8 + n * hava * (.35 + .65 * darbe * darbe)) * kab).yuk; let y = 0; for (let j = 0; j < 4; j++) y += F[j].adim(x).ban * kz[j];
    y += tz.adim(Math.tanh(3 * Math.sin(p2 + 1.5 * Math.sin(p))) * kab + n * .5).ban * tiz * a; return hp.adim(Math.tanh(2.1 * y) + .30 * Math.sin(p / 2) * (.6 + .4 * kab) + .22 * Math.sin(p)).yuk * s; }); };

// ---- ses dagarcigi: ad -> [Float32Array, ...] (cesitler)
export function dagar(sr) {
  const B = {}, cok = (n, f) => Array.from({ length: n }, (_, i) => f(i, zar(1000 + i * 77)));
  // kukreme: cene .12-.42 sn acilir, .95-1.2 sn kapanir (avci.js 'bagir')
  B.kukre = [girtlak(sr, 2.3, 11, { f0: t => 58 + 62 * S(t, .1, .42) - 44 * S(t, .8, 2), ac: t => S(t, .1, .42) * (1 - .8 * S(t, .95, 1.5)), sid: t => S(t, .06, .34) * (1 - .55 * S(t, .95, 1.35)) * (1 - S(t, 1.2, 2.25)), tiz: .8, hava: .8 })];
  B.atil = [girtlak(sr, .75, 23, { f0: t => 86 + 58 * S(t, 0, .3) - 30 * S(t, .4, .7), ac: t => S(t, .08, .38), sid: t => S(t, 0, .14) * (1 - S(t, .5, .72)), tiz: .5, hava: .8 })];
  B.homurtu = cok(3, i => girtlak(sr, 1.25, 41 + i, { f0: t => 47 + 9 * i * .5 + 12 * S(t, 0, .3) - 16 * S(t, .5, 1.2), ac: () => .12, sid: t => S(t, 0, .16) * (1 - S(t, .35, 1.2)), puruz: 22, tiz: 0, hava: .35 }));
  B.hirla = [(() => { const rs = zar(61), g = gez(rs, sr, 3), gg = gez(rs, sr, 11), a = suz(sr, 210, 1.4), b = suz(sr, 480, 2); let p = 0; return dongu(sr, 5, .8, () => { p += 27 * (1 + .16 * g() + .1 * gg()) / sr; const f = p % 1, x = Math.exp(-f * 9) - .11 + (rs() - .5) * .16; return a.adim(x).ban + b.adim(x).ban * .5; }); })()];
  // dinozor nefesi: dongu; acip kapayan yer 'adim'. nv verir, na alir, bogazdan genis hava
  const hava = (toh, L) => { const rs = zar(toh), F = L.map(([f, q]) => suz(sr, f, q)), g = gez(rs, sr, 14); return dongu(sr, 4, .8, () => { const n = (rs() * 2 - 1) * (.8 + .35 * g()); let y = 0; F.forEach((f, i) => { y += f.adim(n).ban * L[i][2]; }); return y; }); };
  B.nv = [hava(71, [[190, 1.1, 1], [430, 1.5, .8], [1050, 1.2, .35]])]; B.na = [hava(73, [[620, 1.6, .7], [1350, 1.4, .8], [2700, 1.2, .3]])];
  // koklama: kisa ic cekisler, burun kanadi titrer
  B.kok = cok(4, (i, rs) => { const a = suz(sr, 900, 1.8), b = suz(sr, 2300, 1.5), u = .17 + .03 * i; return yap(sr, u + .08, .7, t => { if (t < u) a.kur(700 + 900 * t / u + 80 * i, 1.8); const n = (rs() * 2 - 1) * (1 + .5 * Math.sin(TAU * 38 * t)); return (a.adim(n).ban + b.adim(n).ban * .4) * S(t, 0, .05) * (1 - S(t, u * .6, u + .06)); }); });
  // dinozor adimi: yerin dibinden vurus, camur, kirilan dal
  B.dadim = cok(4, (i, rs) => { const al = suz(sr, 150, .9), cm = suz(sr, 700, .8), k = 1 + .07 * i, da = .03 + .02 * rs(); let p = 0; return yap(sr, .95, .95, t => { p += TAU * (30 * k + 44 * Math.exp(-t * 26)) / sr; const n = rs() * 2 - 1, v = Math.sin(p) * Math.exp(-t * 7) * S(t, 0, .006); return v + al.adim(n).al * 1.5 * Math.exp(-t * 11) + cm.adim(n * (rs() < .25 ? 2 : .4)).ban * .20 * Math.exp(-t * 8) * S(t, 0, .02) + (t > da && t < da + .02 ? n * .16 * (1 - (t - da) / .02) : 0); }); });
  // suya basan ayak: agir ve kisa. Kalin gurultu vurusu, hemen ardindan itilen suyun geri dokulmesi; ince kabarcik ve damla yok
  const sap = (rs, sn, f0, dip) => { const a = suz(sr, f0, .8), b = suz(sr, f0 * .55, 1.1), hp = suz(sr, 70, .7), al = suz(sr, 1500, .7), g = gez(rs, sr, 24), gec = .07 + .03 * rs(); return yap(sr, sn, .8, (t, i) => { const n = rs() * 2 - 1; if (i % 32 === 0) a.kur(f0 * (.45 + 1.3 * Math.exp(-t * 18)), .8); return hp.adim(al.adim(a.adim(n).al * Math.exp(-t * dip) * S(t, 0, .007) * 1.5 + b.adim(n).ban * (.55 + .4 * g()) * .8 * S(t, gec * .6, gec + .05) * Math.exp(-Math.max(0, t - gec) * dip * .8)).al).yuk; }); };
  B.dsu = cok(3, (i, rs) => sap(rs, .55, 420 + 40 * i, 9)); B.su = cok(4, (i, rs) => sap(rs, .24, 620 + 60 * i, 20));
  // oyuncu adimi: topuk, sonra ezilen yaprak taneleri
  B.yer = cok(6, (i, rs) => { const al = suz(sr, 170, .8), yp = suz(sr, 2300 + 260 * i, .9), hp = suz(sr, 700, .7); let e = 0; return yap(sr, .26, .8, t => { const n = rs() * 2 - 1; if (rs() < (t < .13 ? 900 : 250) / sr) e = .4 + .6 * rs(); e *= Math.exp(-1 / (sr * .0028)); return al.adim(n).al * 2.3 * Math.exp(-t * 34) * S(t, 0, .004) + hp.adim(yp.adim(n * e).ban).yuk * .55 * S(t, .004, .03) * (1 - S(t, .1, .25)); }); });
  B.inis = [(() => { const rs = zar(91), al = suz(sr, 140, .9), yp = suz(sr, 1500, .7); return yap(sr, .5, .85, t => { const n = rs() * 2 - 1; return Math.sin(TAU * (48 * t + 1.6 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 15) + al.adim(n).al * 1.4 * Math.exp(-t * 18) + yp.adim(n).ban * .3 * Math.exp(-t * 16); }); })()];
  // oyuncunun kendi nefesi
  const soluk = (toh, sn, f1, f2, q, yuk) => { const rs = zar(toh), a = suz(sr, f1, q), b = suz(sr, f1 * 2.6, 1.4); return yap(sr, sn, .6, t => { const u = t / sn, n = rs() * 2 - 1, f = f1 + (f2 - f1) * u; a.kur(f, q); b.kur(f * 2.6, 1.4); return (a.adim(n).ban + b.adim(n).ban * .35) * S(u, 0, yuk) * (1 - S(u, yuk, 1)); }); };
  B.oal = [soluk(101, .5, 900, 1500, 1.2, .7), soluk(103, .46, 950, 1650, 1.2, .7)]; B.over = [soluk(105, .55, 900, 480, 1.1, .2), soluk(107, .6, 850, 450, 1.1, .2)]; B.uzunver = [soluk(109, 1.5, 820, 360, 1, .12)];
  B.kalp = [yap(sr, .5, .9, t => { const v = (u, f, a) => u < 0 ? 0 : a * Math.sin(TAU * (f * u + .5 * (1 - Math.exp(-u * 40)))) * Math.exp(-u * 22) * S(u, 0, .008); return v(t, 46, 1) + v(t - .17, 56, .65); })];
  // cene kapanisi: kemik, et, dip
  B.kapan = [(() => { const rs = zar(121), a = suz(sr, 1150, 3), b = suz(sr, 420, 1.6), al = suz(sr, 110, .8); let p = 0; return yap(sr, .9, .95, t => { const n = rs() * 2 - 1, v = Math.exp(-t * 60) * S(t, 0, .002); p += TAU * (34 + 60 * Math.exp(-t * 22)) / sr; return a.adim(n * v).ban * 5 + b.adim(n * Math.exp(-t * 26)).ban * 2.4 + Math.sin(p) * .7 * Math.exp(-t * 6.5) * S(t, 0, .004) + al.adim(n).al * .7 * Math.exp(-t * 9); }); })()];
  // fisek kutusu: iki mandal, kapak
  B.mandal = [(() => { const rs = zar(131), M = [[0, 2900, .5], [0, 4650, .3], [.11, 2600, .6], [.11, 4300, .35], [.24, 620, .7], [.24, 1480, .3]], hp = suz(sr, 1200, .7); return yap(sr, .6, .6, t => { const n = rs() * 2 - 1; let y = 0; for (const [t0, f, a] of M) { const u = t - t0; if (u >= 0) y += Math.sin(TAU * f * u) * a * Math.exp(-u * (f > 1000 ? 70 : 34)) + (u < .006 ? n * a * .5 : 0); } return y + hp.adim(n).yuk * .05 * S(t, .2, .26) * (1 - S(t, .3, .5)); }); })()];
  B.at = [(() => { const rs = zar(141), a = suz(sr, 700, 1.3); return yap(sr, .3, .4, t => { a.kur(500 + 1500 * S(t, 0, .13) - 900 * S(t, .13, .3), 1.3); return a.adim(rs() * 2 - 1).ban * S(t, 0, .1) * (1 - S(t, .12, .3)); }); })()];
  B.tas = cok(2, (i, rs) => { const al = suz(sr, 300, 1); return yap(sr, .3, .8, t => { const n = rs() * 2 - 1; return Math.sin(TAU * (330 + 90 * i) * t) * Math.exp(-t * 48) + .5 * Math.sin(TAU * (910 + 130 * i) * t) * Math.exp(-t * 80) + al.adim(n).al * 1.2 * Math.exp(-t * 30); }); });
  // orman: tepelerde ruzgar, bocekler, kuslar. Surekli su sesi bilerek yok
  const ruzgar = toh => { const rs = zar(toh), a = suz(sr, 260, .7), b = suz(sr, 520, .8), c = suz(sr, 3100, .6), g = gez(rs, sr, .33), h = gez(rs, sr, .9); let pk = 0; return dongu(sr, 14, .7, (t, i) => { const n = rs() * 2 - 1, e = .5 + .5 * g(), k = e * (.8 + .3 * h()); if (i % 128 === 0) { a.kur(190 + 170 * e, .7); b.kur(400 + 330 * e, .8); } pk = pk * .97 + n * .03; return a.adim(pk * 6).ban * (.35 + .6 * k) + b.adim(n).ban * .16 * k + c.adim(n).ban * .075 * k * k; }); };
  B.ruzgar = [ruzgar(151), ruzgar(153)];
  B.bocek = [(() => { const C = [[4150, 17, 1.31, .55], [4480, 21, 1.73, .4], [3820, 15, 2.17, .5]]; return dongu(sr, 13, .5, t => { let y = 0; C.forEach(([f, d, p, a], i) => { const u = ((t + i * .4) % p) / p; y += Math.sin(TAU * f * t) * a * Math.max(0, Math.sin(TAU * d * t)) ** 2 * S(u, 0, .08) * (1 - S(u, .38, .5)); }); return y; }); })()];
  B.kus = cok(5, (i, rs) => { const N = Array.from({ length: 2 + (i % 3) }, (_, j) => ({ t: j * (.15 + .05 * i), f: 2300 + 420 * i + 500 * (rs() - .5), e: (rs() - .35) * 1500, u: .07 + .07 * rs(), v: 18 + 22 * rs() })); let p = 0; return yap(sr, 1.1, .5, t => { let y = 0; for (const q of N) { const u = (t - q.t) / q.u; if (u > 0 && u < 1) { p += TAU * (q.f + q.e * u + 160 * Math.sin(TAU * q.v * t)) / sr; y = (Math.sin(p) + .15 * Math.sin(2 * p)) * Math.sin(Math.PI * u) ** 1.4; } } return y; }); });
  // orman yankisi: govdelerden donen seyrek erken yansimalar, 1.7 sn kuyruk
  B.yanki = [0, 1].map(k => { const rs = zar(171 + k), al = suz(sr, 3000, .7), E = Array.from({ length: 22 }, () => [.018 + .17 * rs(), rs() - .5]), n = Math.round(sr * 1.7), d = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; if (i % 64 === 0) al.kur(3400 * Math.exp(-t * 1.6) + 350, .7); d[i] = al.adim(rs() * 2 - 1).al * Math.exp(-t * 4.2) * S(t, .01, .09) * .55; } for (const [t, a] of E) d[Math.round(t * sr)] += a * 2.2; let e = 0; for (const x of d) e += x * x; const kk = 1 / Math.sqrt(e); return d.map(x => x * kk); });
  return B;
}

// ---- oyundan okunan anlik durum: duz sayilar, cekimde dosyaya da yazilir
export const durum = G => { const { oy, A, P, D } = G, k = (D._kafa ||= D.kem.find(b => b.name === 'kafa')).matrixWorld.elements, y3 = v => Math.round(v * 1e3) / 1e3, g = G.G; const d = { x: y3(oy.p.x), y: y3(oy.p.y + oy.boy), z: y3(oy.p.z), yaw: y3(oy.yaw), v: y3(oy.hv.length()), tut: +oy.tut, dayan: y3(oy.dayan), kos: y3(oy.kos), com: y3(oy.comuk), kap: +(oy.kap > 0), kazan: y3(oy.kazan || 0), su: +!!G.suda(oy.p.x, oy.p.z), hal: A.hal, ht: y3(A.t), uz: y3(A.uzak ?? 40), dx: y3(k[12] + k[8] * .9), dy: y3(k[13] + k[9] * .9), dz: y3(k[14] + k[10] * .9), dv: y3(P.hiz), nf: y3(P.nefesF % 1), koku: y3(P.koku), ag: y3(P.agiz), var: +D.kok.visible, gun: y3(g.gun ?? .5) }, o = [...oy.olay]; for (const q of P.olay) o.push(['d', y3(q.p.x), y3(q.p.z), +!!G.suda(q.p.x, q.p.z)]); if (g.ses) { o.push(...g.ses); g.ses = null; } if (o.length) d.o = o; return d; };

// ---- calan taraf
export function sesKur(cx, HAM = dagar(cx.sampleRate), cikis = cx.destination, tohum = 5) {
  const sr = cx.sampleRate, B = {}, rs = zar(tohum); for (const ad in HAM) B[ad] = HAM[ad].map(d => { const b = cx.createBuffer(1, d.length, sr); b.copyToChannel(d, 0); return b; });
  const kz = (v, ...h) => { const g = cx.createGain(); g.gain.value = v; for (const q of h) g.connect(q); return g; };
  // cikis: sikistirici, sonra asla .89'u gecmeyen yumusak tavan
  const tavan = cx.createWaveShaper(), eg = new Float32Array(4097); for (let i = 0; i <= 4096; i++) { const x = i / 2048 - 1, a = Math.abs(x); eg[i] = Math.sign(x) * (a < .6 ? a : .6 + .29 * Math.tanh((a - .6) / .29)); } tavan.curve = eg; tavan.connect(cikis);
  const sik = cx.createDynamicsCompressor(); sik.threshold.value = -12; sik.knee.value = 8; sik.ratio.value = 3; sik.attack.value = .004; sik.release.value = .22; const ana = kz(0, tavan); sik.connect(ana);
  const hepsi = kz(1, sik), son = kz(1, sik), ortam = kz(0, hepsi), oyn = kz(1, hepsi), dino = kz(1, hepsi), yk = cx.createConvolver(); yk.normalize = false; { const b = cx.createBuffer(2, HAM.yanki[0].length, sr); b.copyToChannel(HAM.yanki[0], 0); b.copyToChannel(HAM.yanki[1], 1); yk.buffer = b; } yk.connect(kz(.36, hepsi));
  const ykD = kz(.5, yk), ykO = kz(.10, yk); dino.connect(ykD); oyn.connect(ykO);
  const perde = cx.createBiquadFilter(); perde.type = 'lowpass'; perde.frequency.value = 16000; perde.connect(ortam); // nefes tutarken ortalik bogulur
  const calDongu = (ad, i, v, hedef, pan = 0, ofs = 0) => { const s = cx.createBufferSource(); s.buffer = B[ad][i]; s.loop = true; const g = kz(sesKur.yalniz && sesKur.yalniz !== ad ? 0 : v); let c = s; if (pan) { const p = cx.createStereoPanner(); p.pan.value = pan; s.connect(p); c = p; } c.connect(g); g.connect(hedef); s.start(cx.currentTime, ofs); return g; };
  calDongu('ruzgar', 0, .13, perde, -.75); calDongu('ruzgar', 1, .13, perde, .75, 5); const hayat = kz(0, perde), bocek = kz(1, hayat); calDongu('bocek', 0, .022, bocek, -.35); calDongu('bocek', 0, .016, bocek, .6, 6.1);
  // dinozorun agzi: tek konum, nefes ve hirilti dongu olarak buradan gelir
  const konum = () => { const p = cx.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 4; p.rolloffFactor = 1; return p; }, agiz = konum(), agizF = cx.createBiquadFilter(); agizF.type = 'lowpass'; agizF.frequency.value = 9000; agizF.connect(agiz); agiz.connect(dino); const nv = calDongu('nv', 0, 0, agizF), na = calDongu('na', 0, 0, agizF, 0, 1), hir = calDongu('hirla', 0, 0, agizF);
  cx.listener.positionX && (cx.listener.positionX.value = cx.listener.positionY.value = cx.listener.positionZ.value = 0);
  // surekli deger: ancak degisince yazilir
  const H = new Map(), yaz = (p, v, t, z) => { const e = H.get(p); if (e !== undefined && Math.abs(e - v) <= 1e-4 + Math.abs(e) * .004) return; H.set(p, v); z ? p.setTargetAtTime(v, t, z) : p.setValueAtTime(v, t); };
  // yon: oyuncunun bakisina gore (saga +x, one -z)
  const goreli = (d, x, y, z) => { const a = x - d.x, b = z - d.z, s = Math.sin(d.yaw), c = Math.cos(d.yaw); return [b * s - a * c, y - d.y, -(a * s + b * c)]; }, koy = (p, k, t, z) => ['positionX', 'positionY', 'positionZ'].forEach((q, i) => yaz(p[q], k[i], t, z));
  const canli = new Set(), cal = (ad, t, v, hedef, hz = 1, i = -1) => { const L = B[ad], s = cx.createBufferSource(), g = kz(v); s.buffer = L[i < 0 ? Math.floor(rs() * L.length) % L.length : i]; s.playbackRate.value = hz; s.connect(g); g.connect(hedef); s.start(t); const q = { s, g, bit: t + s.buffer.duration / hz }; canli.add(q); s.onended = () => { canli.delete(q); g.disconnect(); }; G.kayit?.push([+t.toFixed(4), ad, +v.toFixed(3)]); return q; }, calYer = (ad, t, v, k, hz, i) => { const p = konum(); p.positionX.value = k[0]; p.positionY.value = k[1]; p.positionZ.value = k[2]; p.connect(dino); const q = cal(ad, t, v, p, hz, i); const f = q.s.onended; q.s.onended = () => { f(); p.disconnect(); }; return q; };
  let m = null; const sifir = () => ({ hal: '', tut: 0, kap: 0, kalp: 0, sol: 0, solT: 0, kus: 2 + 2 * rs(), kok: 0, gur: 0 });
  const G = { kayit: null, ana,
    ac: (t, v, z = .5) => { ana.gain.cancelScheduledValues(t); ana.gain.setTargetAtTime(v, t, z); },
    // filmde kesme: onceki planin tek sesleri hizla soner, yanki kuyrugu kalir
    kes: t => { for (const q of canli) if (q.bit > t) q.g.gain.setTargetAtTime(0, t, .035); m = null; H.clear(); },
    adim: (d, t, dt) => {
      const ilk = !m; m ||= sifir(); const z = ilk ? 0 : .05, yeniHal = d.hal !== m.hal, kov = d.hal === 'kov' || d.hal === 'kap' || d.hal === 'bagir', yak = d.var ? S(d.uz, 16, 5) : 0;
      // ---- yer: kapista her sey kesilir, geride yalniz cene ve dip kalir
      if (d.kap && !m.kap) { yaz(hepsi.gain, 0, t, .018); cal('kapan', t, .75, son); } else if (!d.kap && (m.kap || ilk)) { H.delete(hepsi.gain); hepsi.gain.cancelScheduledValues(t); yaz(hepsi.gain, 1, t, m.kap ? .7 : 0); }
      // ---- ortam: avci yaklasinca bocekler ve kuslar susar; nefes tutunca orman geri cekilir
      yaz(ortam.gain, d.tut ? .07 : kov ? .62 : 1 - .35 * yak, t, ilk ? .02 : d.tut ? .22 : .6); yaz(perde.frequency, d.tut ? 480 : 14000, t, ilk ? .02 : d.tut ? .2 : .35);
      const hy = kov ? 0 : S(d.var ? d.uz : 40, 11, 26); yaz(hayat.gain, hy, t, ilk ? .02 : hy > .5 ? 2 : .25); yaz(bocek.gain, 1 - S(d.gun, .45, .9), t, 1); m.kus -= dt; if (m.kus < 0) { m.kus = kar(7, 1.1, S(d.gun, .3, 1)) * (.5 + rs()); const p = cx.createStereoPanner(); p.pan.value = rs() * 1.7 - .85; p.connect(hayat); p.connect(ykO); if (hy > .3) cal('kus', t, .05 + .07 * rs(), p, .85 + .3 * rs()); }
      // ---- dinozor
      koy(agiz, goreli(d, d.dx, d.dy, d.dz), t, z); yaz(agizF.frequency, 1200 + 9000 * S(d.uz, 34, 5), t, z); const s = Math.sin(d.nf * TAU), var1 = d.var && !d.kap ? 1 : 0, zor = d.hal === 'kov' ? 1.5 : 1;
      yaz(nv.gain, var1 * zor * (.36 + .30 * d.koku) * (d.tut ? .8 : 1) * S(-s, .12, .85), t, ilk ? .02 : .035); yaz(na.gain, var1 * zor * (.13 + .10 * d.koku) * (d.tut ? .7 : 1) * S(s, .2, .9), t, ilk ? .02 : .035);
      yaz(hir.gain, var1 * (d.hal === 'kov' ? .85 : d.tut ? .05 : d.hal === 'yanas' || d.hal === 'kokla' ? .17 : d.hal === 'gel' || d.hal === 'ara' ? .15 : .06) * (.7 + .3 * -s), t, ilk ? .02 : .12);
      if (d.koku > .35 && s > 0) { m.kok -= dt; if (m.kok < 0) { m.kok = .155 + .05 * rs(); cal('kok', t, .30 * d.koku, agizF, .8 + .14 * rs()); } } else m.kok = 0;
      if (yeniHal && var1) { if (d.hal === 'bagir') { if (d.ht < .2) cal('kukre', t, 2.4, agiz); } else if (d.hal === 'kap') cal('atil', t, 1.5, agiz); else if (!ilk && (d.hal === 'dinle' || d.hal === 'kokla' || d.hal === 'ara')) cal('homurtu', t, d.hal === 'dinle' ? .5 : .3, agizF, .92 + .16 * rs()); }
      if (d.hal === 'kov') { m.gur -= dt; if (m.gur < 0) { m.gur = 1.1 + .7 * rs(); cal('homurtu', t, .9, agizF, 1.12 + .2 * rs()); } } else m.gur = .7;
      // ---- oyuncu
      for (const o of d.o || []) { if (o === 'adim') { const g = d.com > .5 ? .10 : .20 + .26 * d.kos; if (d.su) cal('su', t, g * .42, oyn, .85 + .3 * rs()); cal('yer', t, (d.su ? .5 : 1) * g, oyn, (d.com > .5 ? .82 : .92) + .2 * rs()); } else if (o === 'inis') { cal('inis', t, .5, oyn); if (d.su) cal('su', t, .4, oyn, .7); } else if (o === 'solu') cal('oal', t, .5, oyn, .8, 0); else if (o === 'fisek') cal('mandal', t, .34, oyn); else if (o === 'at') cal('at', t, .35, oyn);
        else if (o[0] === 'd' && !d.kap) { const k = goreli(d, o[1], 0, o[2]), h = d.dv > 3 ? 1 : .72; calYer('dadim', t, 1.7 * h, k, .92 + .14 * rs()); if (o[3]) calYer('dsu', t, .55 * h, k, .8 + .2 * rs()); } else if (o[0] === 't') calYer(o[3] ? 'su' : 'tas', t, .9, goreli(d, o[1], 0, o[2])); }
      if (d.tut && !m.tut) cal('oal', t, .26, oyn, .95); else if (!d.tut && m.tut && !d.kap) { cal('uzunver', t + .03, .40, oyn); m.solT = 1.7; }
      // kosunca solur, kalp: nefes tutarken ve kovalamacada
      const yor = Math.max(1 - d.dayan * 1.25, d.kos > .5 ? .22 : 0); m.solT -= dt; if (!d.tut && !d.kap && !d.kazan && yor > .1 && m.solT < 0) { m.sol ^= 1; m.solT = kar(.95, .42, S(yor, .1, .9)); cal(m.sol ? 'oal' : 'over', t, .10 + .22 * kis(yor, 0, 1), oyn, .95 + .12 * rs()); }
      const kk = d.kap ? 0 : d.tut ? .30 : d.hal === 'kov' ? .24 : d.hal === 'kokla' ? .16 : 0; m.kalp -= dt; if (kk && m.kalp < 0) { m.kalp = d.hal === 'kov' ? .43 : d.tut ? .72 : .80; cal('kalp', t, kk, oyn); } else if (!kk) m.kalp = Math.max(m.kalp, .15);
      m.hal = d.hal; m.tut = d.tut; m.kap = d.kap; } };
  return G;
}
// kare kaydindan ses: L = [{kayit, bas, sure}] ; bas: planin kayitta basladigi an. Tek akista calar, kesmede ortam surer
export async function filmSesi(L, sr = 48000, kuyruk = 0) {
  const top = L.reduce((a, q) => a + q.sure, 0) + kuyruk, cx = new OfflineAudioContext(2, Math.ceil(top * sr), sr), M = sesKur(cx); M.kayit = []; M.ana.gain.value = 1; let t0 = 0;
  for (const q of L) { if (t0) M.kes(t0); const n = q.kayit.length, h = q.dt; for (let i = Math.round(q.bas / h); i < Math.min(n, Math.round((q.bas + q.sure) / h)); i++) M.adim(q.kayit[i], t0 + i * h - q.bas, h); t0 += q.sure; }
  if (kuyruk) M.kes(t0); const b = await cx.startRendering(); return { b, olay: M.kayit };
}
export const wav = b => { const n = b.length, c = b.numberOfChannels, d = new DataView(new ArrayBuffer(44 + n * c * 2)), y = (o, s) => [...s].forEach((h, i) => d.setUint8(o + i, h.charCodeAt(0))); y(0, 'RIFF'); d.setUint32(4, 36 + n * c * 2, true); y(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, c, true); d.setUint32(24, b.sampleRate, true); d.setUint32(28, b.sampleRate * c * 2, true); d.setUint16(32, c * 2, true); d.setUint16(34, 16, true); y(36, 'data'); d.setUint32(40, n * c * 2, true); const K = Array.from({ length: c }, (_, i) => b.getChannelData(i)); let o = 44; for (let i = 0; i < n; i++) for (const k of K) { d.setInt16(o, kis(k[i], -1, 1) * 32767, true); o += 2; } return new Blob([d.buffer], { type: 'audio/wav' }); };
