// Orman: zemin (camur, su, yaprak ortusu), agaclar, egreltiler, atkuyruklari, kutukler, kayalar, zerreler. Hepsi kodla
import * as THREE from 'three';
import { dokuYap } from './dokular.js';
import { gur, ss, kis } from '../yapim/govde.mjs';
const kar = THREE.MathUtils.lerp, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const OU = { uZ: { value: 0 }, uKare: { value: 0 }, uDino: { value: new THREE.Vector4(0, 0, 0, 0) }, uHal: { value: Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, -99, 0)) }, tYanD: { value: null }, uIz: { value: Array.from({ length: 20 }, () => new THREE.Vector4(0, 0, 0, -1)) }, uKamK: { value: new THREE.Vector3() }, tYan: { value: null }, uYanM: { value: new THREE.Matrix4() } };
// dinozorun gelis yolu (z azalir): x = yol(z)
export const yol = z => 1.2 + 2.6 * Math.sin(z * .075 + .4) * ss(2, 22, z);
export const zemin = (x, z) => { const d = Math.abs(x - yol(z)), y = ss(5.5, 1.5, d); return (gur(x * .11, 0, z * .11) * .55 + gur(x * .32, 4, z * .32) * .16) * (1 - y * .75) + gur(x * 1.1, 9, z * 1.1) * .035 * (1 - y * .4) - y * .16 + ss(9, 30, Math.abs(x)) * .9 * (1 - ss(56, 70, z) * .8) + .05 - ss(55, 66, z) * ss(118, 84, z) * ss(34, 16, Math.abs(x - 2)) * .75; }; // 55 m'den sonra gol
export const SU = -.115, VAR = { x: yol(46), z: 46 }; // varis: iki dev agacin arasi
export const KUTUK = [[-7.6, 17.2, 2.8, 20.6, .42], [9.5, 9.4, 5.2, 16.4, .32], [VAR.x - 4.3, 46.4, VAR.x - 4.3, 46.41, 1.9], [VAR.x + 4.4, 45.7, VAR.x + 4.4, 45.71, 2.1]]; // devrik govdeler: x0,z0,x1,z1,r
const GN = `float hh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ return n3(p)*.55+n3(p*2.07+3.1)*.29+n3(p*4.3+7.7)*.16; }`;
let sayac = 0;
// ortak malzeme: dunya konumu vW, dunya normali vWN; renk parcasi c, gRo, gAO, gN(dunya) doldurur
export function mal(o) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 1, ior: 1.4, side: o.iki ? 2 : 0, ...(o.par || {}) }); if (o.gecir) m.defines = { ...m.defines, GECIRGEN: 1 }; const ad = 'orman' + sayac++; m.customProgramCacheKey = () => ad;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, OU, o.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vWN, vL; varying vec2 vU; varying vec4 vO; varying vec3 vS; uniform float uZ; uniform vec4 uDino; uniform vec3 uKamK; ${GN} ${o.vd || ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vL=position; vU=uv; vO=vec4(1.); vS=vec3(0.);
#ifdef USE_INSTANCING
mat4 iM=instanceMatrix;
#else
mat4 iM=mat4(1.);
#endif
vec3 nn=normal; { ${o.v || ''} } vec4 wp0=modelMatrix*iM*vec4(transformed,1.); { ${o.vw || ''} } vW=wp0.xyz; vWN=mat3(modelMatrix)*mat3(iM)*nn;`).replace('#include <project_vertex>', 'vec4 mvPosition=viewMatrix*wp0; gl_Position=projectionMatrix*mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition=wp0;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vWN, vL; varying vec2 vU; varying vec4 vO; varying vec3 vS; uniform float uZ; uniform vec4 uIz[20]; float gRo=.8,gAO=1.,gSu=0.; uniform sampler2D tYan; uniform mat4 uYanM; vec3 gGec=vec3(0.), gN; uniform float uKare; float esik(vec2 u,float b,float e){ float zr=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588*mod(uKare,64.),vec2(.06711056,.00583715)))); e*=mix(.45,1.55,zr); float l=max(0.,.5*log2(max(dot(dFdx(u),dFdx(u)),dot(dFdy(u),dFdy(u)))*b*b)); return e/(1.+l*.42); } ${GN} ${o.fd || ''}`)
      .replace('#include <color_fragment>', `gN=normalize(vWN); ${o.iki ? 'if(!gl_FrontFacing) gN=-gN;' : ''} vec3 c=vec3(.5); float uz=length(vViewPosition); ${o.f} if(!(dot(gN,gN)>.0)) gN=vec3(0.,1.,0.); if(!(dot(c,vec3(1.))>=0.)) c=vec3(.05); diffuseColor.rgb=c; gN=normalize((viewMatrix*vec4(gN,0.)).xyz);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRo;').replace('#include <normal_fragment_maps>', 'normal=gN;')
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO*gAO; reflectedLight.directDiffuse*=mix(.5,1.,gAO);' + (o.son || ''));
  };
  return m;
}
function golgeMal(o) { // alfa kesimli golge
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: 2 }); const ad = 'golge' + sayac++; m.customProgramCacheKey = () => ad;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, o.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU; uniform sampler2D tM;').replace('#include <alphatest_fragment>', 'if(vU.x>-.5&&texture2D(tM,vU).r<.32) discard;'); }; return m;
}
// ---- geometri toplayici
class Ag { constructor() { this.p = []; this.n = []; this.u = []; this.i = []; } nokta(p, n, u, v) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.u.push(u, v); return this.p.length / 3 - 1; } dort(a, b, c, d) { this.i.push(a, b, c, b, d, c); } geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); return g; } }
function egrelti(rs, yp, cift, seg, boy, kal0 = 1.15, buk0 = 1.25) { // tam geometrili egrelti: sap + yan yapraklar
  const A = new Ag(); for (let k = 0; k < yp; k++) {
    const yon = k / yp * 6.283 + (rs() - .5) * .6, L = boy * (.75 + .4 * rs()), kal = kal0 + .28 * rs(), buk = buk0 + .8 * rs(), dn = (rs() - .5) * .5; let p = V(Math.cos(yon) * .03, 0, Math.sin(yon) * .03), once = null; const yol = [], N = cift;
    for (let i = 0; i <= N; i++) { const t = i / N, e = kal - buk * Math.pow(t, 1.35), a = yon + dn * t * t, d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)); yol.push({ p: p.clone(), d }); p = p.clone().addScaledVector(d, L / N); }
    for (let i = 0; i <= N; i++) { const { p, d } = yol[i], yan = V().crossVectors(d, V(0, 1, 0)).normalize(), ust = V().crossVectors(yan, d), r = .0065 * boy * (1.1 - .85 * i / N), a = A.nokta(p.clone().addScaledVector(yan, -r), ust, -1, i / N), b = A.nokta(p.clone().addScaledVector(yan, r), ust, -1, i / N); if (once) A.dort(once[0], once[1], a, b); once = [a, b]; }
    for (let i = 2; i < N; i++) { const t = i / N, { p, d } = yol[i], yan = V().crossVectors(d, V(0, 1, 0)).normalize(), ust = V().crossVectors(yan, d).normalize(), w = L * .235 * Math.pow(Math.sin(Math.PI * Math.pow(kis(.10 + .90 * t, 0, 1), .62)), .8) * (.9 + .2 * rs()), en = L / N * 1.13;
      for (const s of [1, -1]) { const ac = kar(1.38, .85, t) + (rs() - .5) * .12, y = V().addScaledVector(yan, s * Math.sin(ac)).addScaledVector(d, Math.cos(ac)).addScaledVector(ust, .10 + (rs() - .5) * .16).normalize(), g = V().crossVectors(ust, y).normalize(); let o = null; for (let j = 0; j <= seg; j++) { const q = j / seg, c = p.clone().addScaledVector(y, w * q).addScaledVector(V(0, -1, 0), w * (.21 + .18 * Math.sin(yon + t * 5)) * q * q), nn = ust.clone().addScaledVector(y, .35 * q).normalize(), a = A.nokta(c.clone().addScaledVector(g, -en * .5), nn.clone().addScaledVector(g,.31), 0, q), b = A.nokta(c.clone().addScaledVector(g, en * .5), nn.clone().addScaledVector(g,-.31), 1, q); if (o) A.dort(o[0], o[1], a, b); o = [a, b]; } } }
  } return A.geo();
}
const fark = a => Math.atan2(Math.sin(a), Math.cos(a));
// govde: dilimli dip, budaklar, egri dogrultu. kirik>0: tepesi kopuk. Donen nesne: geo, P(a,y) yuzey noktasi, dal uclari
function govde(rs, { H = 42, R = .5, yan = 64, kat = 56, lob = 6, dip = 1.1, egri = 1, kirik = 0, budak = 5, dal = 8, us = 2.1, kapak = false }) {
  const A = new Ag(), sd = rs() * 90, ex = (rs() - .5) * egri, ez = (rs() - .5) * egri, N = V(), L = Array.from({ length: lob }, (_, k) => ({ a: (k + (rs() - .5) * .7) / lob * 6.283, g: .35 + .9 * rs(), w: .20 + .20 * rs(), u: .8 + .9 * rs() })), B = Array.from({ length: budak }, () => ({ a: rs() * 6.283, y: 1.2 + rs() * 10, r: .5 * R * (.5 + rs()), g: (rs() < .3 ? -.16 : .20) * R }));
  const yr = (a, y) => { const yp = Math.max(0, y); let r = R * (1 - (kirik ? .25 : .76) * Math.pow(kis(y / H, 0, 1), 1.1)), c = 0, c2 = 0; if (yp < R * 14 + 3) for (const l of L) { const d = fark(a - l.a) / l.w, e = Math.exp(-d * d) * l.g; c += e * Math.exp(-yp / (l.u * R * 1.25 + .12)); c2 += e * Math.exp(-yp / (R * 5 + .8)); } r *= 1 + .22 * Math.exp(-yp / (R * 1.6 + .2)) + dip * c + .20 * c2; r += R * .07 * gur(Math.cos(a) * 1.4 + sd, y * .45, Math.sin(a) * 1.4) + R * .035 * gur(Math.cos(a) * 4 + sd, y * 1.3, Math.sin(a) * 4); for (const b of B) { const dy = y - b.y; if (Math.abs(dy) < b.r * 3) { const d = fark(a - b.a) * R; r += b.g * Math.exp(-(d * d + dy * dy * .6) / (b.r * b.r)); } } // Siluete de çıkan kabuk sırtları
    if (yp < 16 && yan >= 60) {
      const q = a + .045 * Math.sin(sd + a * 4 + y * 1.3), n = Math.round(yan * .23);
      r += Math.min(.029, R * .047) * (.62 * Math.sin(q * n + sd) + .43 * Math.sin(q * (n + 7) - y * .83)) * ss(16, 8, yp);
    }
    return r; };
  const P = (a, y) => { const r = yr(a, y), t = y / H; return V(Math.cos(a) * r + ex * H * .05 * t * t * 2 + .14 * R * Math.sin(y * .33 + sd), y, Math.sin(a) * r + ez * H * .05 * t * t * 2 + .14 * R * Math.cos(y * .29 + sd)); };
  const ust = a => kirik ? H - kirik * (.5 + .5 * gur(Math.cos(a) * 2.6 + sd, 3, Math.sin(a) * 2.6) + .35 * gur(Math.cos(a) * 9 + sd, 5, Math.sin(a) * 9)) : H;
  for (let k = 0; k <= kat; k++) { const t = Math.pow(k / kat, us); for (let j = 0; j <= yan; j++) { const a = j / yan * 6.28318, y = -.5 + (ust(a) + .5) * t, p = P(a, y); N.crossVectors(P(a, y + .04).sub(p), P(a + .03, y).sub(p)).normalize(); if (N.x * Math.cos(a) + N.z * Math.sin(a) < 0) N.negate(); A.nokta(p, N, j / yan, y); } }
  for (let k = 0; k < kat; k++) for (let j = 0; j < yan; j++) { const a = k * (yan + 1) + j; A.i.push(a, a + yan + 1, a + 1, a + 1, a + yan + 1, a + yan + 2); }
  // Halkalar kesit düzleminde. Kopuk dış kenar iç halkaların biçimini bozmaz.
  if (kirik || kapak) for (const u of kapak ? [0, 1] : [1]) {
    const m=V(), s=u*kat*(yan+1);
    const cevre = j => V().fromArray(A.p, (s+j)*3);
    for (let j=0;j<yan;j++) m.add(cevre(j));
    m.multiplyScalar(1/yan); m.y += (u ? -1 : 1)*R*.115;
    const ekle = p => A.nokta(p,V(0,u?1:-1,0),-3+(p.x-m.x)/R*.45,(p.z-m.z)/R*.45);
    const o=ekle(m);
    for (let j=0;j<=yan;j++) ekle(cevre(j));
    for (let j=0;j<yan;j++) {
      const b=o+j+1;
      if(u) A.i.push(o,b+1,b); else A.i.push(o,b,b+1);
    }
  }
  // Çapraz kırık. Kabuğun altından uzanan kıymıkların kökleri kapak içinde.
  if (kirik && kapak) {
    const m = V().fromArray(A.p, A.p.length - 3*(yan+2));
    const d = (a, t) => P(a, ust(a)).lerp(m, t);
    for (let i=0; i<yan*2; i++) {
      const a=i*2.39996, r=.02+.48*(.5+.5*Math.cos(i*37.7))**2;
      const p=d(a,r), q=d(a+.013+.045*Math.sin(i*4.8)**2,r);
      const v=V(Math.cos(a),0,Math.sin(a));
      const l=(.09+.64*(.5+.5*Math.sin(i*23.557))**5)*R;
      const u=p.clone().lerp(q,.47).addScaledVector(v,-l*.19);
      u.y+=l; p.y-=.034; q.y-=.034;
      const n=V().crossVectors(u.clone().sub(p),q.clone().sub(p)).normalize();
      const m=A.nokta(p,n,-6,1-r);
      A.nokta(u,n,-6,1-r+.025); A.nokta(q,n,-6,1-r);
      A.i.push(m,m+1,m+2);
      const k=A.nokta(p,n.negate(),-6,1-r);
      A.nokta(u,n,-6,1-r+.025); A.nokta(q,n,-6,1-r);
      A.i.push(k,k+2,k+1);
    }
  }
  // Kalkan kabuk parçalarının ucu gölgeden ve siluetten okunur.
  if (yan >= 100 || (kapak && yan >= 64)) {
    for(let i=0;i<Math.round(yan*3.2);i++){
      const a=(i*2.39996+sd)%6.2831853, u=.5+.5*Math.sin(i*173.57+sd), y=.13+u*Math.min(H-kirik-1,10);
      const w=(.018+.059*(.5+.5*Math.cos(3.73*i)))/R;
      const l=.1+.4*(.5+.5*Math.cos(i*13.702+sd));
      for(let j=0;j<=5;j++){
        const t=j/5, c=a+.45*w*Math.sin(t*4+sd+i), h=.035*Math.pow(t,3);
        for(let k=0;k<3;k++){
          const b=c+w*(k-1)*(.22+.48*Math.sin(2.65*t+.3));
          const v=y+l*t+.02*Math.cos(i*59+k*5.51)*t;
          const p=P(b,v), n=V(Math.cos(b),0,Math.sin(b));
          p.addScaledVector(n,h+.019*(1-Math.abs(k-1))-.014);
          const m=A.nokta(p,n.add(V(-Math.sin(b)*.46*(k-1),-.13,Math.cos(b)*.46*(k-1))).normalize(),b/6.2831853,v);
          if(k&&j) A.dort(m-4,m-1,m-3,m);
        }
      }
    }
  }
  const uc = []; for (let q = 0; q < dal; q++) { const y = 1.65 + rs() * Math.min(H * .58, 13), a = rs() * 6.283, L = (.5 + rs() * 2.2) * (rs() < .3 ? .4 : 1), b = P(a, y).multiply(V(.94, 1, .94)), y0 = V(Math.cos(a), .25 - .75 * rs(), Math.sin(a)); let o = -1; const r0 = .028 + .03 * rs() + R * .03; for (let k = 0; k <= 6; k++) { const t = k / 6, c = b.clone().addScaledVector(y0, L * t).add(V(gur(q, t * 2.6, sd) * .4 * t, -.22 * t * t * L + gur(q + 5, t * 3, sd) * .12 * t, gur(q + 9, t * 2.6, sd) * .4 * t)), r = r0 * (1.08 - .85 * t), i0 = A.p.length / 3; if (k > 1) uc.push({ c, r, d: y0 }); for (let j = 0; j <= 6; j++) { const f = j / 6 * 6.283, n = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(Math.cos(f)).add(V(0, Math.sin(f), 0)); A.nokta(c.clone().addScaledVector(n, r), n, j / 6 * .1, t * L); } if (o >= 0) for (let j = 0; j < 6; j++) A.i.push(o + j, i0 + j, o + j + 1, o + j + 1, i0 + j, i0 + j + 1); o = i0; } }
  return { geo: A.geo(), ust, P, yr, uc };
}
// yaprak: ucu sivri, ortadan kivrik. tek yaprak ekler; w genislik, k kivrim
function yapraga(A, p, d, ust, L, w, k = .2, n = 4, vb = 0) { const yan = V().crossVectors(d, ust).normalize(); let o = null; for (let i = 0; i <= n; i++) { const t = i / n, e = w * Math.pow(Math.sin(Math.PI * Math.pow(.04 + .96 * t, .75)), .8) * (i === n ? 0 : 1), c = p.clone().addScaledVector(d, L * t).addScaledVector(ust, -k * L * t * t), nn = ust.clone().addScaledVector(d, 2 * k * t).normalize(), a = A.nokta(c.clone().addScaledVector(yan, -e).addScaledVector(ust, e * .35), nn.clone().addScaledVector(yan, .35).normalize(), 0, vb + t), m = A.nokta(c, nn, .5, vb + t), b = A.nokta(c.clone().addScaledVector(yan, e).addScaledVector(ust, e * .35), nn.clone().addScaledVector(yan, -.35).normalize(), 1, vb + t); if (o) { A.dort(o[0], o[1], a, m); A.dort(o[1], o[2], m, b); } o = [a, m, b]; } }
// tac: gercek dallar + ucuna dogru sik igne kartlari
function tac(rs, { H, R, y0, n, L0, L1, kart = 8, kl = 1.15, sat = 2, kol = 3, egim = 0, tup = true }) {
  const A = new Ag(); for (let k = 0; k < n; k++) { const t = (k + .5) / n, y = kar(y0, H * .985, Math.pow(t, .9)), a = k * 2.39996 + rs() * .9, L = kar(L0, L1, Math.pow(t, 1.15)) * (rs() < .14 ? .3 : .55 + .8 * rs()), el = kar(-.18, .42, t) + egim + (rs() - .5) * .55, bk = (rs() - .5) * .7, yol = q => { const f = a + bk * q * q; return V(Math.cos(f) * (R * .4 + L * q), y + L * (el * q - .42 * q * q + .16 * q * q * q), Math.sin(f) * (R * .4 + L * q)); };
    if (tup) { let o = -1; for (let i = 0; i <= 5; i++) { const q = i / 5, c = yol(q), r = (.012 + .011 * L) * (1.05 - q), i0 = A.p.length / 3; for (let j = 0; j <= 4; j++) { const f = j / 4 * 6.283, nn = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(Math.cos(f)).add(V(0, Math.sin(f), 0)); A.nokta(c.clone().addScaledVector(nn, r), nn, -1, q); } if (o >= 0) for (let j = 0; j < 4; j++) A.i.push(o + j, i0 + j, o + j + 1, o + j + 1, i0 + j, i0 + j + 1); o = i0; } }
    for (let c = 0; c < kart; c++) { const son = c === kart - 1, q = son ? .86 : .14 + .80 * (c + rs() * .5) / kart, b = yol(q), d0 = yol(Math.min(1, q + .05)).sub(yol(q - .05)).normalize(), yan = V().crossVectors(V(0, 1, 0), d0).normalize(), s = c % 2 ? 1 : -1, d = d0.clone().multiplyScalar(son ? 1 : .55).addScaledVector(yan, son ? 0 : s * (.65 + .4 * rs())).add(V(0, -.08 - .25 * rs(), 0)).normalize(), l = kl * (1.1 - .45 * q) * (.75 + .5 * rs()) * Math.min(1, .35 + L * .3), tip = (c * 7 + k + Math.floor(bk * 31)) & 3, w = l * (.50 + .115 * tip), us = V(rs() - .5, 1.5, rs() - .5).normalize(), g = V().crossVectors(d, us).normalize(), nk = V().crossVectors(g, d).normalize(); if (nk.y < 0) nk.negate(); const nn = V(Math.cos(a) * .55, 1, Math.sin(a) * .55).add(d.clone().multiplyScalar(.3)).normalize(); let o = null; for (let j = 0; j <= sat; j++) { const e = j / sat, p = b.clone().addScaledVector(d, l * e).add(V(0, -l * (.13 + .13 * tip) * e * e + .16 * l * Math.pow(e, 5), 0)), S = []; for (let i = 0; i < kol; i++) { const u = i / (kol - 1), yy = Math.abs(u - .5) * 2; S.push(A.nokta(p.clone().addScaledVector(g, (u - .5) * w).addScaledVector(nk, -yy * yy * w * (.11 + .07 * tip) + (u - .5) * Math.sin(e * 4 + k) * w * .36), nn.clone().addScaledVector(g, (u - .5) * .9).normalize(), (u * .99 + .005 + (tip & 1)) * .5, (e * .99 + .005 + (tip >> 1)) * .5)); } if (o) for (let i = 0; i < kol - 1; i++) A.dort(o[i], o[i + 1], S[i], S[i + 1]); o = S; } } }
  return A.geo();
}
// dallardan sarkan yosun sakali
function sakal(rs, uc, sik = 14) { const A = new Ag(); for (const u of uc) for (let k = 0; k < sik; k++) { if (rs() < .35) continue; const L = (.15 + 1.1 * rs() * rs()) * (1 + u.r * 6), f = rs() * 6.283, w = .0036 + .0074 * rs(), p = u.c.clone().addScaledVector(u.d, (rs() - .5) * .14).add(V(0, u.r * .13, 0)), g = V(Math.cos(f), 0, Math.sin(f)); let o = null; for (let i = 0; i <= 4; i++) { const t = i / 4, c = p.clone().add(V(gur(p.x * 9 + t * 2, k, p.z * 9) * .10 * t, -L * t, gur(p.z * 9 + t * 2, k + 4, p.x * 9) * .10 * t)), e = w * (1.15 - t) * (1 + .5 * Math.sin(i * 2 + k)), n = V(-g.z, .3, g.x).normalize(), a = A.nokta(c.clone().addScaledVector(g, -e), n, 0, t), b = A.nokta(c.clone().addScaledVector(g, e), n, 1, t); if (o) A.dort(o[0], o[1], a, b); o = [a, b]; } } return A.geo(); }
// govdeye tirmanan sarmasik
function sarmasik(rs, G, yolS, boy, ol = .075) { const A = new Ag(); for (let k = 0; k < yolS; k++) { let a = rs() * 6.283, y = 0; const H = boy * (.4 + .7 * rs()), e = rs() * 9; while (y < H) { y += .013 + .013 * rs(); a += .05 * gur(e, y * 1.1, 2) + (rs() - .5) * .05; const s = (rs() - .5) * .42 * (1 - .6 * y / H), p = G.P(a + s, y), n = p.clone().sub(G.P(a + s, y).multiply(V(.8, 1, .8))).setY(0).normalize(), d = V(rs() - .5, -.55 - rs(), rs() - .5).addScaledVector(n, .35).normalize(), us = n.clone().addScaledVector(V(rs() - .5, rs() * .6, rs() - .5), .7).normalize(); yapraga(A, p.addScaledVector(n, .012), d, us.addScaledVector(d, -us.dot(d)).normalize(), ol * (.6 + .8 * rs()), ol * .36 * (.7 + .5 * rs()), .25, 3); } } return A.geo(); }
function otG(rs, n, boy, yay, en = .006, r0 = .07) { const A = new Ag(); for (let k = 0; k < n; k++) { const f = rs() * 6.283, r = Math.sqrt(rs()) * r0, L = boy * (.45 + .75 * rs()), a = f + (rs() - .5) * 1.6, d = V(Math.cos(a), 0, Math.sin(a)), g = V(-d.z, 0, d.x), eg = yay * (.4 + rs()); let o = null; for (let i = 0; i <= 4; i++) { const t = i / 4, c = V(Math.cos(f) * r, 0, Math.sin(f) * r).addScaledVector(d, L * eg * t * t).add(V(0, L * (t - .38 * eg * t * t), 0)), e = en * (1 - Math.pow(t, 1.8)) + .0004, nn = V(0, 1, 0).addScaledVector(d, -.6).normalize(), x = A.nokta(c.clone().addScaledVector(g, -e), nn, 0, t), z = A.nokta(c.clone().addScaledVector(g, e), nn, 1, t); if (o) A.dort(o[0], o[1], x, z); o = [x, z]; } } return A.geo(); }
function yoncaG(rs, n) { const A = new Ag(); for (let k = 0; k < n; k++) { const f = rs() * 6.283, r = Math.sqrt(rs()) * .16, h = .03 + .07 * rs(), p = V(Math.cos(f) * r, h, Math.sin(f) * r), f0 = rs() * 6.283; for (let j = 0; j < 4; j++) { const a = f0 + j * 1.571 + (rs() - .5) * .3; yapraga(A, p, V(Math.cos(a), .12, Math.sin(a)).normalize(), V(-Math.cos(a) * .12, 1, -Math.sin(a) * .12).normalize(), .032 + .024 * rs(), .015, .3, 3); } } return A.geo(); }
function cubukG(rs) { const A = new Ag(), kol = (p, d, L, r, der) => { let o = -1; const sg = 6, sd = rs() * 40; for (let i = 0; i <= sg; i++) { const t = i / sg, c = p.clone().addScaledVector(d, L * t).add(V(gur(sd, t * 3, 1), .5 * gur(sd + 7, t * 3, 1), gur(sd + 3, t * 3, 1)).multiplyScalar(.10 * L)), q = r * (1.05 - .7 * t), i0 = A.p.length / 3, g = V().crossVectors(d, V(0, 1, 0)).normalize(), u = V().crossVectors(g, d); for (let j = 0; j <= 5; j++) { const f = j / 5 * 6.283, n = g.clone().multiplyScalar(Math.cos(f)).addScaledVector(u, Math.sin(f)); A.nokta(c.clone().addScaledVector(n, q), n, j / 5 * .2, t * L); } if (o >= 0) for (let j = 0; j < 5; j++) A.i.push(o + j, o + j + 1, i0 + j, o + j + 1, i0 + j + 1, i0 + j); o = i0; if (der && i > 1 && i < 6 && rs() < .7) kol(c, d.clone().multiplyScalar(.7).addScaledVector(g, rs() < .5 ? .8 : -.8).add(V(0, .3 * rs(), 0)).normalize(), L * (.25 + .3 * rs()), q * .55, 0); } }; kol(V(-.5, 0, 0), V(1, 0, 0), 1, .016, 1); return A.geo(); }
function mantarG(rs) { const A = new Ag(); for (let k = 0; k < 7; k++) { const f = rs() * 6.283, r = .02 + .09 * rs(), h = .03 + .07 * rs(), R = .014 + .028 * rs(), ex = (rs() - .5) * .03, ez = (rs() - .5) * .03, pr = [[.22, 0], [.17, .6], [.2, .92], [.95, .86], [1, .95], [.8, 1.18], [.42, 1.32], [0, 1.36]]; const s0 = A.p.length / 3; pr.forEach(([q, y], i) => { for (let j = 0; j <= 9; j++) { const a = j / 9 * 6.283, yy = i < 3 ? y * h : h * .92 + (y - .92) * R * 1.8; A.nokta(V(Math.cos(f) * r + ex * yy / h + Math.cos(a) * R * q, yy, Math.sin(f) * r + ez * yy / h + Math.sin(a) * R * q), V(Math.cos(a), i < 3 ? 0 : i === 3 ? -1 : i * .35 - 1, Math.sin(a)).normalize(), i < 4 ? 0 : 1, i / 7); } }); for (let i = 0; i < 7; i++) for (let j = 0; j < 9; j++) { const a = s0 + i * 10 + j; A.i.push(a, a + 10, a + 1, a + 1, a + 10, a + 11); } } return A.geo(); }
function atkuyrugu(rs) { // bogumlu sap + bogumlarda igne halkasi
  const A = new Ag(); for (let k = 0; k < 7; k++) { const a = rs() * 6.28, r = .03 + rs() * .20, H = .45 + rs() * .75, eg = V((rs() - .5) * .34, 1, (rs() - .5) * .34), b = V(Math.cos(a) * r, 0, Math.sin(a) * r), nk = t => b.clone().addScaledVector(eg, H * t).add(V(eg.x * t * t * .35, 0, eg.z * t * t * .35)); let o = -1; const kt = 10;
    for (let i = 0; i <= kt; i++) { const t = i / kt, c = nk(t), w = .0095 * (1.1 - .85 * t), i0 = A.p.length / 3; for (let j = 0; j <= 6; j++) { const f = j / 6 * 6.283, n = V(Math.cos(f), 0, Math.sin(f)); A.nokta(c.clone().addScaledVector(n, w), n, j / 6, t * kt); } if (o >= 0) for (let j = 0; j < 6; j++) A.i.push(o + j, i0 + j, o + j + 1, o + j + 1, i0 + j, i0 + j + 1); o = i0; }
    for (let i = 3; i < kt; i++) { const t = i / kt, c = nk(t), L = .13 * (1.15 - .85 * t) * (.8 + .4 * rs()), f0 = rs() * 6.28; for (let j = 0; j < 9; j++) { const f = f0 + j / 9 * 6.283, d = V(Math.cos(f), .55 + .35 * rs(), Math.sin(f)).normalize(), y = V(-Math.sin(f), 0, Math.cos(f)), n = V(0, 1, 0), p1 = c.clone().addScaledVector(d, L * .6), p2 = c.clone().addScaledVector(d, L).add(V(0, -L * .22, 0)), e = .0021; const q0 = A.nokta(c.clone().addScaledVector(y, -e), n, -1, .5), q1 = A.nokta(c.clone().addScaledVector(y, e), n, -1, .5), q2 = A.nokta(p1.clone().addScaledVector(y, -e), n, -1, .5), q3 = A.nokta(p1.clone().addScaledVector(y, e), n, -1, .5), q4 = A.nokta(p2, n, -1, .5); A.dort(q0, q1, q2, q3); A.i.push(q2, q3, q4); } } }
  return A.geo(); }
function kaya(rs, ay = 5) { const g = new THREE.IcosahedronGeometry(1, ay), p = g.attributes.position, s = rs() * 50; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i).normalize(), k = 1 + .34 * gur(v.x * 1.3 + s, v.y * 1.3, v.z * 1.3) + .12 * gur(v.x * 3.2 + s, v.y * 3.2, v.z * 3.2) + .03 * gur(v.x * 9, v.y * 9 + s, v.z * 9); p.setXYZ(i, v.x * k, v.y * k * .62, v.z * k); } const h = g; h.computeVertexNormals(); const n = h.attributes.normal; for (let i = 0; i < p.count; i++) { const v = V().fromBufferAttribute(p, i), e = .02, f = q => { const w = q.clone(); w.y /= .62; const l = w.length(); w.normalize(); return l - (1 + .34 * gur(w.x * 1.3 + s, w.y * 1.3, w.z * 1.3) + .12 * gur(w.x * 3.2 + s, w.y * 3.2, w.z * 3.2) + .03 * gur(w.x * 9, w.y * 9 + s, w.z * 9)); }, c = f(v); const N = V(f(v.clone().add(V(e, 0, 0))) - c, f(v.clone().add(V(0, e, 0))) - c, f(v.clone().add(V(0, 0, e))) - c).normalize(); n.setXYZ(i, N.x, N.y, N.z); } return h; }
export const tohum = () => { let sd = 20261; return () => (sd = (sd * 16807) % 2147483647) / 2147483647; };
export const SINIR = [-21, 21, -7, 54];
export function agacYer(rs) {
  // ---- agac yerleri: once elle secilmis on plan, sonra serpme
  const agac = [[-3.6, 6.5, .72], [5.9, 5.2, .55], [-6.4, 12.5, .95], [7.6, 13.5, .85], [-4.9, 21, .6], [9.6, 23, 1.05], [-9.8, 25, 1.1], [5.6, 31, .62], [-5.8, 35, .8], [-2.4, -3.5, .6], [4.2, -5, .8]].map(a => [...a]);
  const uygun = (x, z, m) => Math.abs(x - yol(z)) > 3.6 && agac.every(a => Math.hypot(a[0] - x, a[1] - z) > m + a[2]) && Math.hypot(x, z) > 3.2; let den = 0; while (agac.length < 190 && den++ < 9000) { const x = (rs() - .5) * 96, z = -16 + rs() * 104; if (uygun(x, z, 2.1)) agac.push([x, z, .22 + .62 * Math.pow(rs(), 1.6)]); }
  for (const a of agac) if (a[1] > VAR.z - 2 && Math.abs(a[0] - VAR.x) < 6.5 + (a[1] - VAR.z) * .22) a[0] += 300; // kapinin ardi acik (sira bozulmasin diye silinmez)
  // cevre: oynanan alanin disi da orman (ayri tohum, icerideki sira bozulmaz)
  { let q = 991; const r2 = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let n = 0, d2 = 0; n < 70 && d2 < 3000; d2++) { const x = (r2() - .5) * 90, z = -46 + r2() * 38; if (agac.every(a => Math.hypot(a[0] - x, a[1] - z) > 2 + a[2])) { agac.push([x, z, .3 + .6 * r2()]); n++; } } }
  return agac;
}
import { altOrtu } from './bitki.js';

export function ormanKur(rend, gunYon, sinema = true, FIS = []) {
  const rs = tohum(), kok = new THREE.Group(), T = {}, cog = sinema ? 1 : .5, OCAR = 2.6; for (const [a, b] of [['kabuk', 2048], ['levha', 2048], ['toprak', 1024], ['ortu', 2048], ['kiris', 1024], ['lob', 512], ['igne', 2048]]) T[a] = dokuYap(rend, a, b); const golgeli = [], yansiyan = [], hucreler = [], gizli = [];
  const agac = agacYer(rs), ic = agac.filter(a => a[0] < 200);
  // yukseklik haritasi: su derinligi ve kiyi icin
  const YX = 640, YZ = 1024, yuk = new Float32Array(YX * YZ); for (let j = 0; j < YZ; j++) for (let i = 0; i < YX; i++) yuk[i + YX * j] = zemin(-40 + 80 * (i + .5) / YX, -16 + 128 * (j + .5) / YZ); const yukT = new THREE.DataTexture(yuk, YX, YZ, THREE.RedFormat, THREE.FloatType); yukT.minFilter = yukT.magFilter = THREE.LinearFilter; yukT.needsUpdate = true;
  // ---- egrelti ve golge haritasi (zemin karartma)
  const egr = [], egr2 = [], AB = 512, yerAO = new Float32Array(AB * AB), AO = (x, z, r, g) => { const c = (v, o) => (v - o) / 100 * AB; for (let j = Math.floor(c(z - r, -20)); j <= c(z + r, -20); j++) for (let i = Math.floor(c(x - r, -50)); i <= c(x + r, -50); i++) if (i >= 0 && j >= 0 && i < AB && j < AB) { const d = Math.hypot((i + .5) * 100 / AB - 50 - x, (j + .5) * 100 / AB - 20 - z); yerAO[i + AB * j] = Math.min(1, yerAO[i + AB * j] + g * ss(r, r * .3, d)); } };
  for (const a of ic) AO(a[0], a[1], a[2] * 3.4, .8);
  const ekE = (x, z, s, L = egr) => { L.push([x, z, s]); AO(x, z, s * .75, .38); }, bosmu = (x, z, m = 1.25) => !ic.some(a => Math.abs(a[0] - x) < 4 && Math.hypot(a[0] - x, a[1] - z) < a[2] * m), fisekU = (x, z) => FIS.some(f => Math.hypot(f[0] - x, f[1] - z) < 2.6);
  for (const [x, z, s] of [[-1.25, 1.35, 1.0], [1.45, 1.6, .92], [-2.2, 2.6, 1.1], [2.7, 2.7, 1.12], [-.95, -.8, 1], [1.1, -.9, 1], [-3.2, 1.0, 1.1], [3.3, .8, 1.05], [-3.9, 3.7, 1.2], [4.3, 3.8, 1.15], [-2.9, 4.9, .9], [3.9, 6.3, .95]]) ekE(x, z, s);
  for (let i = 0; i < 6000 && egr.length < 900; i++) { const x = (rs() - .5) * 70, z = -10 + rs() * 74, d = Math.abs(x - yol(z)); if (d < 2.3 + rs() * 1.6 || Math.hypot(x, z) < 1.7 || gur(x * .16 + 40, 0, z * .16) < -.18 + .3 * rs() || agac.some(a => Math.hypot(a[0] - x, a[1] - z) < a[2] * 1.25)) continue; ekE(x, z, .55 + .65 * rs()); }
  // ikinci kat: govde diplerinde ve acikliklarda kume kume egrelti
  for (let i = 0; i < 9000 && egr2.length < 1500 * cog; i++) { let x, z; if (rs() < .45) { const a = ic[Math.floor(rs() * ic.length)], f = rs() * 6.283, r = a[2] * (1.5 + 1.8 * rs()) + .2; x = a[0] + Math.sin(f) * r; z = a[1] + Math.cos(f) * r; } else { x = (rs() - .5) * 64; z = -12 + rs() * 78; } const d = Math.abs(x - yol(z)); if (d < 2.5 || Math.hypot(x, z) < 2 || gur(x * .21 + 11, 3, z * .21) < -.12 + .22 * rs() || !bosmu(x, z, 1.35) || fisekU(x, z)) continue; ekE(x, z, .35 + .75 * rs() * rs() + .1, egr2); }
  const aoT = new THREE.DataTexture(Uint8Array.from({ length: AB * AB * 4 }, (_, i) => i % 4 === 0 ? yerAO[i >> 2] * 255 : 255), AB, AB); aoT.magFilter = aoT.minFilter = THREE.LinearFilter; aoT.needsUpdate = true; const uAO = { tYer: { value: aoT } }, YER = `uniform sampler2D tYer; float yerG(vec2 p){ return texture2D(tYer,vec2((p.x+50.)/100.,(p.y+20.)/100.)).r; }`;
  // ---- zemin
  let zeminSade; { const N = 480, A = new Ag(), f = (t, a, b, m) => { const s = t * 2 - 1; return m + Math.sign(s) * Math.pow(Math.abs(s), 1.9) * (s < 0 ? m - a : b - m); }; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = f(i / N, -75, 75, 0), z = f(j / N, -45, 125, 9), e = .06, y = zemin(x, z), n = V(zemin(x - e, z) - zemin(x + e, z), 2 * e, zemin(x, z - e) - zemin(x, z + e)).normalize(); A.nokta(V(x, y, z), n, x, z); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; A.i.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
    const m = mal({ u: { ...uAO, tT: { value: T.toprak }, tO: { value: T.ortu } }, fd: `uniform sampler2D tT,tO; ${YER} float yolX(float z){ return 1.2+2.6*sin(z*.075+.4)*smoothstep(2.,22.,z); }`, f: `
vec2 p=vW.xz; float ao=yerG(p); float dy=abs(p.x-yolX(p.y)); float k1=f3(vec3(p*.55,1.)), k2=f3(vec3(p*2.3,4.)), k3=f3(vec3(p*9.,7.)), k0=n3(vec3(p*.13,21.));
vec4 t1=texture2D(tT,p*.62), t2=texture2D(tT,mat2(.8,-.6,.6,.8)*p*2.7), o1=texture2D(tO,p*.95), o2=texture2D(tO,mat2(.6,.8,-.8,.6)*p*1.55+.3);
float cam=smoothstep(3.4,1.0,dy+(k1-.5)*3.4+(k2-.5)*1.6); vec2 g=t1.rg*.034*.62+t2.rg*.010*2.7; float h=(t1.b-.5)*.05+(t2.b-.5)*.014;
float iz=0., izk=0.; for(int i=0;i<20;i++){ vec4 q=uIz[i]; if(q.w<0.) continue; vec2 d=p-q.xy; if(dot(d,d)>1.6) continue; float sn=sin(q.z),cs=cos(q.z); d=vec2(d.x*cs-d.y*sn,d.x*sn+d.y*cs); float r=9.; r=min(r,length(d*vec2(1.,.95))-.20); r=min(r,length(vec2(d.x,d.y-clamp(d.y,0.,.62)))-.105); vec2 e=mat2(.90,.44,-.44,.90)*d; r=min(r,length(vec2(e.x,e.y-clamp(e.y,0.,.46)))-.10); e=mat2(.90,-.44,.44,.90)*d; r=min(r,length(vec2(e.x,e.y-clamp(e.y,0.,.46)))-.10); r+=(k3-.5)*.05; float b=smoothstep(.05,-.05,r)*q.w; iz=max(iz,b); izk=max(izk,smoothstep(.16,.03,abs(r-.06))*(1.-b)*q.w); }
h-=iz*.11; h+=izk*.05; g+=vec2(dFdx(izk-iz*1.4),dFdy(izk-iz*1.4))*0.;
vec3 cc=mix(vec3(.060,.043,.029),vec3(.150,.110,.072),k3*.6+t2.b*.5); cc*=.75+.5*t1.b; cc=mix(cc,cc*vec3(1.25,1.02,.78),k0);
float id1=o1.a, id2=o2.a; vec3 oc=mix(vec3(.105,.050,.020),vec3(.300,.165,.062),id1); oc=mix(oc,vec3(.125,.120,.045),step(.74,fract(id1*7.3))); oc=mix(oc,vec3(.330,.225,.110),step(.86,fract(id1*13.1))); oc=mix(oc,vec3(.060,.034,.020),step(.72,fract(id1*3.7)));
vec3 oc2=mix(vec3(.075,.042,.022),vec3(.190,.112,.055),id2); float us=step(o2.b,o1.b); vec3 ov=mix(oc2,oc,us)*(.30+1.15*max(o1.b,o2.b)); vec2 og=mix(o2.rg*.030*1.55,o1.rg*.036*.95,us);
float yos=smoothstep(.46,.62,f3(vec3(p*.7,11.))+.16*(k3-.5)+.12*ao)*(1.-cam*.8); float ort=1.-cam; ort=max(ort,smoothstep(.62,.68,o1.b+.16*k2)*cam*.9*(1.-iz)); float cip=smoothstep(.52,.66,f3(vec3(p*.45,33.))+.1*(k3-.5)); ort*=1.-.75*cip*(1.-yos);
c=mix(cc,ov,ort); g=mix(g,og,ort); float ys=n3(vec3(p*75.,2.)); vec3 yc=mix(vec3(.034,.052,.010),vec3(.135,.165,.034),k3*.6+ys*.5)*(.55+.9*ys); c=mix(c,yc,yos*.92); g=mix(g,t2.rg*.02+(vec2(n3(vec3(p*48.,5.)),n3(vec3(p*48.,15.)))-.5)*.9,yos*.7);
float su=vW.y+h*.8+(k2-.5)*.09-iz*.05, kiyi=smoothstep(${SU.toFixed(3)}+.17,${SU.toFixed(3)}+.01,su), bir=smoothstep(.60,.72,f3(vec3(p*1.1,51.)))*cam*(1.-ort)*.7; kiyi=max(kiyi,bir);
gRo=mix(mix(.90,.62,cam),.24,kiyi*(1.-.6*ort)); gRo=mix(gRo,.70,ort*(1.-kiyi)); gRo=mix(gRo,.88,yos*(1.-kiyi)); c*=mix(1.18,.7,kiyi); g*=mix(1.,.55,kiyi*(1.-ort)); g+=izk*.16*vec2(k3-.5,k2-.5);
gN=normalize(gN-vec3(g.x,0.,g.y)); gAO=mix(1.,.46,ao)*(.68+.32*mix(t1.b,max(o1.b,o2.b),ort))*(1.-.45*iz); c*=mix(1.,.81,ao);
float film=smoothstep(.51,.61,k2+.33*(k1-.5)-h*3.)*(1.-yos)*(.85-.4*ort);
float nem=max(film,iz);
gRo=mix(gRo,.18,nem); gN=normalize(mix(gN,vec3(0.,1.,0.),nem*.66));
c*=1.-.41*nem;
vec3 pu=dFdx(vW), pv=dFdy(vW);
float kab=.026*izk-.06*iz;
vec3 du=cross(pv,gN), dv=cross(gN,pu);
float det=dot(pu,du);
gN=normalize(max(abs(det),1e-8)*gN-sign(det)*(dFdx(kab)*du+dFdy(kab)*dv));` }); const M = new THREE.Mesh(A.geo(), m); M.receiveShadow = true; M.frustumCulled = false; kok.add(M);
    const I2 = []; for (let j = 0; j < N; j += 2) for (let i = 0; i < N; i += 2) { const a = j * (N + 1) + i, b = a + 2 * (N + 1); I2.push(a, b, a + 2, a + 2, b, b + 2); } const ince = M.geometry.index, kaba = new THREE.Uint32BufferAttribute(I2, 1); zeminSade = v => M.geometry.setIndex(v ? kaba : ince); }
  // ---- cogaltma: hucrelere bolunur, uzakliga gore sade ag ya da gizli
  // Gövde, budak yosunu ve sarmaşık aynı dönüşü paylaşır.
  const donus = new WeakMap();
  const mat = l => { const aci = l.ry ?? rs() * 6.28; if (!donus.has(l)) donus.set(l, aci); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(l.rx || 0, donus.get(l), l.rz || 0, 'YXZ')); return new THREE.Matrix4().compose(V(l.x, l.y, l.z), q, typeof l.s === 'number' ? V(l.s, l.s, l.s) : l.s); };
  const orn = (geo, m, L, { gm = null, golge = true, gsay = 1, uz = null, hucre = 12, yan = false, alici = true } = {}) => { if (!sinema) hucre *= OCAR; const G = Array.isArray(geo) ? geo : [geo], K = new Map(); for (const l of L) { const a = uz ? Math.floor(l.x / hucre) + ',' + Math.floor(l.z / hucre) : 'h'; (K.get(a) || K.set(a, []).get(a)).push(l); }
    for (const P of K.values()) { const Mt = P.map(mat), M = G.map(g0 => { const g = new THREE.BufferGeometry(); for (const q in g0.attributes) g.setAttribute(q, g0.attributes[q]); g.setIndex(g0.index); if (!g0.boundingSphere) g0.computeBoundingSphere(); g.boundingSphere = g0.boundingSphere; const I = new THREE.InstancedMesh(g, m, P.length); /* her hucreye ayri kabuk, ortak veri: VAO yeniden baglanmaz */ Mt.forEach((q, i) => I.setMatrixAt(i, q)); I.userData.gsay = Math.max(1, Math.round(P.length * gsay)); I.receiveShadow = alici; I.castShadow = golge; if (gm) I.customDepthMaterial = gm; if (!uz) I.frustumCulled = false; I.matrixAutoUpdate = false; I.computeBoundingSphere(); kok.add(I); return I; }); if (golge) golgeli.push(M[Math.min(1, M.length - 1)]); if (yan) yansiyan.push(M[M.length - 1]); else gizli.push(...M);
      if (uz) { const x = P.reduce((a, l) => a + l.x, 0) / P.length, z = P.reduce((a, l) => a + l.z, 0) / P.length, r = Math.max(...P.map(l => Math.hypot(l.x - x, l.z - z))); hucreler.push({ x, z, r, M, yan, ince: !gm && uz[uz.length - 1] <= 42, uz: uz.map(u => u * (sinema ? 1.35 : .72)) }); M.forEach((q, i) => { q.visible = i === Math.min(1, M.length - 1); }); } } };
  // acilista butun aglar bir kez karta yuklenir: oynarken ilk gorunuste takilma olmaz
  const isit = f => { const L = hucreler.flatMap(h => h.M), g = L.map(m => m.visible); L.forEach(m => { m.visible = true; m.frustumCulled = false; }); f(); L.forEach((m, i) => { m.visible = g[i]; m.frustumCulled = true; }); };
  // aynada yalniz sade bicimler cizilir
  const ayna = ac => { for (const h of hucreler) if (h.yan) { if (ac) { h.go = h.M.map(m => m.visible); const v = h.go.some(q => q); h.M.forEach((m, i) => { m.visible = v && i === h.M.length - 1; }); } else h.M.forEach((m, i) => { m.visible = h.go[i]; }); } };
  // hafif ayar: ince otlarin yarisi (egreltiler kalir, oyuncu onlarin arkasina saklanir)
  const seyrelt = v => { for (const h of hucreler) if (h.ince) for (const m of h.M) m.count = Math.ceil(m.instanceMatrix.count * (v ? .5 : 1)); };
  const sade = { v: false }, gorun = (x, z) => { for (const h of hucreler) { const d = Math.hypot(h.x - x, h.z - z) - h.r * .7, n = h.uz.length - 1; let k = sade.v ? (d < h.uz[n] * (h.uz[n] > 100 ? 1 : .6) ? n : -1) : h.uz.findIndex(u => d < u); for (let i = 0; i < h.M.length; i++) h.M[i].visible = i === k; } };
  // Gövdenin ekseni yatık kütükte de yerel Y. Doku çevrede tam tur kapanır.
  const kabukM = (R, ek = '') => mal({
    u: { tK: { value: T.kabuk }, tL: { value: T.levha }, tT: { value: T.toprak } },
    fd: 'uniform sampler2D tK,tL,tT;',
    v: `vO.x=position.y; vO.y=hh(floor(iM[3].xyz*3.)+.5);
      // Koşu hattının iki yanında levhalı çam ve açık gri kabuk
      ${sinema && !ek ? `
      if(distance(iM[3].xz,vec2(-2.4,-3.5))<.03) vO.y=.38;
      if(distance(iM[3].xz,vec2(2.005,-9.051))<.03) vO.y=.908;` : ''}
      vO.z=length(iM[1].xyz);
      vO.w=max(1.,floor(length(iM[0].xyz)*${(R * Math.PI).toFixed(3)}*(.83+.39*vO.y)+.5));
      vS=normalize(iM[1].xyz);`, f: `
vec3 y=normalize(vS), tt=normalize(cross(gN,y)+vec3(1e-3,0.,7e-4));
float bz=f3(vW*vec3(.85,.38,.85)), in3=f3(vW*vec3(8.,5.,8.));
float tur=${ek === 'CAM' ? '1.' : ek.includes('LIF') ? '0.' : 'step(.49,fract(vO.y*4.6))'};
float gri=${ek ? '0.' : 'step(.88,fract(vO.y*2.16))'};
float boy=.27+.13*fract(vO.y*7.7);
vec2 uv=vec2(vU.x*vO.w,vU.y*vO.z*boy)+vO.y*vec2(7.3,5.2);
uv+=vec2(.23,.185)*(bz-.5)+vec2(.024,-.031)*(in3-.5);
vec2 dx=dFdx(uv), dy=dFdy(uv);
if(uz<${sinema ? '15.' : '7.'}&&vU.x>-1.&&gri<.5){
  vec3 Vw=normalize(cameraPosition-vW);
  vec2 ad=vec2(dot(Vw,tt)*.5,dot(Vw,y)*boy)/max(dot(Vw,gN),.32)*.045*smoothstep(${sinema ? '15.,8.' : '7.,4.'},uz);
  const int N=${sinema ? 16 : 5};
  float o=0., ec=1.;
  for(int i=1;i<=N;i++){
    float d=float(i)/float(N);
    float h=tur>.5?textureGrad(tL,uv-ad*d,dx,dy).b:textureGrad(tK,uv-ad*d,dx,dy).b;
    float e=1.-h-d;
    if(e<=0.){ o=mix(o,d,ec/max(ec-e,.0001)); break; }
    o=d; ec=e;
  }
  uv-=ad*o;
}
vec4 k=tur>.5?textureGrad(tL,uv,dx,dy):textureGrad(tK,uv,dx,dy);
vec2 sc=vec2(5.,4.13);
vec4 k2=textureGrad(tK,uv*sc+.37,dx*sc,dy*sc);
vec2 g=k.rg*vec2(.019,.011)+k2.rg*vec2(.009,.006);
g=g*inversesqrt(1.+dot(g,g)*.27);
vec3 kc=mix(vec3(.181,.098,.06),vec3(.205,.158,.112),tur);
kc*=mix(.64,1.47,fract(vO.y*12.2))*(.24+.63*k.a+.94*bz);
c=mix(vec3(.032,.016,.009),kc,smoothstep(.15,.83,k.b));
c*=.28+.82*k2.b+.48*in3;
c*=mix(.54,1.30,smoothstep(.34,.66,k2.a+.24*(in3-.5)));
${sinema ? `
  vec2 st=vec2(2.,1.4);
  vec4 plak=textureGrad(tL,uv*st+.55,dx*st,dy*st);
  float kopuk=(1.-tur)*(.4+.54*smoothstep(.35,.6,bz))*(1.-smoothstep(6.,22.,uz));
  c*=1.-.8*kopuk*smoothstep(.76,.13,plak.b);
  g+=clamp(plak.rg*vec2(.009,.006),-1.,1.)*kopuk;
` : ''}
if(gri>.5){
 float sch=smoothstep(.60,.74,f3(vW*vec3(8.,36.,8.))+.1*(k2.b-.5));
 c=mix(vec3(.28,.26,.218)*(.32+.92*bz+.36*in3),vec3(.058,.04,.028),sch);
 g*=.16+sch*.45; k.b=.76;
}
float yh=${ek.includes('YAT') ? '.2+.0*vO.x' : 'max(0.,vO.x*vO.z)'}; float yn0=n3(vW*53.); float lk=smoothstep(.60,.715,f3(vW*3.1+5.)+.40*(in3-.5)+.24*(yn0-.5))*smoothstep(.45,.75,k.b); c=mix(c,mix(vec3(.195,.245,.165),vec3(.265,.255,.190),k2.b),lk*(.24+.62*yn0));
float yos=smoothstep(.475,.66,bz*.55+in3*.22+.364*exp(-yh/1.46)+.095*gN.z+.055*gN.x+${ek.includes('YAT') ? '.64' : '.24'}*gN.y+.18*(k.b-.5)-.05+.14*(yn0-.5)); float yn1=n3(vW*96.), yn2=n3(vW*25.);
${sinema ? `
  // Eğik köklerde tek yönden izdüşüm uzun çizgiler bırakır.
  vec3 aks=pow(abs(gN),vec3(4.));
  aks/=max(.001,aks.x+aks.y+aks.z);
  vec4 tane=texture2D(tT,vW.zy*5.9)*aks.x
           +texture2D(tT,vW.xz*5.3+.35)*aks.y
           +texture2D(tT,vW.xy*5.6+.16)*aks.z;
  yos*=.74+.26*smoothstep(.31,.57,in3+.24*(yn2-.5));
` : 'vec4 tane=texture2D(tT,vec2(vW.x-.61*vW.z,vW.y+.72*vW.z)*4.7);'}
float kirinti=clamp(tane.b*1.4+.19*yn1,0.,1.); vec3 yc=mix(vec3(.026,.042,.008),vec3(.150,.185,.034),yn1*.26+yn2*.21+.47*kirinti); yc=mix(yc,vec3(.150,.120,.030),smoothstep(.6,.85,n3(vW*4.+9.))*.4); float obek=smoothstep(.25,.75,f3(vW*7.5)); c=mix(c,yc*(.52+.7*kirinti)*(.64+.63*obek),yos*.95); g+=yos*(vec2(f3(vW*7.5+vec3(0.,.12,0.)),f3(vW*7.5+vec3(.12,0.,0.)))-f3(vW*7.5))*3.2; g=mix(g,g*.34+clamp(tane.rg*.023,-.63,.63)+(vec2(yn1,n3(vW*112.+9.))-.5)*.52+(vec2(yn2,n3(vW*21.+9.))-.5)*.6,yos);
gRo=mix(.80-.12*k2.b,.95,yos); float akis=smoothstep(.55,.75,f3(vW*vec3(3.,.25,3.)+20.))*(1.-yos); c*=mix(1.,.52,akis); gRo=mix(gRo,.44,akis);
float recine=smoothstep(.68,.78,n3(vW*vec3(40.,3.,40.))+.2*(k2.b-.5))*akis;
c=mix(c,vec3(.45,.17,.027)*(.4+yn2),recine); gRo=mix(gRo,.18,recine);
if(vU.x<-1.){
  vec2 kes=(vU+vec2(3.,0.))/.45;
  float hl=length(kes)+.054*(bz-.5)+.033*(in3-.5)+.016*(yn2-.5);
  float yaz=smoothstep(-.2,.94,sin(hl*151.+3.4*sin(hl*17.)+2.6*yn2+1.15*yn1));
  float catlak=(1.-smoothstep(.006,.057,abs(sin(atan(kes.y,kes.x)*8.+in3*.22))))*smoothstep(.22,.82,hl);
  c=mix(vec3(.171,.091,.038),vec3(.277,.173,.077),yaz);
  c*=.57+.78*in3-.52*catlak; c*=.51+.51*yn1+.37*yn2;
  c*=.31+.69*smoothstep(.08,.47,hl+.15*in3);
  if(vU.x< -5.) c=vec3(.318,.20,.097)*(.42+yn2+.27*in3);
  g=vec2(in3-.5,yn2-.5)*.65; gRo=.88; yos=0.; k.b=.67;
}
c*=mix(.65,1.34,kirinti);
gN=normalize(gN-tt*g.x-y*g.y); gAO=mix(.28,1.,smoothstep(.0,.55,k.b)); gAO=mix(gAO,.55+.5*yn1,yos*.75)*mix(.30,1.,smoothstep(-.05,.8,yh)${ek.includes('YAT') ? '*0.+1.' : ''});` });
  const igneMf = rk => mal({ iki: true, gecir: true, u: { tM: { value: T.igne } }, fd: 'uniform sampler2D tM;', v: 'vO.y=hh(floor(iM[3].xyz*3.)+.5); vO.z=length(position.xz);', vw: 'if(uv.x>-.5){ float s=sin(uZ*.8+wp0.x*.4+wp0.z*.3)*.5+sin(uZ*1.9+wp0.x*1.3+wp0.y)*.2; wp0.xyz+=vec3(s*.05,s*.045,s*.04)*(fract(uv.y*2.)+.4*vO.z*.3); }', f: `float od=step(vU.x,-.5); vec4 m=od>.5?vec4(1.,1.,0.,1.):texture2D(tM,vU); if(m.r<esik(vU,2048.,.40)) discard; float q=n3(vW*.6), q2=n3(vW*5.); vec3 a1=vec3(.034,.056,.018), a2=mix(vec3(.133,.198,.044),vec3(.080,.138,.064),vO.y); c=mix(a1,a2,m.b*.5+q*.35+fract(vU.y*2.)*.38*(1.-od)); c=mix(c,vec3(.150,.105,.040),smoothstep(.80,.95,q2+.12*m.b)*.6*(1.-od)); c=mix(c,vec3(.075,.052,.034),m.g); gRo=mix(.52,.85,m.g); gGec=mix(c*vec3(1.48,1.56,.70),vec3(0.),m.g); gAO=mix(.40,1.,smoothstep(.05,1.,vO.z/${rk.toFixed(2)}));` }), igneM = igneMf(3.4);
  const igneG = golgeMal({ u: { tM: { value: T.igne } } });
  // sarkan ve yapisan bitkiler
  const sakalM = mal({ iki: true, gecir: true, vw: 'float s=sin(uZ*.9+wp0.x*.9+wp0.z*.7)+.4*sin(uZ*2.3+wp0.y*3.); wp0.xz+=vec2(.05,.035)*s*uv.y*uv.y;', f: 'float q=n3(vW*30.);  c=mix(vec3(.040,.055,.026),vec3(.18,.205,.107),q); gGec=c*.35; gRo=.95; gAO=.8;' });
  const sarM = mal({ iki: true, gecir: true, v: 'vO.y=hh(floor(position*23.));', f: 'float d=abs(vU.x-.5)*2.; c=mix(vec3(.038,.071,.012),vec3(.091,.166,.033),vO.y); c=mix(c,vec3(.130,.150,.060),smoothstep(.16,.03,d)*.6); c=mix(c,vec3(.170,.065,.020),step(.93,vO.y)); float damar=smoothstep(.77,1.,sin(vU.y*41.-d*4.+d*d)); c*=.65+.56*n3(vW*96.)+.47*damar; c+=vec3(.035,.038,.014)*smoothstep(.1,.025,d); gRo=.37; gGec=c*vec3(.5,.5,.2); gAO=.88;' });
  // ---- agaclar: 4 dev + 3 ince + 2 kirik bicim. Tac gercek dallardan; uzakta sade
  const raflar = [];
  const rafEkle = (G, liste, R) => {
    for (const l of liste) {
      if (Math.abs(l.x) > 22 || l.z < -10 || l.z > 55 || R < .35) continue;
      const aci = l.ry ?? donus.get(l), m = mat({ ...l, ry: aci });
      for (let k = 0; k < (sinema ? 4 : 2); k++) {
        if (k > 0 && Math.sin(l.z*2.5+k*8) > .6) continue;
        const a = k * 2.38 + l.z * .82;
        const p = G.P(a, .55 + (k * 1.22 + Math.abs(l.x * .49)) % 4.7);
        p.x -= .018 * Math.cos(a); p.z -= .018 * Math.sin(a);
        p.applyMatrix4(m);
        raflar.push({ x:p.x, y:p.y, z:p.z, ry:aci + Math.PI/2 - a, s:V(.93 + .39*Math.cos(k+l.z), .76+.35*Math.sin(l.x*2+k), .96+.42*Math.sin(l.x+k*7)) });
      }
    }
  };
  const boyA = a => a[2] < .36 ? (a[2] * 733 % 1 < .22 ? 'kirik' : 'ince') : 'dev', TIP = { dev: [], ince: [], kirik: [] }; ic.forEach(a => TIP[boyA(a)].push(a)); const yerA = (a, R, e = 1) => ({ x: a[0], z: a[1], y: zemin(a[0], a[1]) - .05, s: V(a[2] / R, e * (.86 + .28 * rs()), a[2] / R) });
  const cev = []; { let q = 4242; const r2 = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const f = r2() * 6.283, r = 58 + 44 * r2(), x = Math.sin(f) * r, z = 24 + Math.cos(f) * r; if (zemin(x, z) < SU + .05) continue; cev.push([x, z, .35 + .75 * r2()]); } } // ufuk ormani
  const dik = (L, R, n, H, ay, cok) => { for (let v = 0; v < n; v++) { const G = govde(rs, { ...ay, H: H + v * 3, R, yan: sinema ? 136 : 66, kat: sinema ? 86 : 60 }), Gu = govde(rs, { ...ay, H: H + v * 3, R, yan: 22, kat: 18, dal: 3 }), T0 = L.filter((_, i) => i % n === v), Y = T0.filter(a => !cev.includes(a)).map(a => yerA(a, R)), Uf = T0.filter(a => cev.includes(a)).map(a => yerA(a, R)), M = kabukM(R), hc = sinema ? 16 : 20; orn(Gu.geo, M, Uf, { uz: [400], hucre: 60, yan: true }); orn([G.geo, Gu.geo], M, Y, { uz: [30, 400], hucre: hc, yan: true }); rafEkle(G,Y,R); if (G.uc.length) orn(sakal(rs, G.uc), sakalM, Y, { golge: false, uz: [26], hucre: 16 }); if (v % 2 === 0) orn(sarmasik(rs, G, 5, 7, .085 * .5 / R * R / .5), sarM, Y.filter((_, i) => i % 2 === 0), { golge: false, uz: [22], hucre: 16 }); if (cok) { const tk = l => ({ ...l, s: V(1, l.s.y, 1) }), Yt = Y.map(tk), sade = tac(rs, { H: H + v * 3, R, ...cok, n: Math.round(cok.n * (sinema ? .72 : .6)), kart: sinema ? 14 : 6, kl: cok.kl * (sinema ? 1.45 : 1.6), sat: 1, kol: 2, tup: sinema }); orn([tac(rs, { H: H + v * 3, R, ...cok, sat: sinema ? 3 : 2 }), sade], igneM, Yt, { gm: igneG, gsay: .34, uz: [26, 400], hucre: hc, yan: true }); orn(sade, igneM, Uf.map(tk), { gm: igneG, gsay: 0, uz: [400], hucre: 60, yan: true }); } } };
  dik([...TIP.dev, ...cev.filter((_, i) => i % 2)], .6, sinema ? 4 : 2, 40, { dip: 1.0, lob: 7, egri: 1.2 }, { y0: 7.5, n: 108, L0: 5.2, L1: 1.2, kart: sinema ? 32 : 16, kl: sinema ? .92 : 1.1 }); dik([...TIP.ince, ...cev.filter((_, i) => !(i % 2))], .3, sinema ? 3 : 2, 22, { dip: .75, lob: 5, egri: .8, dal: 12 }, { y0: 4.2, n: 84, L0: 2.9, L1: .6, kart: sinema ? 20 : 12, kl: sinema ? .72 : .85 }); dik(TIP.kirik, .3, sinema ? 2 : 1, 6.5, { dip: .9, lob: 6, egri: 2, kirik: 2.2, dal: 5 }, null);
  // yuzeyde kivrilan kokler
  { const A = new Ag(); for (const a of [...ic, [VAR.x - 4.3, 46.4, 1.16], [VAR.x + 4.4, 45.7, 1.26]]) { if (Math.abs(a[0]) > 26 || a[1] < -12 || a[1] > 58) continue; const n = 4 + Math.floor(a[2] * 6); for (let k = 0; k < n; k++) { let f = (k + rs() * .7) / n * 6.283, x = a[0] + Math.cos(f) * a[2] * 1.05, z = a[1] + Math.sin(f) * a[2] * 1.05; const L = a[2] * (3 + 3.6 * rs()) + .4, r0 = a[2] * (.195 + .104 * rs()), sg = 14; let o = -1; for (let i = 0; i <= sg; i++) { const t = i / sg, r = r0 * (1.05 - .92 * t), y = zemin(x, z) + r * (.43 - .93 * t) + r0 * .9 * Math.exp(-t * 7) + r * .5 * gur(x * 2, 3, z * 2), i0 = A.p.length / 3, g = V(-Math.sin(f), 0, Math.cos(f)); for (let j = 0; j <= (sinema ? 14 : 8); j++) { const q = j / (sinema ? 14 : 8) * 6.283, nn = g.clone().multiplyScalar(Math.cos(q)).add(V(0, Math.sin(q), 0)); A.nokta(V(x, y, z).addScaledVector(nn, r * (1 + .15 * Math.sin(q * 3 + i))), nn, j / (sinema ? 14 : 8) * .5, t * L); } if (o >= 0) for (let j = 0; j < (sinema ? 14 : 8); j++) A.i.push(o + j, i0 + j, o + j + 1, o + j + 1, i0 + j, i0 + j + 1); o = i0; f += (gur(x * .9, 7, z * .9) * 1.1 + (rs() - .5) * .35) * .5; x += Math.cos(f) * L / sg; z += Math.sin(f) * L / sg; } } } const M = new THREE.Mesh(A.geo(), kabukM(.2, 'LIF YAT')); M.receiveShadow = true; M.castShadow = true; golgeli.push(M); yansiyan.push(M); kok.add(M); }
  // ---- egrelti ve benzeri: ruzgar, dinozorun govdesi ve oyuncu iter
  const EVf = t => `float k=smoothstep(0.,.9,length(position-vec3(0.,${t.toFixed(2)},0.))); vec3 b=(iM*vec4(0.,0.,0.,1.)).xyz; vO.y=hh(floor(b*7.)); vO.z=clamp((position.y-${(t * .8).toFixed(2)})*1.6,0.,1.); vS=vec3(k);`, EV = EVf(0), EW = `float k=vS.x; float w=sin(uZ*1.1+wp0.x*1.7+wp0.z*1.3)*.5+sin(uZ*2.7+wp0.x*4.1+wp0.z*3.)*.22; wp0.xyz+=vec3(w*.034,-abs(w)*.010,w*.026)*k*k; if(uDino.w>0.){ vec2 yn=vec2(sin(uDino.z),cos(uDino.z)), q=wp0.xz-uDino.xy; float a=clamp(dot(q,yn),-4.5,2.4); vec2 d=q-yn*a; float r=length(d), it=smoothstep(1.35,.2,r)*k*smoothstep(3.2,1.6,wp0.y); wp0.xz+=normalize(d+1e-3)*it*.55; wp0.y-=it*.38; } vec2 dk=wp0.xz-uKamK.xz; float rk=length(dk); wp0.xz+=normalize(dk+1e-3)*smoothstep(.60,.0,rk)*.38*k;`;
  const egrF = `
float sap=step(vU.x,-.5); vec4 m=sap>.5?vec4(1.,1.,0.,1.):texture2D(tM,vU); if(m.r<esik(vU,512.,.42)) discard; float q=n3(vW*1.1), l=n3(vW*23.); float yas=n3(vL*vec3(3.,2.,3.)+vO.y*7.);
if(sap<.5 && yas>.65 && n3(vec3(vU*vec2(8.,28.),yas*17.))>.78) discard;
vec3 y1=vec3(.034,.070,.013), y2=mix(vec3(.120,.180,.034),vec3(.075,.150,.045),vO.y); c=mix(y1,y2,vO.y*.29+q*.31+m.b*.22+yas*.25); c=mix(c,vec3(.185,.115,.032),smoothstep(.69,.88,yas*.63+l*.22+vU.y*.24*(1.-sap))*.88); c*=mix(1.,1.35,m.g*.5); if(sap>.5) c=mix(vec3(.080,.050,.022),vec3(.105,.120,.035),vU.y);
gGec=c*vec3(1.45,1.44,.62)*(1.-m.g*.45)*(1.-sap); gN=normalize(gN+(vec3(n3(vW*9.),n3(vW*9.+5.),n3(vW*9.+11.))-.5)*.45); vec2 hu=vU*vec2(5.,29.);
float dam=smoothstep(.24,.14,length(fract(hu)-.5))*step(.86,hh(vec3(floor(hu),vO.y)))*smoothstep(4.,1.,uz)*(1.-sap);
gN=normalize(gN+dam*vec3(fract(hu.x)-.5,.15,fract(hu.y)-.5)*3.);
gRo=mix(.51,.095,dam); c=mix(c,vec3(.46,.61,.43),dam*.44); gAO=mix(.25,1.,vO.z)*mix(.65,1.,m.a);`;
  const egrMf = t => mal({ iki: true, gecir: true, u: { tM: { value: T.lob } }, fd: 'uniform sampler2D tM;', v: EVf(t), vw: EW, f: egrF }), egrM = egrMf(0), egrG = golgeMal({ u: { tM: { value: T.lob } } }), eg3 = (n, c, b) => [egrelti(rs, n, c, 4, b), egrelti(rs, n - 2, Math.round(c * .66), 2, b), egrelti(rs, 8, 12, 1, b)];
  const yer = e => ({ x: e[0], z: e[1], y: zemin(e[0], e[1]) - .03, s: V(e[2], e[2] * (.85 + .3 * rs()), e[2]), rx: (rs() - .5) * .2, rz: (rs() - .5) * .2 }), tumE = [...egr, ...egr2]; const nE = sinema ? 3 : 2; for (let v = 0; v < nE; v++) orn(eg3([13, 9, 16][v], [30, 26, 34][v], [1.15, .95, 1.3][v]), egrM, tumE.filter((_, i) => i % nE === v).map(yer), { gm: egrG, uz: [6, sinema ? 18 : 14, sinema ? 62 : 46], hucre: 9 });
  // Görsel çerçeve. Saklanma hesabındaki egr listesine katılmaz.
  const on = [[-1.17,6.94,1.87],[3.06,7.23,1.87],[-4.97,27.46,1.04],[-3.7,25.83,1.15],
    [-2.61,40.8,1.46],[1.32,40.89,1.57],[-9.22,6.72,.81],[-11.14,6.59,.66]];
  orn(egrelti(tohum(),11,32,4,1.16,1.30,1.55),egrM,on.slice(sinema ? 0 : 2).map(([x,z,s]) => // ilk ikisi yalniz video kadraji: oyunda baslangicta comelenin gozunu kapatiyordu
    ({x,z,s:z<8 && x>-3 ? V(s*.83,s*1.01,s) : s,ry:x*3.1,y:(z === 40.8 || (sinema && z === 40.89)) ? SU+.015 : zemin(x,z)-.03})),{gm:egrG,uz:[15],hucre:7});
  // ---- agac egreltileri ve genc agaclar: orta kat
  { let qT = 77123; const rT = () => (qT = (qT * 16807) % 2147483647) / 2147483647, acik = [[-5, 26, .6, 31, 2.6], [-9.2, 11, -11.2, 1.8, 3], [1, 5, 1.4, 15, 3]], yolda = (x, z) => acik.some(([a, b, c, d, r]) => { const u = kis(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2), 0, 1); return Math.hypot(x - a - (c - a) * u, z - b - (d - b) * u) < r; }), TF = [], GN = []; for (let i = 0; i < 5000 && (TF.length < 54 || GN.length < 150); i++) { const x = (rT() - .5) * 62, z = -10 + rT() * 74, d = Math.abs(x - yol(z)); if (d < 4.4 || yolda(x, z) || !bosmu(x, z, 1.8) || fisekU(x, z) || zemin(x, z) < SU || (z > 42 && z < 56 && d < 7)) continue; if (i % 3 === 0) { if (TF.length < 54 && !TF.some(q => Math.hypot(q.x - x, q.z - z) < 2.4)) { TF.push({ x, z, y: zemin(x, z) - .05, s: .7 + .55 * rT(), ry: rT() * 6 }); AO(x, z, 1.4, .3); } } else if (GN.length < 150 && !GN.some(q => Math.hypot(q.x - x, q.z - z) < 1.6)) GN.push({ x, z, y: zemin(x, z) - .04, s: .45 + .8 * rT(), ry: rT() * 6, rx: (rT() - .5) * .16, rz: (rT() - .5) * .16 }); }
    for (let v = 0; v < 2; v++) { const H = [2.5, 1.5][v], G = govde(rs, { H, R: .12, yan: 18, kat: 26, lob: 5, dip: .5, dal: 0, us: 1.1, budak: 0 }), L = TF.filter((_, i) => i % 2 === v), tas = g => { g.translate(0, H - .08, 0); return g; }; orn(G.geo, mal({ u: { tK: { value: T.levha } }, fd: 'uniform sampler2D tK;', f: 'vec4 k=texture2D(tK,vec2(vU.x*2.,vU.y*2.2)); float l=n3(vW*vec3(90.,14.,90.)); c=mix(vec3(.020,.013,.009),vec3(.115,.078,.048),k.b*.6+l*.5); c=mix(c,vec3(.070,.100,.022),smoothstep(.55,.75,f3(vW*4.)+.1*l)*.7); gN=normalize(gN+(vec3(l,n3(vW*60.),k.b)-.5)*.9); gRo=.95; gAO=.35+.65*k.b;' }), L, { uz: [70], hucre: 14, yan: true }); orn([tas(egrelti(rs, 17, 40, 4, 2.3, .62, 1.55)), tas(egrelti(rs, 15, 26, 2, 2.3, .62, 1.55)), tas(egrelti(rs, 13, 15, 1, 2.3, .62, 1.55))], egrMf(H), L, { gm: egrG, uz: [12, 30, 75], hucre: 14, yan: true }); }
    for (let v = 0; v < 3; v++) { const H = [4.6, 3.2, 6.4][v], G = govde(rs, { H, R: .05, yan: 9, kat: 14, lob: 3, dip: .4, dal: 0, us: 1.2, budak: 0 }), o = { H, R: .05, y0: .35, n: [64, 50, 78][v], L0: [1.5, 1.2, 1.9][v], L1: .25, egim: .12 }, L = GN.filter((_, i) => i % 3 === v); orn(G.geo, kabukM(.05, 'LIF'), L, { uz: [60], hucre: 14 }); orn([tac(rs, { ...o, kart: sinema ? 24 : 13, kl: sinema ? .46 : .55 }), tac(rs, { ...o, kart: 6, kl: .72, sat: 1, kol: 2, tup: false })], igneMf(1.1), L, { gm: igneG, uz: [16, 70], hucre: 14, yan: true }); } }
  // ---- su kenari: atkuyrugu, saz
  const atM = mal({ iki: true, gecir: true, v: EV, vw: EW, f: `float ig=step(vU.x,-.5), b=fract(vU.y), hl=(1.-ig)*smoothstep(.13,.04,min(b,1.-b)); c=mix(vec3(.060,.110,.030),vec3(.120,.170,.055),vO.y); c=mix(c,vec3(.150,.125,.075),hl*.8); c*=mix(.82+.36*step(.5,fract(vU.x*9.)),1.05,ig); c=mix(c,vec3(.19,.13,.06),smoothstep(.70,1.,vO.y)*.6); gGec=c*mix(vec3(.6,.6,.25),vec3(1.5,1.55,.7),ig); gRo=.55; gAO=mix(.35,1.,vO.z);` }), otM = mal({ iki: true, gecir: true, v: EV, vw: EW, f: 'float t=vU.y; c=mix(vec3(.045,.075,.018),mix(vec3(.105,.150,.036),vec3(.165,.150,.060),vO.y*vO.y),t); c=mix(c,vec3(.200,.150,.075),smoothstep(.75,1.,t)*.6*vO.y); gGec=c*vec3(1.5,1.5,.6); gRo=.55; gAO=mix(.45,1.,t);' });
  { const at = [], sz = []; for (let i = 0; i < 5000 && at.length < 260; i++) { const z = -4 + rs() * 56, x = yol(z) + (rs() < .5 ? -1 : 1) * (1.9 + rs() * 2.6); if (Math.hypot(x, z) < 2.6 || zemin(x, z) > .06 || gur(x * .5, 9, z * .5) < -.05) continue; at.push({ x, z, y: zemin(x, z) - .02, s: .6 + rs() * .7 }); } for (let i = 0; i < 6000 && sz.length < 420 * cog; i++) { const z = -4 + rs() * 70, x = yol(z) + (rs() < .5 ? -1 : 1) * (1.7 + rs() * 4); if (Math.hypot(x, z) < 2.2 || zemin(x, z) > .02 || zemin(x, z) < SU - .10 || gur(x * .45 + 30, 9, z * .45) < .02) continue; sz.push({ x, z, y: zemin(x, z) - .02, s: .7 + rs() * .8 }); } for (let v = 0; v < 3; v++) orn(atkuyrugu(rs), atM, at.filter((_, i) => i % 3 === v), { golge: false, uz: [34], hucre: 12, yan: true }); orn([otG(rs, 26, .95, .5, .0085, .13), otG(rs, 11, .95, .5, .014, .13)], otM, sz, { golge: false, uz: [12, 42], hucre: 10, yan: true }); }
  // ---- alt ortu: ot, yer yoncasi, dokulen yaprak, dal, mantar, tas
  const serp = (say, kos, yap) => { const L = []; for (let i = 0; i < say * 6 && L.length < say; i++) { const x = kar(-24, 24, rs()), z = kar(-9, 56, rs()), d = Math.abs(x - yol(z)), y = zemin(x, z); if (kos(x, z, d, y) && bosmu(x, z, 1.12)) L.push(yap(x, z, y, d)); } return L; };
  orn([otG(rs, 22, .30, .9, .0042, .11), otG(rs, 9, .30, .9, .008, .11)], otM, serp(7000 * cog, (x, z, d, y) => y > SU + .06 && gur(x * .33 + 7, 2, z * .33) > -.06 + .16 * rs() && d > 1.3, (x, z, y) => ({ x, z, y: y - .01, s: .45 + .85 * rs() })), { golge: false, uz: [5, 17], hucre: 6 });
  orn(yoncaG(rs, 13), mal({ iki: true, gecir: true, v: EV, f: 'float d=abs(vU.x-.5)*2.; c=mix(vec3(.030,.068,.016),vec3(.095,.160,.040),vO.y*.6+.4*n3(vW*40.)); c=mix(c,vec3(.150,.190,.080),smoothstep(.15,.02,d)*.5); gGec=c*1.4; gRo=.5; gAO=.7;' }), serp(3600 * cog, (x, z, d, y) => y > SU + .08 && gur(x * .4 + 60, 5, z * .4) > .02 + .1 * rs() && d > 1.6, (x, z, y) => ({ x, z, y, s: .7 + .8 * rs() })), { golge: false, uz: [9], hucre: 6 });
  const yapF = 'float d=abs(vU.x-.5)*2., h1=vO.y, h2=fract(vO.y*7.7); c=mix(vec3(.170,.080,.026),vec3(.360,.205,.070),h1); c=mix(c,vec3(.095,.048,.024),step(.66,h2)); c=mix(c,vec3(.165,.165,.050),step(.88,h2)); c*=.65+.5*n3(vec3(vU*vec2(4.,9.),h1*40.)); c=mix(c,c*.55,smoothstep(.12,.02,d)*.7); gRo=mix(.42,.75,h2); gGec=c*.55; gAO=.89;', yaprakM = mal({ iki: true, gecir: true, v: 'vO.y=hh(floor(iM[3].xyz*37.));', f: yapF }), yapG = (() => { const A = new Ag(); yapraga(A, V(0, 0, -.5), V(0, 0, 1), V(0, 1, 0), 1, .30, .22, 4); return A.geo(); })(), yapG2 = (() => { const A = new Ag(); yapraga(A, V(0, 0, -.5), V(0, 0, 1), V(0, 1, 0), 1, .13, -.25, 4); return A.geo(); })();
  { const L = serp(26000 * cog, (x, z, d, y) => y > SU + .012 && rs() < (d < 2 ? .5 : 1), (x, z, y) => ({ x, z, y: y + .008 + .012 * rs(), s: .045 + .085 * rs() * rs() + .02, rx: (rs() - .5) * .9, rz: (rs() - .5) * .9 })); orn(yapG, yaprakM, L.filter((_, i) => i % 2), { golge: false, uz: [11], hucre: 6 }); orn(yapG2, yaprakM, L.filter((_, i) => !(i % 2)).map(l => ({ ...l, s: l.s * 1.5 })), { golge: false, uz: [11], hucre: 6 });
    // suda yuzenler: kiyiya ve egri akintiya kumelenir
    const Y = []; for (let i = 0; i < 20000 && Y.length < 1500 * cog; i++) { const z = -8 + rs() * 74, x = yol(z) + (rs() - .5) * 8; if (zemin(x, z) > SU - .012 || gur(x * .9, 13, z * .5) < .04 + .22 * rs()) continue; Y.push({ x, z, y: SU + .004, s: .04 + .07 * rs(), rx: (rs() - .5) * .12, rz: (rs() - .5) * .12 }); } orn(yapG, yaprakM, Y, { golge: false, uz: [22], hucre: 8 }); }
  { const L = serp(1500 * cog, (x, z, d, y) => y > SU - .02 && d > .6, (x, z, y) => ({ x, z, y: y + .012, s: .25 + .9 * rs() * rs(), rz: (rs() - .5) * .16 })), M = kabukM(.12, 'LIF YAT'); for (let v = 0; v < 2; v++) orn(cubukG(rs), M, L.filter((_, i) => i % 2 === v), { uz: [18], hucre: 8 }); }
  const mantarM = mal({ v: 'vO.y=hh(floor(iM[3].xyz*9.));', f: 'float s=vU.x; c=mix(vec3(.420,.360,.270),mix(vec3(.420,.170,.055),vec3(.330,.225,.130),vO.y),s); c*=.75+.4*n3(vW*160.); c=mix(c,vec3(.55,.42,.28),smoothstep(.75,.62,vU.y)*s*.7); gRo=.42; gAO=mix(.55,1.,s);' }), mG = [mantarG(rs), mantarG(rs)], MA = []; for (let i = 0; i < 260; i++) { const a = ic[Math.floor(rs() * ic.length)], f = rs() * 6.283, r = a[2] * (1.35 + .7 * rs()), x = a[0] + Math.cos(f) * r, z = a[1] + Math.sin(f) * r; if (Math.abs(x) < 25 && z > -9 && z < 56 && zemin(x, z) > SU + .05) MA.push({ x, z, y: zemin(x, z), s: .7 + rs() }); }
  // kayalar
  const kayaM = mal({ u: { tT: { value: T.toprak }, tK: { value: T.kiris } }, fd: 'uniform sampler2D tT,tK;', f: `vec3 w=pow(abs(gN),vec3(4.)); w/=w.x+w.y+w.z; vec4 a=texture2D(tT,vW.zy*.9)*w.x+texture2D(tT,vW.xz*.9)*w.y+texture2D(tT,vW.xy*.9)*w.z; vec4 k=texture2D(tK,vW.zy*.6)*w.x+texture2D(tK,vW.xz*.6)*w.y+texture2D(tK,vW.xy*.6)*w.z; float q=f3(vW*3.), in2=n3(vW*70.); c=mix(vec3(.062,.060,.056),vec3(.185,.175,.155),a.b*.6+q*.5)*(.45+.7*k.b); c=mix(c,vec3(.27,.27,.21),smoothstep(.62,.70,f3(vW*5.+3.))*.6); float yos=smoothstep(.34,.58,gN.y*.7+q*.6-.12); c=mix(c,mix(vec3(.030,.048,.009),vec3(.140,.175,.034),in2*.6+.4*q)*(.6+.7*in2),yos*.95); float su=smoothstep(.10,.0,vW.y-(${SU.toFixed(3)})); c*=mix(1.,.45,su); gN=normalize(gN-vec3(a.r,0.,a.g)*.045*w.y-vec3(0.,a.g,a.r)*.045*w.x-vec3(a.r,a.g,0.)*.045*w.z+(vec3(in2,n3(vW*50.+3.),n3(vW*50.+7.))-.5)*yos*.9); gRo=mix(mix(.66,.92,yos),.16,su); gAO=.35+.65*k.b;` });
  { const ky = [[-2.65,40.91,.48],[-2.32,40.86,.24],[-2.94,40.68,.27],[1.84, 20.31, .75], [2.23, 20.15, .48], [1.57, 20.09, .39], [5.58, 15.6, .44], [-2.0, 7.6, .55], [3.6, 9.2, .42], [-2.9, 13.2, .38], [5.3, 17.5, .8], [-3.4, 27, .6]].map(([x, z, s]) => ({ x, z, y: z === 20.31 ? .066 : z > 40 ? SU - .049 : zemin(x, z) + s * .12, s })); for (let i = 0; i < 90; i++) { const z = -3 + rs() * 55, x = yol(z) + (rs() < .5 ? -1 : 1) * (1.4 + rs() * 8); if (Math.hypot(x, z) < 1.8) continue; const s = .06 + .24 * rs() * rs(); ky.push({ x, z, y: zemin(x, z) + s * .15, s }); } const kG = [kaya(rs), kaya(rs, 3)]; for (let v = 0; v < 2; v++) orn([kaya(rs, 5), kaya(rs, 3)], kayaM, ky.filter((_, i) => i % 2 === v), { uz: [7, 60], hucre: 10, yan: true }); orn(kaya(rs, 2), kayaM, serp(900 * cog, (x, z, d) => d < 4.5 || rs() < .15, (x, z, y) => ({ x, z, y, s: .012 + .035 * rs() })), { golge: false, uz: [9], hucre: 8 }); }
  // ---- devrik, curuyen govdeler; ustlerinde yosun, mantar, egrelti
  // Kütükteki tüm bitkiler gerçek kesitten başlar. Yerel açı, dünya yukarısına göre.
  const ustU = (G, l, n, mn, eg, aski = null) => {
    const m = mat(l), yukari = V(0,1,0).transformDirection(m.clone().invert());
    const a = Math.atan2(yukari.z,yukari.x);
    const yer = (f, h) => {
      const b = a + f, p = G.P(b, .08 + (G.ust(b) - .44) * rs());
      return p.addScaledVector(V(Math.cos(b),0,Math.sin(b)),h).applyMatrix4(m);
    };
    for(let i=0;i<n;i++){
      const p=yer((rs()-.5)*2.14,-.017);
      if(gur(p.x*1.7,p.y,p.z*1.7)<-.12) continue;
      OT.push({x:p.x,y:p.y,z:p.z,s:.13+.23*rs()});
    }
    for(let i=0;i<mn+eg;i++){
      const p=yer((rs()-.5)*(i<mn?1.75:1.29),i<mn?-.02:-.046);
      (i<mn?MA:ET).push({x:p.x,y:p.y,z:p.z,s:i<mn?.85+rs():.29+.53*rs()});
    }
    if(aski) for(let i=0;i<144;i++){
      const c=yer(Math.PI+(rs()-.5)*1.98,-.025);
      aski.push({c,r:.043,d:V(0,1,0).transformDirection(m)});
    }
  };
  const kM = kabukM(.42, 'LIF YAT'), OT = [], ET = []; { const G = govde(rs, { H: 11, R: .42, yan: 64, kat: 60, us: 1, dip: .45, lob: 5, kirik: .138, kapak: true, dal: 6, egri: .4 }); const govdeler = [{ x: -7.6, z: 17.2, y: zemin(-6, 17) + .32, rx: Math.PI / 2 - .05, ry: 1.25, s: 1 }, { x: 9.5, z: 9.4, y: zemin(8, 9) + .22, rx: Math.PI / 2 - .02, ry: -.55, s: .75 }];
    orn(G.geo,kM,govdeler,{yan:true});
    ustU(G,govdeler[0],900*cog,10,14);
    ustU(G,govdeler[1],500*cog,7,9);
  }
  // varis kapisi: iki dev agac, birine yaslanmis devrik govde
  { const D0 = [[VAR.x - 4.3, VAR.z + .4, 1.5, .6], [VAR.x + 4.4, VAR.z - .3, 1.65, 2.4]]; for (const [x, z, R, ry] of D0) { const G = govde(rs, { H: 46, R, yan: 260, kat: 150, lob: 9, dip: .55, egri: .5, dal: 9, us: 2.4, budak: 9 }), L = [{ x, z, y: zemin(x, z) - .12, ry, s: 1 }]; orn(G.geo, kabukM(R, x < VAR.x ? 'CAM' : 'LIF'), L, { yan: true }); rafEkle(G,L,R); orn(sakal(rs, G.uc, 18), sakalM, L, { golge: false }); orn(sarmasik(rs, G, 9, 7.5, .10), sarM, L, { golge: false }); orn(tac(rs, { H: 46, R, y0: 11, n: 90, L0: 7.5, L1: 2, kart: 11, kl: 1.7 }), igneM, L, { gm: igneG, gsay: 0, yan: true }); }
    const y0 = zemin(VAR.x - 10.2, VAR.z - 2.6) - .2, Yt = govde(rs, { H: 20, R: .78, yan: 120, kat: 110, us: 1, dip: .7, lob: 6, kirik: .68, dal: 9, egri: .7, kapak: true }), t = { x: VAR.x - 10.2, z: VAR.z - 2.6, y: y0, ry: -.16, rz: -1.17, s: 1 }; orn(Yt.geo, kabukM(.78, 'LIF YAT'), [t], { yan: true });
    const sk=[];
    ustU(Yt,t,1700*cog,18,32,sk);
    const S = new THREE.Mesh(sakal(rs,sk,11),sakalM);
    kok.add(S); gizli.push(S);
  }
  orn(otG(rs, 30, .5, 1.3, .012, .5), otM, OT, { golge: false, uz: [22], hucre: 8 }); orn(egrelti(rs, 9, 18, 2, 1.0), egrM, ET, { gm: egrG, uz: [40], hucre: 10 }); for (let v = 0; v < 2; v++) orn(mG[v], mantarM, MA.filter((_, i) => i % 2 === v), { golge: false, uz: [13], hucre: 10 });
  altOrtu({Ag, orn, mal, sinema, zemin, SU, yol, yapraga, kayaM, kaya, cubukG, kM, agac:ic, raflar, EW, EV});
  // ---- dusen yapraklar: oyuncunun cevresinde doner durur
  { const I = new THREE.InstancedMesh(yapG, mal({ iki: true, gecir: true, v: 'vO.y=hh(floor(iM[3].xyz*37.));', vw: `vec3 h=iM[3].xyz, l=(wp0.xyz-h)*${'(.7+.6*h.y)'}; float a=uZ*(1.1+1.6*h.x)+h.z*40., b=.9*sin(uZ*1.7+h.y*30.); l.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*l.xz; l.yz=mat2(cos(b),-sin(b),sin(b),cos(b))*l.yz; vec3 K=vec3(26.,11.,26.), p=vec3(h.x*26.+.8*sin(uZ*.9+h.z*30.)+uZ*.18,h.y*11.-uZ*(.42+.3*h.z),h.z*26.+.8*cos(uZ*.7+h.x*30.)); p=mod(p-uKamK+K*.5,K)-K*.5+uKamK; wp0.xyz=p+l;`, f: yapF }), 110), M = new THREE.Matrix4(); for (let i = 0; i < 110; i++) I.setMatrixAt(i, M.makeScale(.075, .075, .075).setPosition(rs(), rs(), rs())); I.frustumCulled = false; I.receiveShadow = true; kok.add(I); gizli.push(I); }
  // ---- su yuzu: ayna kamerasi, sigda saydam, halka ve kirisim
  const suU = { uZ: OU.uZ, uKare: OU.uKare, tYan: OU.tYan, tYanD: OU.tYanD, uYanM: OU.uYanM, uHal: OU.uHal, tYuk: { value: yukT }, uSR: { value: new THREE.Color() }, uSU: { value: new THREE.Color() }, uGun: { value: gunYon }, uGR: { value: new THREE.Color() }, uYog: { value: .019 } }, su = new THREE.Mesh(new THREE.PlaneGeometry(170, 180).rotateX(-Math.PI / 2).translate(0, SU, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: suU, vertexShader: 'varying vec3 vW; varying float vZ; void main(){ vW=position; vec4 v=viewMatrix*vec4(position,1.); vZ=-v.z; gl_Position=projectionMatrix*v; }', fragmentShader: `varying vec3 vW; varying float vZ; uniform float uZ,uYog,uKare; uniform sampler2D tYan,tYanD,tYuk; uniform mat4 uYanM; uniform vec4 uHal[14]; uniform vec3 uSR,uSU,uGun,uGR; ${GN}
void main(){ vec2 p=vW.xz; float yy=texture2D(tYuk,vec2((p.x+40.)/80.,(p.y+16.)/128.)).r, k2=f3(vec3(p*2.3,4.)), dr=${SU.toFixed(3)}-yy+(k2-.5)*.05+(n3(vec3(p*9.,2.))-.5)*.022; if(dr<.0) discard;
 vec2 g=vec2(0.); float e=.03; vec3 a=vec3(p*1.5+vec2(uZ*.05,uZ*.12),uZ*.22), b=vec3(p*6.,uZ*.5); float n0=n3(a),m0=n3(b); g+=vec2(n3(a+vec3(.06,0.,0.))-n0,n3(a+vec3(0.,.06,0.))-n0)*.30; g+=vec2(n3(b+vec3(.1,0.,0.))-m0,n3(b+vec3(0.,.1,0.))-m0)*.045; float yk=smoothstep(26.,4.,vZ);
 float kop=0.; for(int i=0;i<14;i++){ vec4 q=uHal[i]; float t=uZ-q.z; if(t<0.||t>5.) continue; vec2 d=p-q.xy; float l=length(d)+1e-3, r=t*(.75+.5*q.w)+.10; float z=exp(-pow((l-r)*(5.5-2.5*q.w),2.))*exp(-t*1.15)*q.w; g+=d/l*cos((l-r)*(30.-12.*q.w))*z*.42; kop+=exp(-t*3.)*smoothstep(.55*q.w,.1,l)*q.w; }
 vec3 N=normalize(vec3(-g.x,1.,-g.y)), V0=normalize(cameraPosition-vW); float fr=.07+.93*pow(1.-clamp(dot(N,V0),0.,1.),4.6);
 vec4 c=uYanM*vec4(vW,1.); vec2 u=c.xy/c.w+N.xz*vec2(.55,.9)*min(1.,2.5/vZ+.08); float zr0=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588*mod(uKare,64.),vec2(.06711056,.00583715))))*6.283; vec3 rf=vec3(0.); float dd=0.; for(int i=0;i<6;i++){ float qa=zr0+float(i)*2.4, qr=sqrt((float(i)+.5)/6.); vec2 u2=u+vec2(cos(qa),2.6*sin(qa))*qr*.0013; rf+=min(texture2D(tYan,u2).rgb,vec3(6.)); dd+=texture2D(tYanD,u2).x; } rf/=6.; dd/=6.; float zr=1./((1.-dd)/.06+dd/220.), sis=1.-exp(-max(0.,min(zr,95.)-vZ)*uYog); vec3 R=reflect(-V0,N); float mu=max(dot(R,uGun),0.); rf=mix(rf,mix(uSR,uSU,clamp(R.y*1.6+.1,0.,1.))+uGR*(.03+.10*pow(mu,8.)),sis);
 float alf=1.-exp(-dr*9.); vec3 ic=mix(vec3(.020,.016,.008),vec3(.004,.006,.004),smoothstep(0.,.25,dr))*dot(uSU,vec3(.5)); float film=smoothstep(.62,.80,f3(vec3(p*vec2(1.6,.8)+N.xz,40.))+.12*n3(vec3(p*30.,3.))); ic=mix(ic,vec3(.10,.085,.045)*uSU,film*.10); fr*=1.-film*.2;
 float kiy=smoothstep(0.,.038,dr); vec3 son=(rf*fr+ic*alf*(1.-fr))*kiy; float A=clamp(fr+alf*(1.-fr),0.,1.)*kiy; son+=uSU*kop*.20; A=max(A,min(1.,kop*.5)); gl_FragColor=vec4(son/max(A,.02)*(A>.02?1.:0.),A); }` })); su.frustumCulled = false; su.renderOrder = 5; kok.add(su); gizli.push(su);
  // ---- havada zerreler
  const zer = (() => { const n = sinema ? 3600 : 2600, p = new Float32Array(n * 3), a = new Float32Array(n); for (let i = 0; i < n; i++) { p[i * 3] = rs(); p[i * 3 + 1] = rs(); p[i * 3 + 2] = rs(); a[i] = rs(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('a', new THREE.BufferAttribute(a, 1)); return g; })();
  return { kok, golgeli, agac, zer, T, mal, egr, kaya: () => kaya(rs, 3), kayaM, gorun, ayna, isit, su, suU, yansiyan, gizli, sade, zeminSade, seyrelt };
}
