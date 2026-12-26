// Orman sahnesi: isik, sis, yaklasma ani, serbest bakis ve yurume
import * as THREE from 'three'; import { Motor, cekici } from './motor.js'; import { dinoKur, DU } from './dino.js'; import { ormanKur, agacYer, tohum, OU, zemin, yol, SU, VAR, KUTUK, SINIR } from './orman.js'; import { kutuKur } from './kutu.js'; import { avciKur, izleKafa, KAP_SN } from './avci.js'; import { oyuncuKur, SES } from './oyuncu.js'; import { yolBul } from './yolbul.js'; import { fisekYerleri, BASLA, DINO_BASLA } from './gorev.js'; import { K } from '../yapim/govde.mjs';
import { havada } from './hava.js'; import { onDerle, ucuzla } from './derle.js';
const IZ0 = Array.from({ length: 8 }, (_, i) => { const z = 3.5 + i * 1.75, s = i % 2 ? .26 : -.26; return [yol(z) + s + 1.35, z, Math.PI + .1, .62]; }); // eski gecisten kalan izler
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kar = THREE.MathUtils.lerp, kis = THREE.MathUtils.clamp, S = (x, a, b) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export async function sahneKur(W, H, kanvas, oyun = false, zayif = false) { // oyun: hafif cevre ve ayna; degilse sinema ayari
  const m = new Motor(W, H, kanvas, oyun), s = new THREE.Scene(), kam = new THREE.PerspectiveCamera(52, W / H, .06, 220), gunYon = V(.69, .305, .72).normalize();
  if (zayif) ucuzla(m.r.getContext()); const y = document.getElementById('y'); try { await onDerle(m.r.getContext(), o => { if (y) y.textContent = `Orman kuruluyor… %${Math.floor(o * 100)}`; }); } catch (e) { console.warn('on derleme atlandi:', e.message); }
  const FY = fisekYerleri(yolBul({ agac: agacYer(tohum()), kutuk: KUTUK, sinir: SINIR })), O = ormanKur(m.r, gunYon, !oyun, FY.map(f => [f.x, f.z])); s.add(O.kok); const D = await dinoKur(m.r); s.add(D.kok); m.hareketli(D);
  // isik 0: gunes + duragan orman golgesi (bir kez cizilir). isik 1: yalniz dinozor golgesi (her kare)
  const g0 = new THREE.DirectionalLight(new THREE.Color(1, .58, .265), 9.5), g1 = new THREE.DirectionalLight(0x000000, 1); const kur = (l, b, boy, d) => { l.castShadow = true; l.shadow.mapSize.set(boy, boy); const c = l.shadow.camera; c.left = c.bottom = -b; c.right = c.top = b; c.near = 1; c.far = d; l.shadow.bias = -.00019; l.shadow.normalBias = .02; s.add(l, l.target); };
  kur(g0, 36, oyun ? 4096 : 8192, 160); kur(g1, 8.5, 2048, 60); g0.target.position.set(0, 2, 22); g0.position.copy(g0.target.position).addScaledVector(gunYon, 80); g0.shadow.radius = 1.4; g1.shadow.radius = 1.6;
  const sisSoguk = new THREE.Color(.226, .306, .322), sisUst = new THREE.Color(.56, .665, .715);
  const gok = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 16), new THREE.ShaderMaterial({ side: 1, depthWrite: false, uniforms: { g: { value: gunYon }, uDisk: { value: 0 }, uTan: { value: 0 } }, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec3 v;
    uniform vec3 g;
    uniform float uDisk,uTan;
    void main(){
      vec3 n=normalize(v);
      float d=max(dot(n,g),0.);
      vec3 c=mix(mix(vec3(.57,.68,.76),vec3(1.4,.68,.35),uTan),vec3(.20,.38,.58),smoothstep(.01,.7,n.y));
      c+=vec3(1.,.55,.21)*(.6*pow(d,8.)+2.3*pow(d,85.));
      c+=vec3(1.,.77,.45)*(14.+uDisk)*smoothstep(.9997,.99988,d);
      gl_FragColor=vec4(c,1.);
    }` })); s.add(gok);
  // cevre isigi: ormanin kendisinden yakalanir
  const hepsi = []; D.kok.traverse(o => { if (o.isMesh) hepsi.push(o); }); const goster = v => { D.kok.visible = v; };
  goster(false); O.su.visible = false; g0.shadow.autoUpdate = false; g0.shadow.needsUpdate = true; for (const q of O.golgeli) if (q.isInstancedMesh) { q.userData.say = q.count; q.count = q.userData.gsay ?? q.count; } m.r.shadowMap.needsUpdate = true; const ck = new THREE.CubeCamera(.1, 180, new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true })); ck.position.set(1.5, 2.4, 9); s.add(ck); O.kok.traverse(o => { if (o.isMesh) o.castShadow = O.golgeli.includes(o); });
  s.fog = new THREE.FogExp2(new THREE.Color(.365, .43, .46), .045); s.environment = null; const am = new THREE.HemisphereLight(0xc2d9e4, 0x796748, 3.8); s.add(am); { const bs = new THREE.WebGLRenderTarget(8, 8); m.r.setRenderTarget(bs); m.r.render(s, kam); for (const q of O.golgeli) if (q.isInstancedMesh) q.count = q.userData.say; m.r.setRenderTarget(null); bs.dispose(); } ck.update(m.r, s); s.fog = null; s.remove(am); const pm = new THREE.PMREMGenerator(m.r); s.environment = pm.fromCubemap(ck.renderTarget.texture).texture; s.environmentIntensity = 1.35; for (const q of [D.deri, ...D.sert]) { q.envMap = s.environment; q.envMapIntensity = 2.6; } DU.uKenar.value = 2.1; DU.uIslak.value = .94; O.kok.traverse(o => { if (o.material) o.material.needsUpdate = true; o.castShadow = false; }); s.remove(ck);
  goster(true); O.su.visible = true; O.kok.updateMatrixWorld(true); O.kok.matrixWorldAutoUpdate = false;
  for (const sert of D.sert) sert.envMapIntensity = 3.85;
  // Gözde de ormanın küp haritası. Yan taraftaki açık gökyüzü korneada keskin kalsın.
  for (const goz of D.gozler) {
    goz.k.material.envMap = s.environment;
    goz.k.material.envMapIntensity = 4.1;
  }
  Object.assign(m.u.uSis.value, { x: .050, y: 4.9, z: .012, w: 95 }); m.u.uSisY.value = -.2; m.u.uSisR.value.copy(sisSoguk); m.u.uSisU.value.copy(sisUst); m.u.uFaz.value = .70; m.u.uPoz.value = 1.0; m.u.uPar.value = .16; m.u.uTon.value.set(1, 1, 1); m.u.uDoy.value = 1.13; m.u.uKon.value = 1.095; m.u.uGren.value = .011;
  // zerreler ve nefes bugusu
  const on = m.on = new THREE.Scene(), zU = { uZ: OU.uZ, tD: m.u.tD, uB: { value: new THREE.Vector2(W, H) }, uKK: { value: V() }, uG: { value: gunYon } };
  havada(O, m, zU, oyun);
  const NB = 56, bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3)); bg.setIndex([0, 1, 2, 2, 1, 3]); const bP = new THREE.InstancedBufferAttribute(new Float32Array(NB * 4), 4), bO = new THREE.InstancedBufferAttribute(new Float32Array(NB * 2), 2); bg.setAttribute('p', bP); bg.setAttribute('o', bO); bg.instanceCount = NB;
  const bugu = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...zU, t3: m.u.t3 }, vertexShader: `attribute vec4 p; attribute vec2 o; varying vec2 vU,vO; varying float vZ; varying vec3 vW; void main(){ vU=position.xy; vO=o; vec4 v=viewMatrix*vec4(p.xyz,1.); v.xy+=position.xy*p.w; vZ=-v.z; vW=p.xyz+position*p.w; gl_Position=projectionMatrix*v; }`, fragmentShader: `precision highp sampler3D; uniform sampler3D t3; uniform sampler2D tD; uniform vec2 uB; varying vec2 vU,vO; varying float vZ; varying vec3 vW; void main(){ float dd=texture2D(tD,gl_FragCoord.xy/uB).x; float zs=1./( (1.-dd)/.06+dd/220. ); float yum=smoothstep(0.,.35,zs-vZ); float r=length(vU); float n=texture(t3,vec3(vU*.33,vO.y)+vO.x*.16).r*.65+texture(t3,vec3(vU*.92+.3,vO.y*2.+vO.x*.25)).r*.35; float a=(1.-smoothstep(.13,1.,r))*smoothstep(.27,.74,n+.16*(1.-r))*(1.-vO.x)*smoothstep(0.,.25,vO.x)*.12*yum*smoothstep(.15,.6,vZ); gl_FragColor=vec4(mix(vec3(.54,.69,.83),vec3(1.,.75,.48),n*.55),a); }` })); bugu.frustumCulled = false; on.add(bugu); const bl = Array.from({ length: NB }, () => ({ t: 9, p: V(), v: V(), r: 0, s: 0 })); let bi = 0, bz = 0;
  // su halkalari ve sicrayan damlalar
  let hi = 0, dmT = 0, di = 0; const halka = (x, z, g) => OU.uHal.value[hi++ % 14].set(x, z, OU.uZ.value, g), ND = 260, dP = new THREE.InstancedBufferAttribute(new Float32Array(ND * 4), 4), dV = Array.from({ length: ND }, () => ({ p: V(0, -9, 0), v: V(), r: 0 })), dg = new THREE.InstancedBufferGeometry(); dg.setAttribute('position', bg.attributes.position); dg.setIndex(bg.index); dg.setAttribute('p', dP); dg.instanceCount = ND;
  const damla = new THREE.Mesh(dg, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { ...zU, uSU: O.suU.uSU }, vertexShader: 'attribute vec4 p; varying vec2 vU; varying float vZ,vTur; void main(){ vU=position.xy; vTur=p.w; vec4 v=viewMatrix*vec4(p.xyz,1.); v.xy+=position.xy*vec2(1.,1.25)*abs(p.w); vZ=-v.z; gl_Position=projectionMatrix*v; }', fragmentShader: 'uniform sampler2D tD; uniform vec2 uB; uniform vec3 uSU; varying vec2 vU; varying float vZ,vTur; void main(){ float d=texture2D(tD,gl_FragCoord.xy/uB).x; if(gl_FragCoord.z>d) discard; float r=length(vU); float a=1.-smoothstep(.55,1.,r); float iz=pow(max(0.,1.-length(vU-vec2(-.27,.46))),7.); vec3 su=uSU*(.15+.75*r*r)+vec3(1.8,1.55,1.3)*iz; vec3 cam=vec3(.053,.025,.012)*(.95+.52*vU.y)+.12*iz; gl_FragColor=vec4(vTur<0.?cam:su,a*(vTur<0.?.97:.80)); }' })); damla.frustumCulled = false; on.add(damla);
  // Parçalar aynı havuzda. Yarıçapın işareti çamur ile suyu ayırır.
  const zar = tohum();
  const sicrat = (x,z,n,g,cam=false) => {
    const taban = cam ? zemin(x,z) : SU;
    for (let i=0;i<n;i++) {
      const q=dV[di++%ND], f=zar()*6.283, h=zar(), r=.16+.22*zar();
      q.p.set(x+Math.cos(f)*r, taban+.026, z+Math.sin(f)*r);
      q.v.set(Math.cos(f)*(.55+1.5*h)*g, (.72+2.25*zar())*g, Math.sin(f)*(.55+1.5*h)*g);
      q.r=(.004+.013*zar()**2)*(cam ? -1.35 : 1);
      q.bitis=taban; q.ciy=false;
    }
  };
  const damlaAdim = dt => {
    dV.forEach((q,i)=>{
      if(q.r && q.p.y>q.bitis) { q.v.y-=9.8*dt; q.p.addScaledVector(q.v,dt); }
      else {
        if(q.r && q.ciy) halka(q.p.x,q.p.z,.16);
        q.r=0;
      }
      dP.setXYZW(i,q.p.x,q.p.y,q.p.z,q.r);
    });
    dP.needsUpdate=true;
  };
  // ---- oyuncu ve avci
  const oy = oyuncuKur({ zemin, SU, agac: O.agac, kutuk: KUTUK, sinir: SINIR }); oy.komut = {}; const P = D.poz; let t = 0, iz = 0;
  // ayaklar alcak kutugun ustune basar
  P.zemin = (x, z) => { let y = zemin(x, z) - .015; for (const q of KUTUK) if (q[4] < 1) { const ex = q[2] - q[0], ez = q[3] - q[1], u = kis(((x - q[0]) * ex + (z - q[1]) * ez) / (ex * ex + ez * ez), 0, 1), d = Math.hypot(x - q[0] - ex * u, z - q[1] - ez * u); if (d < q[4]) y = Math.max(y, zemin(q[0] + ex * u, q[1] + ez * u) + q[4] * .75 + Math.sqrt(q[4] * q[4] - d * d)); } return y; };
  const A = avciKur({ P, oy, agac: O.agac, kutuk: KUTUK, egrelti: O.egr, sinir: SINIR, bak: () => kam.position }); let kirpT = 3.2;
  // ---- gorev: fisek kutulari, taslar
  const G = { fisek: FY.map(f => ({ ...f, y: zemin(f.x, f.z), alindi: false })), tas: 3, nokta: BASLA, sure: 0, olum: 0, haber: null, ses: null }, sesle = o => { if (oy.oyun) (G.ses ||= []).push(o); }, propM = (renk, ro, ek = {}) => { const m = new THREE.MeshStandardMaterial({ color: renk, roughness: ro, envMap: s.environment, envMapIntensity: 1.6, ...ek }); return m; };
  const { kutuB, lamba } = kutuKur(O, s.environment, propM); // js/kutu.js
  for (const [i, f] of G.fisek.entries()) { const g = f.g = new THREE.Group(); for (const [geo, mal] of kutuB) { const q = new THREE.Mesh(geo, mal); q.receiveShadow = true; g.add(q); O.gizli.push(q); } g.position.set(f.x, f.y - .045, f.z); g.rotation.set(.10 * Math.sin(i * 5), i * 2.1, .13 * Math.cos(i * 3)); s.add(g); }
  // En yakın lambaya tek dinamik ışık ayır. Diğerlerinde gövde ve hale çalışır.
  const fener = new THREE.PointLight(new THREE.Color(1, .105, .018), 0, 3.8, 1.55);
  s.add(fener);
  for (const [i,f] of G.fisek.entries()) {
    f.isik = f.g.localToWorld(V(.19,.382,.03));
    f.ampul = lamba.clone();
    for (const q of f.g.children) if (q.material === lamba) q.material = f.ampul;
  }
  // Geçitte açıklıktan geri dönen sıcak ışık. Ana güneşin yönünü değiştirme.
  const gecit = oyun ? null : new THREE.PointLight(new THREE.Color(1, .56, .24), 0, 12, 2);
  if (gecit) {
    gecit.position.set(VAR.x + 2.5, 5.1, VAR.z - 4.5);
    s.add(gecit);
  }
  const suda = (x, z) => zemin(x, z) < SU + .03;
  const tasG = O.kaya(), taslar = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(tasG, O.kayaM); m.scale.setScalar(.055); m.visible = false; m.receiveShadow = true; s.add(m); return { m, v: V(), ac: false, sek: 0 }; }); let tasI = 0;
  // hale: kutu lambasi sis icinde uzaktan secilir
  const hB = new THREE.BufferGeometry(), hP = new THREE.Float32BufferAttribute(new Float32Array(FY.length * 3), 3), hK = new THREE.Float32BufferAttribute(new Float32Array(FY.length), 1); FY.forEach((f, i) => hP.setXYZ(i, ...G.fisek[i].isik.toArray())); hB.setAttribute('position', hP); hB.setAttribute('k', hK);
  const hale = new THREE.Points(hB, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...zU }, vertexShader: 'attribute float k; varying float vK,vZ; uniform vec2 uB; void main(){ vec4 v=viewMatrix*vec4(position,1.); vZ=-v.z; vK=k*exp(-vZ*.045); gl_Position=projectionMatrix*v; gl_PointSize=min(uB.y*(.45/max(vZ,.4)+.016),700.); }', fragmentShader: 'uniform sampler2D tD; uniform vec2 uB; varying float vK,vZ; void main(){ float d=texture2D(tD,gl_FragCoord.xy/uB).x, zs=1./((1.-d)/.06+d/220.); float r=length(gl_PointCoord-.5)*2.; float a=exp(-r*r*12.)*(1.-smoothstep(.75,1.,r)); gl_FragColor=vec4(vec3(1.,.16,.05)*vK*a*smoothstep(-.35,0.,zs-vZ),1.); }' })); hale.frustumCulled = false; on.add(hale);
  const at = () => { if (G.tas < 1 || oy.kap || oy.kazan) return false; G.tas--; const q = taslar[tasI++ % 6], y = Math.cos(oy.pitch + .14), f = V(Math.sin(oy.yaw) * y, Math.sin(oy.pitch + .14), Math.cos(oy.yaw) * y); q.ac = true; q.sek = 0; q.m.visible = true; q.m.position.copy(kam.position).addScaledVector(f, .35).add(V(-Math.cos(oy.yaw) * .18, -.12, Math.sin(oy.yaw) * .18)); q.v.copy(f).multiplyScalar(15).addScaledVector(oy.hv, .6); G.haber = 'at'; sesle('at'); return true; };
  const tasAdim = dt => { for (const q of taslar) if (q.ac) { const p = q.m.position; for (let i = 0; i < 3; i++) { const h = dt / 3; q.v.y -= 9.8 * h; p.addScaledVector(q.v, h); let vur = 0; const y = zemin(p.x, p.z) + .03; if (p.y < y) { p.y = y; vur = Math.abs(q.v.y) + 1; q.v.y *= -.34; q.v.x *= .55; q.v.z *= .55; } for (const a of O.agac) { const dx = p.x - a[0], dz = p.z - a[1], d = Math.hypot(dx, dz), r = a[2] * 1.05; if (d < r && p.y < 18) { const n = (q.v.x * dx + q.v.z * dz) / d; if (n < 0) { q.v.x -= 1.4 * n * dx / d; q.v.z -= 1.4 * n * dz / d; q.v.multiplyScalar(.6); vur = 4; } p.x = a[0] + dx / d * r; p.z = a[1] + dz / d * r; } } if (vur > 1.8 && q.sek++ < 2) { A.duy(p.x, p.z, SES.tas); sesle(['t', p.x, p.z, +suda(p.x, p.z)]); } if (vur && q.v.lengthSq() < .3) { q.ac = false; break; } } q.m.rotation.x += dt * q.v.length() * 2; q.m.rotation.z += dt * q.v.length(); } };
  // en yakin fisek: 2 m icinde ve bakilan yonde
  const yakinFisek = () => { for (const f of G.fisek) if (!f.alindi) { const dx = f.x - oy.p.x, dz = f.z - oy.p.z, u = Math.hypot(dx, dz); if (u < 2.1 && (u < .9 || (dx * Math.sin(oy.yaw) + dz * Math.cos(oy.yaw)) / u > .45)) return f; } return null; }; let alT = 0;
  const kalan = () => G.fisek.reduce((a, f) => a + !f.alindi, 0);
  // dinozoru oyuncudan uzaga, onun yolunun ilerisine koyar
  const dinoKoy = (x, z, yon) => { P.sifirla(x, z, yon, .1); P.hiz = 1.2; Object.assign(P, { agiz: .02, uzan: 0, kafaYaw: 0, kafaPitch: .05, kirp: 0, egil: 0, koku: 0, donus: 0, kafaRoll: 0 }); D.bebek.value = .62; A.basla(); };
  const uzakYer = () => { let en = DINO_BASLA, ep = -1; for (let x = -16; x <= 16; x += 4) for (let z = 0; z <= 48; z += 4) if (A.yol.bos(x, z) > 1.6) { const u = Math.hypot(x - oy.p.x, z - oy.p.z), p = -Math.abs(u - 30); if (u > 22 && (ep === -1 || p > ep)) { ep = p; en = { x, z }; } } return en; };
  const temizle = () => { for (const q of OU.uIz.value) q.w = -1; for (const q of OU.uHal.value) q.z = -99; iz = 0; IZ0.forEach(([x, z, a, w], i) => OU.uIz.value[12 + i].set(x, z, a, w)); for (const d of dV) d.r=0; m.u.uFisek.value.w=fener.intensity=0; hK.array.fill(0); hK.needsUpdate=true; for (const b of bl) b.t = 9; Object.assign(oy, { sars: 0, kap: 0, kazan: 0 }); m.u.uKarart.value = 0; m.u.uVin.value = .17; for (const q of taslar) { q.ac = false; q.m.visible = false; } alT = 0; };
  const basla = () => { t = 0; temizle(); Object.assign(G, { tas: 3, nokta: BASLA, sure: 0, olum: 0, haber: null }); for (const f of G.fisek) { f.alindi = false; f.g.visible = !!oy.oyun; } oy.sifirla(BASLA.x, BASLA.z, 0); if (oy.oyun) { dinoKoy(DINO_BASLA.x, DINO_BASLA.z, Math.PI); gunAyar(0); gok.material.uniforms.uDisk.value = 0; } else dinoKoy(yol(26), 26, Math.PI); };
  // yakalandi: son alinan fisegin yaninda, toplananlar durur
  const tekrar = () => { const yaw = oy.yaw; temizle(); oy.sifirla(G.nokta.x, G.nokta.z, yaw); G.tas = Math.max(G.tas, 2); const u = uzakYer(); dinoKoy(u.x, u.z, Math.atan2(oy.p.x - u.x, oy.p.z - u.z) + 1.2); m.sifirla(); };
  const gozler = (dt, goz) => { D.bebek.value += ((goz ? kar(.62, .20, goz) : .60) - D.bebek.value) * Math.min(1, dt * 5); kirpT -= dt; if (kirpT < -.34) kirpT = 2.6 + 2 * Math.abs(Math.sin(t * 7.1)); P.kirp = kirpT < 0 ? Math.sin(Math.PI * kis(-kirpT / .34, 0, 1)) : 0; };
  // gun: 0 alacakaranlik .. 1 gun dogmus. Ilerledikce artar, geri donulse de azalmaz. Cekimlerde .5 = olculen eski gorunum
  let gun = -1;
  const R0 = sisSoguk, R1 = sisUst;
  const gunAyar = g => {
    gun = G.gun = g;
    if (gecit) gecit.intensity = 62 * S(g,.38,.89);
    const a = Math.max(0, 1 - 2*g), b = Math.max(0, 2*g - 1);
    g0.intensity = 16.2 * (1 - .54*a + .04*b);
    g0.color.setRGB(1, .654 + .025*b, .325 + .025*b);
    m.u.uSisR.value.copy(R0).lerp(new THREE.Color(.37,.31,.27), .72*b).multiplyScalar(1-.42*a);
    m.u.uSisU.value.copy(R1).lerp(new THREE.Color(.88,.56,.36), .72*b).multiplyScalar(1-.34*a);
    gok.material.uniforms.uTan.value = b;
    s.environmentIntensity = 3.55 * (1 - .18*a + .06*b);
    D.deri.envMapIntensity = 4.6 * (1 - .16*a + .08*b);
    m.u.uPoz.value = 1.33 + .22*a - .20*b;
    m.u.uSis.value.x = .043 * (1 + .1*a - .29*b);
    m.u.uFaz.value = .68;
    m.u.uIsik.value.set(VAR.x, 2.6, VAR.z + 4, 4.2);
    m.u.uIsikR.value.setRGB(1, .57, .27).multiplyScalar(2.2 - .9*g);
  };
  gunAyar(.5); m.u.uIsikR.value.setRGB(0, 0, 0);
  const kural = dt => {
    if (oy.kazan) { // gecitten gecince parilti acilir, bakis dogan gunese doner
      oy.kazan += dt; oy.p.x += (VAR.x + .3 - oy.p.x) * Math.min(1, dt * 1.2); oy.p.z += (VAR.z + 2.6 - oy.p.z) * Math.min(1, dt * .6); const w = S(oy.kazan, .2, 4), h = Math.min(1, dt * 1.1) * S(oy.kazan, .1, 1.2); oy.yaw += Math.atan2(Math.sin(Math.atan2(gunYon.x, gunYon.z) - .04 - oy.yaw), Math.cos(Math.atan2(gunYon.x, gunYon.z) - .04 - oy.yaw)) * h; oy.pitch += (.14 - oy.pitch) * h; m.u.uPoz.value = 1.08 - .16 * w; m.u.uSis.value.x = .039 * (1 - .45 * w); gok.material.uniforms.uDisk.value = 22 * w; A.sus = 9; A.fark = 0; }
    if (oy.kap) { oy.kap += dt; m.u.uKarart.value = S(oy.kap, 0, .14); P.hiz = 0; P.donus = 0; if (oy.kap > 1.9) tekrar(); return; }
    if (A.adim(dt) === 'kap' && A.t > KAP_SN) { oy.kap = .001; G.olum++; }
    const kap = A.hal === 'kap' ? S(A.t, .05, .3) : 0;
    m.u.uVin.value = .15 + .20 * A.yakin + (oy.oyun ? .15 * A.fark : 0) - .14 * kap;
    DU.uAgizIsik.value = .105 + .88 * kap;
    gozler(dt, S(A.yakin, .6, 1));
    if (A.hal === 'kap') { izleKafa(dt, D, kam, oy, 0, true); } if (A.hal === 'bagir' && A.t > .3 && A.t < 1.1) oy.sars = Math.max(oy.sars, .55 * Math.exp(-A.uzak / 22));
    if (!oy.oyun) return; if (!oy.kazan) G.sure += dt;
    // fisek alma: E basili
    const f = yakinFisek(); G.yakin = f; alT = f && oy.komut.al ? alT + dt / .55 : 0; G.al = Math.min(1, alT); if (alT >= 1) { alT = 0; f.alindi = true; f.g.visible = false; G.tas = Math.min(5, G.tas + 1); G.nokta = { x: f.x, z: f.z }; G.haber = 'fisek'; sesle('fisek'); }
    let yakin = 9;
    fener.intensity = m.u.uFisek.value.w = 0;
    G.fisek.forEach((q,i) => {
      const c = (t*.62+i*.37)%1, nabiz = S(c,0,.04)*(1-S(c,.10,.42));
      const ates = q.alindi ? 0 : (.66 + 1.06*nabiz + .07*Math.sin(31*t+i) + .04*Math.sin(77*t));
      hK.setX(i, .38*ates);
      q.ampul.emissiveIntensity = 7*ates;
      const d = oy.p.distanceTo(q.isik);
      if (ates && d < yakin) {
        yakin = d;
        fener.position.copy(q.isik); fener.position.y += .18;
        fener.intensity = 3.7*ates*(1-S(d,6,9));
        m.u.uFisek.value.copy(q.isik);
        m.u.uFisek.value.w = fener.intensity;
      }
    });
    hK.needsUpdate = true;
    const kl = kalan(), h = kl ? (G.fisek.length - kl) / G.fisek.length * .72 : .72 + .28 * S(oy.p.z, 20, VAR.z - 1); if (h > gun) gunAyar(Math.min(h, gun + dt * .06)); m.u.uIsikR.value.setRGB(1, .57, .27).multiplyScalar((1.04 - .55 * gun) * kar(.10, 1, S(VAR.z - oy.p.z, -1, 16)) * (kl ? .45 : 1) * (1 - S(oy.kazan, 0, 2)));
    G.kapida = Math.hypot(oy.p.x - VAR.x, oy.p.z - VAR.z) < 5; if (!oy.kazan && !kl && oy.p.z > VAR.z - .6 && Math.abs(oy.p.x - VAR.x) < 3) oy.kazan = .001; };
  const burun = V(), bos = {}; const adim = dt => {
    t += dt; OU.uZ.value = t; const dur = oy.kap || oy.kazan > 2.6 || (A.hal === 'kap' && A.t > .1); oy.adim(dt, dur ? { comel: A.hal === 'kap' } : oy.komut); tasAdim(dt);
    // dinozorun govdesinden gecilmez
    if (D.kok.visible && !oy.kap) for (const q of [0, -1.6, -3.2]) { const x = P.bas.x + Math.sin(P.yon) * q, z = P.bas.z + Math.cos(P.yon) * q, dx = oy.p.x - x, dz = oy.p.z - z, d = Math.hypot(dx, dz) || 1; if (d < 1.15) { oy.p.x = x + dx / d * 1.15; oy.p.z = z + dz / d * 1.15; } }
    kural(dt); P.adim(dt); for (const o of P.olay) { OU.uIz.value[iz++ % 12].set(o.p.x, o.p.z, P.yon, 1); if (suda(o.p.x, o.p.z)) { halka(o.p.x, o.p.z, 1); sicrat(o.p.x, o.p.z, P.hiz > 3 ? 46 : 26, P.hiz > 3 ? 1.35 : .9); } else sicrat(o.p.x,o.p.z,oyun ? 10 : 32,P.hiz>3 ? 1.1 : .68,true); oy.sars = Math.max(oy.sars, (P.hiz > 3 ? 1.5 : .9) * Math.exp(-o.p.distanceTo(oy.p) / (P.hiz > 3 ? 11 : 9))); } oy.sars *= Math.exp(-dt * 3.4);
    for (const q of oy.olay) if ((q === 'adim' || q === 'inis') && suda(oy.p.x, oy.p.z)) { halka(oy.p.x, oy.p.z, .38); if (oy.kos > .4) sicrat(oy.p.x + Math.sin(oy.yaw) * .35, oy.p.z + Math.cos(oy.yaw) * .35, 9, .5); } dmT -= dt; if (dmT < 0) { dmT = .5; const z = oy.p.z + 9 * Math.sin(t * 91), x = yol(z) + 1.6 * Math.sin(t * 57); if (suda(x,z)) {
      const q=dV[di++%ND]; q.p.set(x,SU+2.6,z); q.v.set(0,-1.2,0); q.r=.007; q.bitis=SU;
      q.ciy=true;
    } } damlaAdim(dt); OU.uDino.value.set(P.bas.x, P.bas.z, P.yon, D.kok.visible ? 1 : 0); D.kem[K.kafa].updateWorldMatrix(true, false); // nefes bugusu
    kam.fov = (oy.fov || 52) + A.fov + (oy.oyun ? 7 * oy.kos : 0);
    bz -= dt; const ver = Math.sin(P.nefesF * 6.2832) < -.15; if (ver && bz < 0) { bz = P.koku > .3 ? .035 : .06; const ya = bi % 2 ? 1 : -1, M = D.kem[K.kafa].matrixWorld, b = bl[bi++ % NB]; burun.set(.21 * ya, -.28, 1.56).applyMatrix4(M); b.p.copy(burun); b.v.set(.30 * ya, -.45, 1.5).transformDirection(M).multiplyScalar(.75 + .9 * P.koku); b.t = 0; b.r = .045; b.s = Math.abs(Math.sin(bi * 12.7)); }
    bl.forEach((b, i) => { b.t += dt; const u = Math.min(1, b.t / 1.9); b.p.addScaledVector(b.v, dt); b.v.multiplyScalar(Math.exp(-dt * 1.9)); b.v.y += dt * .22; b.v.x += dt*(.13+.17*Math.sin(4*t+22*b.s)); bP.setXYZW(i, b.p.x, b.p.y, b.p.z, b.r + .50 * Math.sqrt(u)); bO.setXY(i, u, b.s); }); bP.needsUpdate = bO.needsUpdate = true;
    kamera(); };
  // kamera: adimla salinim, yana yatma, inis cokmesi, ayak darbesi
  const kamera = () => { const sr = oy.sars || 0, sl = oy.sal ?? 1, v = Math.min(1, oy.hv.length() / 1.6) * (oy.yerde ? 1 : 0), f = oy.adimF * Math.PI, gn = sl * v * (.014 + .026 * oy.kos), c = Math.cos(oy.yaw), sn = Math.sin(oy.yaw), yn = gn * .75 * Math.sin(f); oy.bob = f;
    kam.position.set(oy.p.x - c * yn, oy.p.y + oy.boy + oy.cokus - gn * Math.abs(Math.cos(f)) * 1.6 + (oy.tut ? 0 : .006 * Math.sin(t * (oy.dayan < .4 ? 5 : 1.6))) + sr * .034 * Math.sin(t * 41), oy.p.z + sn * yn); const pt = oy.pitch + sr * .010 * Math.sin(t * 47 + 1) + oy.cokus * .10; kam.lookAt(kam.position.x + sn * Math.cos(pt), kam.position.y + Math.sin(pt), kam.position.z + c * Math.cos(pt)); kam.rotateZ(-oy.yat * .012 * (1 + oy.kos) * sl + gn * .10 * Math.sin(f) + sr * .006 * Math.sin(t * 37)); OU.uKamK.value.copy(kam.position); zU.uKK.value.copy(kam.position); g1.target.position.set(P.bas.x + Math.sin(P.yon) * -.8, 2, P.bas.z + Math.cos(P.yon) * -.8); g1.position.copy(g1.target.position).addScaledVector(gunYon, 30); };
  const AY = oyun ? 3 : 1.5;
  // sudaki yansima: su duzlemine gore aynalanmis kamera, yalniz dinozor
  const yRT = new THREE.WebGLRenderTarget(W / AY | 0, H / AY | 0, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W / AY | 0, H / AY | 0, THREE.UnsignedIntType) }), yK = new THREE.PerspectiveCamera(), yB = V(); OU.tYan.value = yRT.texture; OU.tYanD.value = yRT.depthTexture;
  m.u.tYan.value = yRT.texture; m.u.uYanM.value = OU.uYanM.value; m.u.uSu.value = SU;
  // Sudaki dielektrik ara yüz. Dalga eğimini kameranın ayna düzlemine izdüşür.
  const suM=O.su.material;
  suM.fragmentShader=suM.fragmentShader
    .replace('.07+.93*pow(1.-clamp(dot(N,V0),0.,1.),4.6)', '.0204+.9796*pow(1.-clamp(dot(N,V0),0.,1.),5.)')
    .replace('N.xz*vec2(.55,.9)', '(mat3(uYanM)*vec3(N.x,0.,N.z)).xy*vec2(1.05,1.65)')
    .replace('qr*.0013','qr*.00088')
    .replace(')*.30; g+=vec2', ')*.325; g+=vec2')
    .replace('rf/=6.;', 'rf/=6.; rf*=1.23;')
    .replace('vec3(.004,.006,.004)', 'vec3(.010,.016,.015)');
  suM.needsUpdate=true;
  const yansit = () => { kam.updateMatrixWorld(); kam.updateProjectionMatrix(); yB.set(0, 0, -1).transformDirection(kam.matrixWorld); yK.position.copy(kam.position); yK.position.y = 2 * SU - kam.position.y; yK.up.set(0, 1, 0).transformDirection(kam.matrixWorld); yK.up.y *= -1; yK.lookAt(yK.position.x + yB.x, yK.position.y - yB.y, yK.position.z + yB.z); yK.updateMatrixWorld(); yK.projectionMatrix.copy(kam.projectionMatrix); yK.projectionMatrixInverse.copy(kam.projectionMatrixInverse); OU.uYanM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(yK.projectionMatrix).multiply(yK.matrixWorldInverse);
    const go = O.gizli.map(q => q.visible); for (const q of O.gizli) q.visible = false; O.ayna(true); g1.shadow.autoUpdate = true; m.r.setRenderTarget(yRT); m.r.setClearColor(0, 0); m.r.clear(); if (D.kok.visible) D.hafif(true); m.r.render(s, yK); if (D.kok.visible) D.hafif(false); O.ayna(false); O.gizli.forEach((q, i) => { q.visible = go[i]; }); g1.shadow.autoUpdate = false; O.suU.uSR.value.copy(m.u.uSisR.value); O.suU.uSU.value.copy(m.u.uSisU.value).multiplyScalar(1.55); O.suU.uGR.value.copy(g0.color).multiplyScalar(g0.intensity); };
  const ciz = () => { gok.position.copy(kam.position); O.gorun(kam.position.x, kam.position.z); D.sade = O.sade.v && D.kok.visible && P.bas.distanceTo(kam.position) > 7; D.hafif(false); if (!oyun || !(OU.uKare.value & (O.sade.v ? 3 : 1)) || m.u.uIlk.value) yansit(); /* oyunda ayna iki (hafif ayarda dort) karede bir: su, aynanin kendi kamerasiyla okur */  OU.uKare.value++; g0.shadow.radius = 1.4 + (OU.uKare.value % 16) * .001; m.ciz(s, kam, g0, t, g1); };
  const izle = dt => { if (A.hal !== 'kap') izleKafa(dt, D, kam, oy, A.yakin); };
  const uz = () => { OU.uKamK.value.copy(kam.position); zU.uKK.value.copy(kam.position); };
  basla(); kamera(); { const k = new THREE.WebGLRenderTarget(16, 16); O.isit(() => { m.r.setRenderTarget(k); m.r.render(s, kam); m.r.setRenderTarget(null); }); k.dispose(); }
  const boyut = (w, h) => { kam.aspect = w / h; kam.updateProjectionMatrix(); m.boyut(w, h); yRT.setSize(w / AY | 0, h / AY | 0); zU.uB.value.set(w, h); };
  const hafif = v => { O.sade.v = m.hafif = v; O.zeminSade(v); O.seyrelt(v); }; // zayif kart: sade bitkiler, uzakta sade dinozor, ucuz sis
  return { hafif, G, suda, at, kalan, tekrar, boyut, gunAyar, A, uz, m, s, kam, D, P, O, oy, adim, ciz, izle, basla, kamera, g0, g1, sure: () => t };
}
