// Cizim zinciri: HDR sahne -> ortam kapanmasi -> hacimli sis (golge haritasi ile isik huzmesi) -> zamansal birikim -> parlama, odak, renk
import * as THREE from 'three';
import { golge, kapanma, atmosfer, birlestir } from './isik.js';
import { hiz, pozlama, mercek } from './mercek.js';
const TAM = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const ORT = `precision highp float; varying vec2 vUv; uniform sampler2D tR,tD,tG,tA,tS,tB; uniform vec2 uP; uniform mat4 uTP,uT,uEV; uniform vec3 uK; uniform float uKare,uZaman;
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
// Yarım boyutta tam iki piksel arasından okuma. Dört merkezi sırayla tara.
vec2 kose(){
  return uP*(vec2(mod(uKare,2.),mod(floor(uKare*.5),2.))-.5);
}
float dz(vec2 u){ return textureLod(tD,u,0.).x; } vec3 gor(vec2 u,float d){ vec4 p=uTP*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }`;
{ const C = THREE.ShaderChunk, a = C.lights_fragment_begin, eski = /directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/; if (!eski.test(a)) throw new Error('golge parcasi bulunamadi');
  C.shadowmap_pars_fragment += golge;
  C.lights_fragment_begin = a.replace(eski, m => `
		#if NUM_DIR_LIGHTS == 2
        if ( UNROLLED_LOOP_INDEX == 0 && directLight.visible && receiveShadow ) {
          DirectionalLightShadow ag = directionalLightShadows[0];
          DirectionalLightShadow av = directionalLightShadows[1];
          float gz=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+(ag.shadowRadius-1.4)*618.034))*6.283;
          vec2 yon=vec2(cos(gz),sin(gz));
          float g0, g1;
          if(ag.shadowMapSize.x>6000.){
            g0=penumbra(directionalShadowMap[0],vDirectionalShadowCoord[0].xyz+vec3(0.,0.,ag.shadowBias),1./ag.shadowMapSize,159.,yon);
            g1=penumbra(directionalShadowMap[1],vDirectionalShadowCoord[1].xyz+vec3(0.,0.,av.shadowBias),1./av.shadowMapSize,59.,yon);
          }else{
            vec4 gj=vec4(yon*1.45/ag.shadowMapSize,0.,0.);
            g0=getShadow(directionalShadowMap[0],ag.shadowMapSize,ag.shadowIntensity,ag.shadowBias,ag.shadowRadius,vDirectionalShadowCoord[0]+gj);
            g1=getShadow(directionalShadowMap[1],av.shadowMapSize,av.shadowIntensity,av.shadowBias,av.shadowRadius,vDirectionalShadowCoord[1]);
          }
		#ifdef DINO
          g0=mix(.32,1.,g0);
		#endif
          directLight.color *= g0*g1;
        }
		#else
		${m}
		#endif`);
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `vec3 irradiance = dotNL * directLight.color;
    #ifdef DINO
    float nl=dot(geometryNormal,directLight.direction);
    float sar=saturate((nl+.38)/1.38);
    vec3 l=directLight.color*material.diffuseColor;
    reflectedLight.directDiffuse+=l*vec3(1.,.51,.28)*max(0.,sar-dotNL)*.21;
    #ifdef DINO_SSS
    float geri=saturate(-dot(geometryViewDir,directLight.direction));
    reflectedLight.directDiffuse+=directLight.color*gKan*gInce*saturate(-nl)*(.045+.18*geri*geri);
    #endif
    #endif
    #ifdef GECIRGEN
	reflectedLight.directDiffuse += directLight.color * vec3(1.,1.18,.88) * gGec * ( .32 + .68 * saturate( - dot( geometryNormal, directLight.direction ) ) ) * ( .42 + 1.05 * pow( saturate( - dot( geometryViewDir, directLight.direction ) ), 4. ) );
    #endif`);
  // Yaprak aralığından gelen geniş yan dolgu. Malzemenin kendi kapanmasından önce.
  C.lights_fragment_end += `
    #ifdef GECIRGEN
    {
      float yukari=dot(normal,viewMatrix[1].xyz);
      // Alçak yapraklarda tepe aralıkları. Desen güneş doğrultusunda, dünyaya sabit.
      vec2 p=vW.xz-vW.y*vec2(2.26,2.36);
      float aralik=sin(dot(p,vec2(2.7,-1.8)))+sin(dot(p,vec2(1.9,3.6)))+.68*sin(dot(p,vec2(7.1,4.2)));
      float leke=smoothstep(.90,1.96,aralik)*(1.-smoothstep(.85,2.5,vW.y));
      vec3 gecen=directionalLights[0].color*vec3(.39,.46,.25)*leke;
      reflectedLight.indirectDiffuse+=gGec*(vec3(.20,.22,.17)+gecen)*(.40+.60*abs(yukari));
    }
    #endif
    #ifdef DINO
    {
      vec3 ufuk=normalize(mat3(viewMatrix)*vec3(.44,.72,-.55)+vec3(-.28,.0,.26));
      float dolgu=.18+.58*pow(saturate(.45+.55*dot(normal,ufuk)),2.);
      reflectedLight.indirectDiffuse+=material.diffuseColor*vec3(1.,.94,.83)*dolgu;
      // Islak dokuda gökyüzünün dar yansıması
      float film=1.-smoothstep(.16,.35,material.roughness);
      vec3 yansima=reflect(-normalize(vViewPosition),normal);
      float acik=pow(saturate(dot(yansima,ufuk)),22.);
      reflectedLight.indirectSpecular+=vec3(.21,.20,.18)*acik*film;
    }
    #elif defined(STANDARD)
    {
      float gok=.5+.5*dot(normal,viewMatrix[1].xyz);
      reflectedLight.indirectDiffuse+=material.diffuseColor*mix(vec3(.06,.06,.05),vec3(.23,.31,.37),gok);
    }
    #endif
  `;
}
export function gurultu3(n = 64) { // doseli 3B gurultu
  const r = new Float32Array(n ** 3), rs = (() => { let s = 12345; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (const [f, a] of [[4, .5], [8, .28], [16, .15], [32, .07]]) { const T = Float32Array.from({ length: f ** 3 }, rs), g = (i, j, k) => T[(i % f) + f * ((j % f) + f * (k % f))]; for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x / n * f, Y = y / n * f, Z = z / n * f, i = X | 0, j = Y | 0, k = Z | 0; let u = X - i, v = Y - j, w = Z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w); const L = (a, b, t) => a + (b - a) * t; r[x + n * (y + n * z)] += a * L(L(L(g(i, j, k), g(i + 1, j, k), u), L(g(i, j + 1, k), g(i + 1, j + 1, k), u), v), L(L(g(i, j, k + 1), g(i + 1, j, k + 1), u), L(g(i, j + 1, k + 1), g(i + 1, j + 1, k + 1), u), v), w); } }
  const t = new THREE.Data3DTexture(Uint8Array.from(r, v => Math.min(255, v * 255)), n, n, n); t.format = THREE.RedFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export class Motor {
  constructor(W, H, kanvas, oyun = false) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !oyun }); r.setPixelRatio(1); r.setSize(W, H, false); r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = false;
    this.oyun = oyun;
    this.hedefler(W, H); const dt = this.dt;
    const u = this.u = { uHarBul: { value: oyun ? 0 : .32 }, uKay: { value: new THREE.Vector2() }, tYan: { value: null }, uYanM: { value: new THREE.Matrix4() }, uSu: { value: 0 }, uFisek: { value: new THREE.Vector4(0, 0, 0, 0) }, tR: { value: null }, tD: { value: dt }, tG: { value: null }, tA: { value: null }, tS: { value: null }, tB: { value: null }, uP: { value: new THREE.Vector2(1 / W, 1 / H) }, uTP: { value: new THREE.Matrix4() }, uT: { value: new THREE.Matrix4() }, uEV: { value: new THREE.Matrix4() }, uOnce: { value: new THREE.Matrix4() }, uK: { value: new THREE.Vector3() }, uKare: { value: 0 }, uZaman: { value: 0 }, uIlk: { value: 1 }, t3: { value: gurultu3() }, uGM: { value: new THREE.Matrix4() }, uGM2: { value: new THREE.Matrix4() }, tG2: { value: null }, uIki: { value: 0 }, uGun: { value: new THREE.Vector3(0, 1, 0) }, uGunR: { value: new THREE.Color() }, uSis: { value: new THREE.Vector4(0, 1.5, 0, 60) }, uSisR: { value: new THREE.Color() }, uSisU: { value: new THREE.Color() }, uSisY: { value: 0 }, uFaz: { value: .72 }, uPoz: { value: 1 }, uPar: { value: .05 }, uOdak: { value: new THREE.Vector2(5, 0) }, uTon: { value: new THREE.Vector3(1, 1, 1) }, uDoy: { value: 1 }, uKon: { value: 1.06 }, uVin: { value: .30 }, uGren: { value: .022 }, uAO: { value: 1 }, uAdim: { value: new THREE.Vector2() }, uKes: { value: 0 }, uKarart: { value: 0 }, tM: { value: null }, tHiz: { value: null }, uIsik: { value: new THREE.Vector4(0, 0, 0, 1) }, uIsikR: { value: new THREE.Color(0, 0, 0) } };
    const M = (f, ek = {}) => new THREE.ShaderMaterial({ defines: oyun ? { OYUN: 1 } : {}, uniforms: { ...u, ...ek }, vertexShader: TAM, fragmentShader: ORT + f, depthTest: false, depthWrite: false });
    this.sc = new THREE.Scene(); this.qd = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.qd.frustumCulled = false; this.sc.add(this.qd); this.k0 = new THREE.Camera();
    this.mAO = M(kapanma);
    this.mSis = M(atmosfer); this.mSisH = M(atmosfer); this.mSisH.defines = { OYUN: 1, HAFIF: 1 }; this.hafif = false;
    this.mBir = M(birlestir);
    this.mTAA = M(hiz+` vec3 yc(vec3 c){ return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25))); } vec3 cy(vec3 c){ return vec3(c.x+c.y-c.z,c.x+c.z,c.x-c.y-c.z); } vec3 tk(vec3 c){ return c/(1.+max(c.r,max(c.g,c.b))); } vec3 tg(vec3 c){ return c/max(1e-3,1.-max(c.r,max(c.g,c.b))); }
vec3 kat(vec2 uv){ vec2 s=1./uP, p=uv*s, c=floor(p-.5)+.5, f=p-c, w0=f*(-.5+f*(1.-.5*f)), w1=1.+f*f*(-2.5+1.5*f), w2=f*(.5+f*(2.-1.5*f)), w3=f*f*(-.5+.5*f), w12=w1+w2, a=(c-1.)*uP, b=(c+2.)*uP, m=(c+w2/w12)*uP; vec3 r=texture2D(tB,vec2(m.x,a.y)).rgb*w12.x*w0.y+texture2D(tB,vec2(a.x,m.y)).rgb*w0.x*w12.y+texture2D(tB,m).rgb*w12.x*w12.y+texture2D(tB,vec2(b.x,m.y)).rgb*w3.x*w12.y+texture2D(tB,vec2(m.x,b.y)).rgb*w12.x*w3.y; return max(r/(w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y),0.); }
void main(){
  float md=1.; vec2 mu=vUv;
  vec3 m=vec3(0.),q=vec3(0.),c0=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 u=vUv+vec2(i,j)*uP; vec3 c=yc(tk(texture2D(tR,u).rgb));
    if(i==0&&j==0) c0=c;
    m+=c; q+=c*c;
    float d=dz(u);
    if(d<md){ md=d; mu=u; }
  }
  m/=9.;
  vec3 s=sqrt(max(q/9.-m*m,0.));
  vec4 o=uOnce*(uEV*vec4(gor(mu,min(md,.99999)),1.));
  vec2 v=hareket(mu,o), h=vUv+v;
  float z=-gor(vUv,min(dz(vUv),.99999)).z;
  if(uIlk>.5||o.w<=0.||h.x<0.||h.x>1.||h.y<0.||h.y>1.){
    gl_FragColor=vec4(tg(cy(c0)),z); return;
  }
  vec3 g=yc(tk(kat(h)));
  float fark=abs(texture2D(tB,h).a-o.w)/max(.1,o.w);
  float kayma=smoothstep(.2,6.,length(v/uP));
  float har=.073+.058*kayma;
  float yeni=smoothstep(.05,.32,fark)*kayma;
  vec3 e=s*mix(1.65,.95,yeni)+.0018, f=(g-m)/e;
  float k=max(abs(f.x),max(abs(f.y),abs(f.z)));
  if(k>1.) g=m+(g-m)/k;
  har+=yeni*smoothstep(.055,.27,abs(g.x-c0.x))*.58;
  gl_FragColor=vec4(tg(max(vec3(0.),cy(mix(g,c0,har)))),z);
}`);
    this.mAsa = M(`uniform vec2 uAdim; uniform float uKes; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=0;i<4;i++){ vec2 o=vec2(i%2,i/2)*2.-1.; vec3 c=texture2D(tR,vUv+o*uAdim).rgb; float k=uKes>.5?1./(1.+max(c.r,max(c.g,c.b))):1.; if(uKes>.5){ float l=dot(c,vec3(.26,.64,.10)); c*=smoothstep(.62,1.85,l); } s+=c*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`);
    this.mYuk = M(`uniform vec2 uAdim; void main(){ vec3 s=vec3(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; s+=texture2D(tR,vUv+vec2(cos(a),sin(a))*uAdim).rgb; } gl_FragColor=vec4(s/8.+texture2D(tB,vUv).rgb,1.); }`);
    this.mOdak = M(mercek);
    this.mHar = M(pozlama);
    this.mSon = M(`uniform float uPoz,uPar,uDoy,uKon,uVin,uGren,uKarart; uniform vec3 uTon; uniform vec2 uOdak;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081; v=a/b; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.); }
void main(){ vec3 c=texture2D(tR,vUv).rgb; vec3 k=(texture2D(tR,vUv+vec2(uP.x,0.)).rgb+texture2D(tR,vUv-vec2(uP.x,0.)).rgb+texture2D(tR,vUv+vec2(0.,uP.y)).rgb+texture2D(tR,vUv-vec2(0.,uP.y)).rgb)*.25; vec3 sh=c-k; c=max(c+clamp(sh*mix(.37,.09,smoothstep(.14,.65,length(sh)/(length(c)+.09))),-.25*c,.35*c),0.); if(uOdak.y>0.){ vec4 o=texture2D(tS,vUv); c=mix(c,o.rgb,smoothstep(.06,.22,o.a)); } c=c+texture2D(tB,vUv).rgb*(uPar/6.); c*=uPoz*uTon; vec2 q=vUv-.5; c*=1.-uVin*smoothstep(.10,.62,dot(q,q)*1.7); float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,uDoy),0.); c=.18*pow(c/.18,vec3(uKon)); c=aces(c);
  c+=vec3(.0036,.0043,.0046)*(1.-smoothstep(.0,.13,l));
  c*=.977; c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); float g=ign(gl_FragCoord.xy+mod(uKare,64.)*vec2(7.3,3.1))-.5+fract(sin(dot(gl_FragCoord.xy+uKare,vec2(12.9898,78.233)))*43758.5453)-.5; c+=g*uGren*(1.-.7*min(1.,l)); gl_FragColor=vec4(c*(1.-uKarart),1.); }`);
    this.kare = 0; this.on = null; this.sis = true;
  }
  // hareketli nesnenin her kosesi icin gercek ekran hizi (onceki karenin kemikleriyle)
  hareketli(D) { const o = new Float32Array(D.isk.bones.length * 16), n = Math.max(4, Math.ceil(Math.sqrt(D.isk.bones.length * 4) / 4) * 4), v = new Float32Array(n * n * 4), t = new THREE.DataTexture(v, n, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; const par = []; D.kok.traverse(m => { if (m.isMesh) par.push([m, new THREE.Matrix4()]); });
    const u = { tKem0: { value: t }, uM0: { value: new THREE.Matrix4() }, uVP: { value: new THREE.Matrix4() }, uVP0: this.u.uOnce }, mal = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `#include <common>
#include <skinning_pars_vertex>
uniform highp sampler2D tKem0; uniform mat4 uM0,uVP,uVP0; varying vec4 vA,vB;
mat4 kem0(float i){ int s=textureSize(tKem0,0).x, j=int(i)*4, x=j%s, y=j/s; return mat4(texelFetch(tKem0,ivec2(x,y),0),texelFetch(tKem0,ivec2(x+1,y),0),texelFetch(tKem0,ivec2(x+2,y),0),texelFetch(tKem0,ivec2(x+3,y),0)); }
void main(){ vec4 p=vec4(position,1.), a, b;
#ifdef USE_SKINNING
#include <skinbase_vertex>
a=(boneMatX*p)*skinWeight.x+(boneMatY*p)*skinWeight.y+(boneMatZ*p)*skinWeight.z+(boneMatW*p)*skinWeight.w; b=(kem0(skinIndex.x)*p)*skinWeight.x+(kem0(skinIndex.y)*p)*skinWeight.y+(kem0(skinIndex.z)*p)*skinWeight.z+(kem0(skinIndex.w)*p)*skinWeight.w;
#else
a=modelMatrix*p; b=uM0*p;
#endif
vA=uVP*a; vB=uVP0*b; gl_Position=projectionMatrix*viewMatrix*a; }`, fragmentShader: 'varying vec4 vA,vB; void main(){ gl_FragColor=vec4((vB.xy/vB.w-vA.xy/vA.w)*.5,0.,1.); }' });
    for (const [m, e] of par) { const eski = m.onBeforeRender; m.onBeforeRender = (r, s, k, g, ml) => { if (ml === mal) { u.uM0.value.copy(e); mal.uniformsNeedUpdate = true; } }; }
    this.har = { D, u, mal, t, par, rt: new THREE.WebGLRenderTarget(this.W, this.H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }) }; this.u.tHiz.value = this.har.rt.texture; }
  hizCiz(sahne, kam, P0) { const H = this.har, r = this.r, giz = []; H.u.uVP.value.copy(P0).multiply(kam.matrixWorldInverse); for (const c of sahne.children) if (c !== H.D.kok && c.visible && !c.isLight) { c.visible = false; giz.push(c); } const g = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; sahne.overrideMaterial = H.mal; r.setRenderTarget(H.rt); r.setClearColor(0, 0); r.clear(); if (H.D.kok.visible && !H.D.sade) { H.D.hafif(true); r.render(sahne, kam); H.D.hafif(false); } sahne.overrideMaterial = null; r.shadowMap.autoUpdate = g; for (const c of giz) c.visible = true;
    const b = H.D.isk.boneMatrices; H.t.image.data.set(b.subarray(0, H.D.isk.bones.length * 16)); H.t.needsUpdate = true; for (const [m, e] of H.par) e.copy(m.matrixWorld); }
  hedefler(W, H) { // cozunurluge bagli her sey; boyut() ile yeniden kurulur
    this.W = W; this.H = H; const w2 = W >> 1, h2 = H >> 1, rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    for (const t of [this.sahneRT, this.ao, this.harRT, this.sisRT, this.bir, ...(this.gec || []), ...(this.par || []), this.odakRT, ...(this.yk || []), this.dt]) t?.dispose(); this.yk = null;
    const dt = this.dt = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); dt.minFilter = dt.magFilter = THREE.NearestFilter; this.sahneRT = rt(W, H, { depthBuffer: true, depthTexture: dt }); this.ao = rt(w2, h2, { type: THREE.UnsignedByteType }); this.sisRT = rt(w2, h2); this.bir = rt(W, H); this.gec = [rt(W, H), rt(W, H)]; this.par = [0, 1, 2, 3, 4, 5].map(i => rt(Math.max(1, W >> i + 1), Math.max(1, H >> i + 1))); this.odakRT = this.oyun ? rt(w2, h2) : rt(W, H); this.harRT = this.oyun ? null : rt(W, H); }
  boyut(W, H) { this.r.setSize(W, H, false); this.hedefler(W, H); this.u.tD.value = this.dt; this.u.uP.value.set(1 / W, 1 / H); this.har?.rt.setSize(W, H); this.u.uIlk.value = 1; }
  gec1(m, hedef, t = {}) { for (const k in t) this.u[k].value = t[k]; this.qd.material = m; this.r.setRenderTarget(hedef); this.r.render(this.sc, this.k0); }
  sifirla() { this.u.uIlk.value = 1; }
  ciz(sahne, kam, gunes, t = 0, gunes2 = null) {
    const { r, u, W, H } = this, g = u; this.kare++; r.info.reset(); kam.updateMatrixWorld(); kam.updateProjectionMatrix(); const P0 = kam.projectionMatrix.clone(), hl = (i, b) => { let f = 1, s = 0; while (i > 0) { f /= b; s += f * (i % b); i = Math.floor(i / b); } return s - .5; }, n = this.kare % 16 + 1, jx = hl(n, 2) * 2 / W, jy = hl(n, 3) * 2 / H;
    g.uKay.value.set(.5*jx,.5*jy);
    kam.projectionMatrix.elements[8] += jx; kam.projectionMatrix.elements[9] += jy; kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert(); g.uTP.value.copy(kam.projectionMatrixInverse); g.uEV.value.copy(kam.matrixWorld); g.uK.value.setFromMatrixPosition(kam.matrixWorld); g.uKare.value = this.kare; g.uZaman.value = t;
    r.setRenderTarget(this.sahneRT); r.clear(); r.render(sahne, kam); this.ucgen = r.info.render.triangles; this.cagri = r.info.render.calls;
    if (gunes) { g.uGM.value.copy(gunes.shadow.matrix); g.uGun.value.copy(gunes.position).sub(gunes.target.position).normalize(); g.uGunR.value.copy(gunes.color).multiplyScalar(gunes.intensity); }
    if (gunes2) { g.uGM2.value.copy(gunes2.shadow.matrix); g.tG2.value = gunes2.shadow.map.texture; g.uIki.value = 1; }
    if (this.hafif) { r.setRenderTarget(this.ao); r.setClearColor(0xffffff, 1); r.clear(); } else this.gec1(this.mAO, this.ao); if (this.sis) this.gec1(this.hafif ? this.mSisH : this.mSis, this.sisRT, { tG: gunes.shadow.map.texture }); else { r.setRenderTarget(this.sisRT); r.setClearColor(0, 1); r.clear(); }
    this.gec1(this.mBir, this.bir, { tR: this.sahneRT.texture, tA: this.ao.texture, tS: this.sisRT.texture });
    if (this.on) { r.autoClear = false; r.setRenderTarget(this.bir); r.render(this.on, kam); r.autoClear = true; }
    if (this.har) this.hizCiz(sahne, kam, P0);
    const [a, b] = this.gec; this.gec1(this.mTAA, b, { tM: this.sahneRT.texture, tR: this.bir.texture, tB: a.texture }); this.gec = [b, a]; 
    let film = b.texture;
    if (this.harRT && !g.uIlk.value && g.uHarBul.value > 0) {
      this.gec1(this.mHar, this.harRT, { tR: film });
      film = this.harRT.texture;
    }
    g.uIlk.value = 0; g.uOnce.value.copy(P0).multiply(kam.matrixWorldInverse);
    let k = film; for (let i = 0; i < 6; i++) { g.uKes.value = i ? 0 : 1; g.uAdim.value.set(.5 / (W >> i), .5 / (H >> i)); this.gec1(this.mAsa, this.par[i], { tR: k }); k = this.par[i].texture; }
    if (!this.yk) this.yk = this.par.slice(0, 5).map(q => q.clone()); for (let i = 4; i >= 0; i--) { g.uAdim.value.set(1.2 / this.par[i + 1].width, 1.2 / this.par[i + 1].height); this.gec1(this.mYuk, this.yk[i], { tR: k, tB: this.par[i].texture }); k = this.yk[i].texture; }
    if (g.uOdak.value.y > 0) this.gec1(this.mOdak, this.odakRT, { tR: film });
    this.gec1(this.mSon, null, { tR: film, tB: k, tS: this.odakRT.texture }); kam.projectionMatrix.copy(P0); kam.projectionMatrixInverse.copy(P0).invert();
  }
}
// ---- disaridan cekim (ciz.mjs)
export function cekici(motor, hazirla, adim, ciz) {
  const gl = () => motor.r.getContext(), kv = motor.r.domElement, yolla = (ad, tur, q, ek = '') => new Promise((r, j) => kv.toBlob(async b => { await fetch('/kare?n=' + ad + ek, { method: 'POST', body: b }); r(); }, tur, q));
  window.cek = async is => {
    if (is.is === 'hiz') { await hazirla(is); const px = new Uint8Array(4), T = [], CP = [], AD = []; for (let i = 0; i < 30; i++) ciz(); for (let i = 0; i < (is.n || 240); i++) { const t = performance.now(); adim(1 / 60); AD.push(performance.now() - t); ciz(); CP.push(performance.now() - t); gl().readPixels(0, 0, 1, 1, gl().RGBA, gl().UNSIGNED_BYTE, px); T.push(performance.now() - t); } const s = T.slice(30).sort((a, b) => a - b), o = s.reduce((a, b) => a + b, 0) / s.length; return `ortalama ${o.toFixed(1)} ms = ${(1000 / o).toFixed(0)} kare/sn, adim ${(AD.reduce((a, b) => a + b, 0) / AD.length).toFixed(2)} islemci ${(CP.reduce((a, b) => a + b, 0) / CP.length).toFixed(1)} ms, en kotu %5 ${s[Math.floor(s.length * .95)].toFixed(1)} ms, ucgen ${(motor.ucgen / 1e6).toFixed(2)} M, cagri ${motor.cagri}`; }
    if (is.is === 'video') { await hazirla(is); const h = is.hiz || 60, n = Math.round(is.sure * h); for (let i = 0; i < (is.isin || 20); i++) ciz(); for (let i = 0; i < n; i++) { for (let q = 0; q < (is.kat || 1); q++) { adim(1 / h / (is.kat || 1)); ciz(); } await yolla(is.ad, 'image/jpeg', .95, '&hiz=' + h); } return n + ' kare'; }
    await hazirla(is); for (let i = 0; i < (is.n || 32); i++) ciz(); await yolla(is.ad, is.ad.endsWith('jpg') ? 'image/jpeg' : 'image/png', .92); return '';
  };
}
