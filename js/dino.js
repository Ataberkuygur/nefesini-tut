// Dinozor: ag + iskelet + deri + dis/pence/goz + yuruyus
import * as THREE from 'three';
import { DIS, DISR, KEMIK, K, KF, CN, KAFA, GOZ, BACAK, PARMAK, KOL, GV, BC, yW, zW, kafadan, ceneden } from '../yapim/govde.mjs';
import { dokuYap } from './deridoku.js';
const GR = GOZ.r * KAFA.s;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), kar = THREE.MathUtils.lerp, kis = THREE.MathUtils.clamp, ss = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const F = v => v.toFixed(4), DEG = { yu: yW(1.9001), yf: yW(3) - 3, yo: 1 / yW(1), zk: zW(1.5) - .5, hz: KAFA.o[2], hy: KAFA.o[1], hc: Math.cos(KAFA.egim), hs: Math.sin(KAFA.egim), hb: KAFA.s }, DOL = s => s.replace(/@(yu|yf|yo|zk|hz|hy|hc|hs|hb)/g, (_, k) => F(DEG[k]));
const TP = `
vec2 tp(sampler2D t, float s, vec3 b, vec3 w, inout vec3 g, float amp){ vec4 a=texture2D(t,b.zy*s), c=texture2D(t,b.xz*s+.31), d=texture2D(t,b.xy*s+.67); g+=amp*s*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(c.r,0.,c.g)+w.z*vec3(d.r,d.g,0.)); return w.x*a.ba+w.y*c.ba+w.z*d.ba; }
float hh(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ return n3(p)*.55+n3(p*2.07+3.1)*.29+n3(p*4.3+7.7)*.16; }`;
export const DU = { uKoku: { value: 0 }, uNefes: { value: 0 }, uGirtlak: { value: 0 }, uDarbe: { value: new THREE.Vector4() }, uIslak: { value: .35 }, uCamur: { value: 1 }, uKenar: { value: 0 }, uAgizIsik: { value: .05 } };
function deriMal(pul, kiris, sinema) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: .6, metalness: 0, envMapIntensity: 1, clearcoat: 0, ior: 1.42 }); m.defines = { ...m.defines, DINO: 1, DINO_SSS: 1 };
  if (sinema) m.defines.DINO_YAKIN = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, DU, { tPul: { value: pul }, tKiris: { value: kiris } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aA; attribute vec4 aD; varying vec3 vB; varying vec3 vBN; varying vec4 vA; varying vec4 vD; varying mat3 vM; uniform float uNefes, uGirtlak, uKoku; uniform vec4 uDarbe;`)
      .replace('#include <begin_vertex>', `vec3 transformed=position; vB=position; vBN=normal; vA=aA; vD=aD; vM=normalMatrix*mat3(skinMatrix);
{ float g=smoothstep(.3,.9,position.z)*smoothstep(2.2,1.5,position.z)*smoothstep(3.6,3.0,position.y); transformed+=normal*g*uNefes*.049;
 float t=smoothstep(2.1,2.6,position.z)*smoothstep(3.25,2.9,position.z)*smoothstep(3.5,3.0,position.y); transformed+=normal*t*uGirtlak*.035;
 transformed.y+=t*uDarbe.z+smoothstep(.24,1.34,position.z)*smoothstep(2.95,2.05,position.z)*smoothstep(4.28,3.26,position.y)*uDarbe.w*1.65;
 // Burun kanatları; delik merkezinden dışa esne
 vec3 burun=vec3(abs(position.x),position.yz)-vec3(.175,3.723,4.550);
 float ac=smoothstep(.14,.046,length(burun))*uKoku;
 transformed+=vec3(sign(position.x)*.012,burun.y*.23,burun.z*.12)*ac;
 float u=smoothstep(1.8,2.4,position.y)*smoothstep(3.5,3.0,position.y)*smoothstep(-1.,-.2,position.z)*smoothstep(1.6,.9,position.z); transformed.y+=u*(position.x>0.?uDarbe.x:uDarbe.y)*(.69+.31*sin(position.y*7.+position.z*4.))*smoothstep(.2,.5,abs(position.x)); }`);
    s.fragmentShader = DOL(s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vB; varying vec3 vBN; varying vec4 vA; varying vec4 vD; varying mat3 vM; uniform sampler2D tPul,tKiris; uniform float uIslak,uCamur,uKenar,uAgizIsik; float gInce; vec3 gKan; float gNem, yaygin, gYans; float gAO, gRo, gKap, agizG; vec3 gN, gKn;${TP}`)
      .replace('#include <color_fragment>', `
vec3 b=vB, bn=normalize(vBN), w=pow(abs(bn),vec3(6.)); w/=w.x+w.y+w.z; vec3 g=vec3(0.); float uz=length(vViewPosition);
float kafa=vD.a, goz=vD.g, agiz=vA.b, dil=vA.a, kov=vA.g, ayak=smoothstep(1.,.55,b.y); vec3 yb=vec3(b.x,b.y>@yu?b.y-@yf:b.y*@yo,b.z>.5?.5+(b.z-.5)/@zk:b.z);
float sirt=smoothstep(-.35,.75,bn.y+ (yb.y-2.45)*.45*(1.-ayak)); float iri=n3(b*1.7);
float ka=(1.-agiz)*(1.-vD.r*.8);
vec2 p1=tp(tPul,3.7,b,w,g,ka*mix(.00182,.00114,goz)*(.7+.6*iri)), p2=tp(tPul,12.,b+.7,w,g,ka*.00076+agiz*.00023), p3=vec2(.5);
if(uz<3.5) p3=tp(tPul,31.,b+.2,w,g,mix(.00042,.0005,goz)*(1.-dil*.5)*smoothstep(3.5,1.5,uz));
vec2 k1=tp(tKiris,1.9,b*vec3(1.,1.,1.4),w,g,ka*.0035*(1.-kafa*.62)*(1.-goz)), k2=tp(tKiris,4.1,b+.4,w,g,ka*.0019*(1.-kafa*.48));
float bog=(1.-smoothstep(.0,.55,p1.x)), cat=1.-smoothstep(.15,.75,k1.x), cat2=1.-smoothstep(.2,.8,k2.x);
// Kömür renkli sırt, çatallanan bantlar ve açık boğaz
float s1=f3(b*vec3(1.3,1.1,1.5)+2.), s2=f3(b*vec3(4.5,2.2,6.5)+9.), s3=f3(b*11.);
float doku=.54*(s1-.5)+.32*(s2-.5)+.14*(s3-.5);
float kuyruk=smoothstep(-.65,-4.,yb.z);
float yk=(yb.y-2.58)/mix(1.,.36,kuyruk)+doku*.86+.14*bn.y;
float alt=smoothstep(-.25,-.78,yk)*smoothstep(1.05,1.74,yb.y);
float ust=smoothstep(.03,.66,yk+.28*sirt);
vec3 tas=vec3(.032,.038,.036), kum=vec3(.431,.381,.296);
vec3 c=mix(vec3(.127,.085,.051),vec3(.32,.197,.116),smoothstep(.29,.65,s2));
float zc=yb.z*1.54-.37*yb.y+.15*sin(yb.y*4.+yb.z*2.)+1.12*doku+.15*sin(4.*yb.z+1.5*yb.y)+.07*sin(7.*yb.y+6.*b.x);
float cizgi=abs(fract(zc)-.5)*2.;
float sivri=.267+.30*clamp(yk,-.7,1.)+.58*(s1-.5)+.38*(s3-.5)+.08*sin(11.*yb.z+yb.y);
float bant=1.-smoothstep(sivri-.09,sivri+.09,cizgi);
// Koyu kabukların dibinde kopuk küçük lekeler
float catalli=abs(fract(zc+.21+.19*s1)-.5)*2.;
bant=max(bant,.81*smoothstep(.21,.01,catalli)*smoothstep(.39,.63,s2)*smoothstep(-.71,.14,yk));
float benek=smoothstep(.58,.72,s3+.27*(s2-.5)+.15*(p1.y-.5));
float omuz=smoothstep(.47,.68,s2+.25*sin(17.*yb.y-5.*yb.z));
c=mix(c,tas,mix(max(ust*.88,bant*.89),1.,.67*benek));
c=mix(c,kum,alt*.92);
c=mix(c,vec3(.084,.067,.046),.76*omuz*smoothstep(2.25,1.33,yb.y));
c=mix(c,kum*1.23,.44*smoothstep(.66,.71,s2-.4*(s3-.5))*(1.-ust));
// Gözden çeneye uzanan maske, kızıl kaş ve burun zırhı
vec2 hk=vec2(b.z-@hz,b.y-@hy); float hy=(hk.y*@hc+hk.x*@hs)/@hb, hz=(-hk.y*@hs+hk.x*@hc)/@hb, hx=abs(b.x)/@hb;
vec3 kc=mix(vec3(.178,.106,.068),vec3(.33,.225,.125),smoothstep(.32,.63,s2));
float yanak=hy+.20*hz+.23*doku;
float tepe=smoothstep(.426,.623,yanak+.066*bn.y);
kc=mix(kc,tas,.91*tepe);
float maske=abs(hy-.463+.42*max(.5-hz,0.)+.3*max(hz-.5,0.)+.20*doku);
float iz=smoothstep(.156,.051,maske)*smoothstep(1.13,.54,hz)*smoothstep(.07,.22,hx);
float damla=smoothstep(.062,.01,abs(hz-.37-.23*hy+.16*doku))*smoothstep(.08,.38,hy);
kc=mix(kc,tas*.59,max(goz,max(iz*.81,damla)));
float kas=smoothstep(.457,.536,hy+.034*bn.y+.18*doku)*smoothstep(.142,.263,hx)*smoothstep(.82,.49,hz);
float boy=max(kas,vD.r);
kc=mix(kc,mix(vec3(.166,.054,.028),vec3(.451,.134,.061),s3),boy*.93);
float burun=smoothstep(1.04,1.31,hz+.22*doku)*smoothstep(.035,.25,hy);
kc=mix(kc,vec3(.059,.046,.032),burun*.94);
kc=mix(kc,kum,smoothstep(.042,-.105,hy+.15*doku)*.87);
// Dudağın üstünde pigmentli ince kenar, dişin arkasında koyu bir hat
float dudakIz=smoothstep(.065,.012,abs(hy+.028+.043*(p1.y-.5)))*smoothstep(.39,.71,hz);
kc*=1.-.38*dudakIz;
kc*=1.-.33*smoothstep(-.12,-.42,hy)*smoothstep(.55,.89,hz);
// Burun deliğinin iç yüzü ve kıvrımlı kenarı
float oluk=length(vec2((hz-1.272)*.62,hy-.294+(hz-1.27)*.22));
float burunIci=smoothstep(.044,.024,oluk)*smoothstep(.142,.109,hx)*smoothstep(.15,.23,hy);
kc=mix(kc,tas,.56*benek);
kc*=1.-burunIci*.91;
c=mix(c,kc,kafa);
c*=.72+.56*p1.y; c*=.84+.32*p2.y; c*=1.-.34*bog; c*=1.-.2*cat*(1.-kafa*.81); c*=1.-.14*cat2;
c*=mix(.76,1.13,smoothstep(.18,.75,kov))*(.8+.40*s3);
// camur: ayakta kalin, bacakta sicrama
float cm=uCamur*smoothstep(1.25,.12,b.y+(s2-.5)*1.3+(s3-.5)*.7); cm=max(cm*.92,uCamur*.5*smoothstep(.62,.70,s2+.5*(s3-.5))*smoothstep(2.3,.7,b.y)); cm*=1.-smoothstep(.6,.8,kov)*.5; vec3 cam=mix(vec3(.070,.050,.034),vec3(.115,.085,.058),s3); float kuru=cm*smoothstep(.18,.63,b.y+.47*(s2-.5)+.32*(p1.y-.5));
cam=mix(cam*.73,vec3(.192,.141,.091),kuru);
float tortu=smoothstep(.51,.67,s3+.18*(p1.y-.5)+.23*(s2-.5))*smoothstep(1.68,.47,b.y);
c=mix(c,cam,cm); c=mix(c,cam*.52,tortu*.84);
g*=1.-cm*.38;
// agiz ici
float eti=1.-abs(dil*2.-1.);
float kat=sin(hz*78.-18.*hx+1.1*sin(14.*hz)+.86*(s3-.5));
float papil=smoothstep(.04,.82,p2.x);
#ifdef DINO_YAKIN
vec2 dilPul=tp(tPul,17.,b*vec3(1.,.95,.66),w,g,agiz*.00032);
papil=mix(papil,dilPul.y,.68);
#endif
float lifEt=n3(vec3(hx*69.,hy*28.,hz*31.));
vec3 et=mix(vec3(.104,.028,.033),vec3(.451,.147,.124),.55*s3+.45*lifEt);
et*=.84+.26*kat+.15*p2.y;
vec3 dilRenk=mix(vec3(.196,.044,.052),vec3(.502,.172,.153),papil*.68+s2*.32);
dilRenk*=.58+.39*lifEt+.25*smoothstep(.002,.023,hx)+.24*smoothstep(.15,.68,p2.x);
et=mix(et,dilRenk,smoothstep(.56,.93,dil));
et=mix(et,mix(vec3(.211,.05,.037),vec3(.59,.215,.144),lifEt),eti*agiz);
et*=mix(.025,1.,smoothstep(.103,.465,hz));
c=mix(c,et,agiz);
// Çatlaklarda ve burun sırtında çevreden kalan yaygın ışık
yaygin = (1.-agiz)*(.093*kafa + .073*alt);

#ifdef DINO_YAKIN
// Küçük şişkin plakalar ve kırık keratin
vec2 plaka=tp(tPul,.83,b+1.14,w,g,.0034*(1.-agiz)*(ust*(1.-kafa)+kafa*.39*tepe));
c*=1.-(1.-smoothstep(.05,.56,plaka.x))*.31*(1.-agiz)*max(ust,kafa*tepe);
// İnce kabuk altı eski sıyrıklar, bir yanda iki paralel iz
// Kalçada yay biçiminde kapanmış diş yaraları
vec2 kalca=vec2(yb.z-.01,yb.y-2.62);
float ceneIz=abs(length(kalca*vec2(.78,1.))-.265+.115*doku);
float bolge=smoothstep(.77,.931,abs(b.x))*smoothstep(.29,.07,kalca.x)*smoothstep(0.,.18,kalca.y+.20);
float yaraYeri=bolge*smoothstep(.035,.006,ceneIz)*smoothstep(.03,.92,sin(atan(kalca.y,kalca.x)*11.+2.6*doku));
c=mix(c,vec3(.215,.115,.075)*(.53+.71*p1.y),yaraYeri*.76);
g.y+=.38*yaraYeri*sign(kalca.y);
float izZ=hz+.49*hy+.016*sin(24.*hy)+.019*(s3-.5)+.004*(p1.y-.5);
float yara=min(abs(izZ-.917),abs(izZ-.968)+.003);
float boyu=smoothstep(.085,.153,hy)*smoothstep(.446,.288,hy);
float kesik=boyu*kafa*smoothstep(.119,.17,hx)*step(0.,b.x);
c=mix(c,vec3(.44,.307,.201),kesik*smoothstep(.013,.004,yara)*.86);
c*=1.-.79*kesik*smoothstep(.005,.0,yara);
g.z+=kesik*.54*sign(izZ-(izZ>.9425?.968:.917))*smoothstep(.011,.002,yara);
#endif
float per=vD.b; { float lif=n3(vec3(b.x*30.,hy*9.,hz*75.)); vec3 pr=mix(vec3(.200,.050,.032),vec3(.430,.165,.095),lif*.7+.3*s3); c=mix(c,pr,per*.95); agiz=max(agiz*(1.-per),per*.6); g+=per*vec3(0.,0.,(lif-.5)*.9); }
float kol=smoothstep(.48,.70,abs(b.x))*smoothstep(2.4,1.92,yb.y)*smoothstep(1.49,1.96,yb.z);
float gerdan=smoothstep(2.1,2.65,yb.z)*smoothstep(3.22,2.64,yb.y)*(1.-kafa);
float dudak=kafa*smoothstep(.086,.015,abs(hy+.014))*smoothstep(.42,.65,hz);
float delik=kafa*smoothstep(.095,.041,length(vec3(hx-.14,hy-.29,hz-1.28)));
gInce=clamp(max(max(agiz*.58+dil*.37,per),max(max(kol*.2,gerdan*.05),max(dudak*.78,delik*.88))),0.,1.);
gKan=mix(vec3(.68,.208,.065),vec3(.94,.164,.112),max(agiz,per));
diffuseColor.rgb=c;
float isl=uIslak*(.55+.45*smoothstep(.35,.65,f3(b*vec3(2.2,1.,2.2)+4.))); isl=max(isl,max(agiz,max(sirt*.91,burun*kafa)*uIslak*1.18)); isl=max(isl,goz*.55); isl=mix(isl,.89-.71*kuru,cm*.9);
gRo=mix(.68-.10*p1.y,.245,isl); gRo+=.16*bog*(1.-isl); gRo=mix(gRo,.38,boy*.8); gRo=mix(gRo,.115+.116*lifEt,agiz);
float kapak=goz*smoothstep(.074,.064,length(vec3(hx-.262,hy-.462,hz-.50)));
float bogaz=agiz*(1.-smoothstep(.15,.43,hz));
gYans=(1.-.82*bogaz)*(1.-.55*ayak)*(1.-.21*ust*(1.-kafa));
gRo+=.13*ayak+.048*ust*(1.-kafa)+.33*bogaz;
gRo=mix(gRo,.105,kapak);
gNem=(agiz*smoothstep(.265,.535,hz)+kapak*.87+delik*.34)*(.12+.88*lifEt)*(.26+1.25*p2.y);
 gAO=vA.r*mix(1.,.58,agiz)*mix(1.,.55,bog)*mix(1.,.8,cat)*mix(.6,1.,smoothstep(.2,.55,kov)); gAO=mix(gAO,sqrt(gAO),goz*.8); gKap=isl;
{ float gs=smoothstep(1.7,2.5,b.z)*(1.-kafa)*smoothstep(-.1,.6,bn.z)*(1.-ayak); gAO*=1.-.38*gs; } agizG=agiz; gKn=normalize(vM*bn); g-=dot(g,bn)*bn; gN=normalize(vM*normalize(bn-g));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRo;').replace('#include <normal_fragment_maps>', 'normal=gN;')
      .replace('#include <aomap_fragment>', `reflectedLight.indirectDiffuse+=diffuseColor.rgb*yaygin; reflectedLight.indirectDiffuse*=gAO*mix(vec3(1.),vec3(1.12,1.,.92),1.-gAO); reflectedLight.indirectSpecular*=clamp(pow(saturate(dot(normal,normalize(vViewPosition)))+gAO,2.)-1.+gAO,0.,1.); reflectedLight.directDiffuse*=mix(.45,1.,gAO); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.72,.60)*agizG*(uAgizIsik+.11)*(.35+.65*saturate(dot(normal,normalize(vViewPosition)))); reflectedLight.directSpecular*=mix(.15,1.,gAO*gAO);
#ifdef DINO_YAKIN
// Islak yüzeyde ağız açıklığının yansıması
vec3 ayna=reflect(-normalize(vViewPosition),normal);
float beyaz=pow(saturate(dot(ayna,normalize(vec3(.42,.62,.74)))),44.);
float kenar=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
reflectedLight.indirectSpecular+=gNem*vec3(1.,.88,.78)*(.22*beyaz+.105*kenar)*(.45+.55*gAO);
#endif
#if NUM_DIR_LIGHTS > 0
{ float kn=pow(1.-saturate(dot(gKn,normalize(vViewPosition))),3.6)*(1.-agizG); reflectedLight.directSpecular+=uKenar*smoothstep(-.55,.15,vBN.y)*kn*smoothstep(-.30,.65,dot(gKn,directionalLights[0].direction))*mix(.25,1.,gAO)*vec3(1.,.83,.62)*(.35+.65*(1.-gRo)); }
#endif
reflectedLight.directSpecular*=gYans;
reflectedLight.indirectSpecular*=gYans;`).replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=.5;')); // alfa .5: hareketli piksel isareti
  };
  return m;
}
function gozMal() {
  const m = new THREE.MeshPhysicalMaterial({ roughness: .045, ior: 1.4, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.25 }); m.userData.u = { uBebek: { value: .34 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG; varying vec3 vGo;').replace('#include <begin_vertex>', `#include <begin_vertex>
vG=normalize(position); vGo=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vG; varying vec3 vGo; uniform float uBebek;${TP}`).replace('#include <color_fragment>', `
vec3 q=normalize(vG), bak=normalize(vGo), kr=refract(-bak,q,1./1.36); float R=.70; // iris duzlemi z=.70
float t=(R-q.z*1.0)/min(kr.z,-.05); vec2 p=(q.z>.62)?(q+kr*max(t,0.)).xy:q.xy; float r=length(p)/.70, a=atan(p.y,p.x);
// Lifler kırıcının altında. Açıyı çemberden örnekle, birleşme izi kalmasın.
vec2 yon=p/max(.001,length(p));
float lif=n3(vec3(yon*26.,r*3.))*.53+n3(vec3(yon*63.,r*7.))*.30+n3(vec3(yon*116.,r*12.))*.17;
float yar=length(vec2(p.x/(.050+.34*uBebek),p.y/(.423+.17*uBebek)));
float kovan=smoothstep(.97,1.035,yar), halka=r+.17*(lif-.5);
vec3 iris=mix(vec3(.718,.274,.041),vec3(.255,.076,.012),smoothstep(.33,.96,halka));
iris*=.28+1.37*lif+.39*smoothstep(.49,.59,lif);
iris+=vec3(.48,.334,.074)*smoothstep(.074,0.,abs(halka-.55))*smoothstep(1.04,1.42,yar);
iris*=mix(.006,1.,kovan)*mix(.48,1.,smoothstep(1.,1.35,yar));
vec3 ak=mix(vec3(.024,.013,.008),vec3(.102,.054,.031),n3(q*32.));
diffuseColor.rgb=mix(iris,ak,smoothstep(.78,.94,halka))*mix(.32,1.,smoothstep(.52,.07,q.y));`)
      .replace('#include <dithering_fragment>', 'gl_FragColor.a=.5;').replace('#include <emissivemap_fragment>', `// Korneada yansıyan orman açıklığı ve ince ışık çizgisi
vec3 bakis=normalize(vViewPosition);
vec3 yans=inverseTransformDirection(reflect(-bakis,normal),viewMatrix);
float gok=smoothstep(.1,.78,yans.y), dal=n3(yans*7.)+.26*n3(yans*21.);
float cam=gok*smoothstep(.41,.72,dal);
float parlama=pow(max(dot(yans,normalize(vec3(.66,.59,.39))),0.),310.);
totalEmissiveRadiance+=diffuseColor.rgb*.43+vec3(.72,.87,.96)*cam*.395+vec3(2.7,2.36,1.96)*parlama;
// Kavisli korneada pencere gibi küçük, soğuk bir kırılma
vec2 isik=normal.xy-vec2(-.166,.144);
float parilti=exp(-dot(isik,isik)*540.);
totalEmissiveRadiance+=vec3(1.83,2.04,2.17)*parilti;`);
  };
  return m;
}
function boynuz(uz, r, egri, basi = .9, yan = 12, hal = 12, us = 1.35, kut = .82, asinma = 0) { // kivrik koni, +Z ucu; -Y yonune kivrilir
  const P = [], I = [], Tt = []; for (let i = 0; i <= hal; i++) { const t = (i === hal ? 1 : i / hal * (1 - asinma)), a = t * egri, L = egri > 1e-3 ? uz / egri : uz, z = egri > 1e-3 ? Math.sin(a) * L : t * uz, y = egri > 1e-3 ? -(1 - Math.cos(a)) * L : 0, q = r * Math.pow(1 - Math.pow(t, us), kut) * (i === hal ? 0 : 1); for (let j = 0; j < yan; j++) { const f = j / yan * 6.2832, X = Math.cos(f) * q * basi, kenar = Math.sin(f);
      // Kesici kenarda küçük tırtıklar, kırık uçta eğik bir yüzey
      const tir = yan >= 18 ? Math.pow(Math.abs(kenar),8) * (.07 + .041*(i%2)) : 0;
      const Y = kenar*q*(1+tir), kirik = asinma*ss(.64,.83,t)*(.94+.22*kenar);
      P.push(X, y + Y * Math.cos(a), z + Y * Math.sin(a) - (i===hal ? uz*kirik*.86 : 0)); Tt.push(t); } }
  for (let i = 0; i < hal; i++) for (let j = 0; j < yan; j++) { const a = i * yan + j, b = i * yan + (j + 1) % yan, c = a + yan, d = b + yan; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('aT', new THREE.Float32BufferAttribute(Tt, 1)); return g;
}
function sertMal(dis) { // dis ve pence
  const m = new THREE.MeshPhysicalMaterial({ roughness: dis ? .24 : .30, ior: 1.5 }); m.customProgramCacheKey = () => 'sert' + dis;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, DU); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aT; attribute vec2 aL; varying vec2 vL; varying float vT; varying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=aT; vB=position;' + (dis ? ' vL=aL;' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vT; varying vec2 vL; varying vec3 vB; uniform float uCamur;${TP}`).replace('#include <color_fragment>', dis ? `
float gv=clamp((vT-vL.y)/(1.-vL.y),0.,1.), n=n3(vB*70.+vL.x*30.), l=n3(vB*vec3(230.,230.,16.)+vL.x*9.)*.7+n3(vB*vec3(520.,520.,40.)+vL.x*9.)*.3, q=n3(vB*24.+vL.x*50.); float dip=1.-smoothstep(.04,.55,gv+.26*(q-.5)+.19*(l-.5));
vec3 mine=mix(vec3(.595,.47,.28),vec3(.89,.794,.585),.72*n+.28*vL.x);
vec3 c=mix(mine,vec3(.224,.089,.028),dip*(.58+.24*vL.x));
c*=.78+.34*l;
c=mix(c,vec3(.105,.047,.019),smoothstep(.63,.87,l)*(.46-.24*gv));
c=mix(c,vec3(.207,.049,.036),1.-smoothstep(.0,.105,gv));
c*=mix(.32,1.,smoothstep(.0,.28,gv));
diffuseColor.rgb=c;` : `
float n=n3(vB*40.), l=n3(vB*vec3(160.,160.,18.)); vec3 c=mix(vec3(.022,.019,.017),vec3(.060,.049,.040),l); c=mix(c,vec3(.115,.092,.068),smoothstep(.65,1.,vT)*.5); c=mix(c,vec3(.085,.062,.043),uCamur*smoothstep(.45,.7,n+.35*(1.-vT))*.9); diffuseColor.rgb=c;`).replace('#include <dithering_fragment>', 'gl_FragColor.a=.5;'); if (dis) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.91,.76)*.17;'); }; // dis: hafif isik gecirgenligi
  return m;
}
// Modeller gzip olarak iner ve tarayicida acilir; hepsi ayni anda baslar, ilerleme acilis yazisinda gorunur
const BOY = { ayak: 1287478, govde: 2738542, goz: 2779367, h_ayak: 214093, h_govde: 457602, h_goz: 390053, h_kafa: 1085497, h_kol: 95421, kafa: 7489775, kol: 564463 }, TOP = Object.values(BOY).reduce((a, b) => a + b, 0); let inen = 0;
const indir = async ad => {
  const c = await fetch(`geo/${ad}.bin.gz`); if (!c.ok) throw new Error(`model inmedi (${ad}, ${c.status})`);
  const say = new TransformStream({ transform(p, k) { inen += p.byteLength; if (inen < TOP) { const y = document.getElementById('y'); if (y) y.textContent = `Dinozor iniyor… %${Math.floor(inen / TOP * 100)}`; } k.enqueue(p); } });
  return new Response(c.body.pipeThrough(say).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};
const INEN = Object.fromEntries(Object.keys(BOY).map(ad => [ad, indir(ad)])); for (const p of Object.values(INEN)) p.catch(() => {});
async function agOku(ad) {
  const b = await INEN[ad], [n, m] = new Uint32Array(b, 0, 2), g = new THREE.BufferGeometry(); let o = 8; const al = (T, k) => { const a = new T(b, o, n * k); o += a.byteLength; return a; };
  g.setAttribute('position', new THREE.BufferAttribute(al(Float32Array, 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(al(Int8Array, 4), 4, true)); g.setAttribute('aA', new THREE.BufferAttribute(al(Uint8Array, 4), 4, true)); g.setAttribute('aD', new THREE.BufferAttribute(al(Uint8Array, 4), 4, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(al(Uint8Array, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(al(Uint8Array, 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, o, m), 1)); return g;
}
// Üst ve alt diş etine bağlı lifler. İki ucu kendi kemiğinde kalır.
function salyaYap(isk) {
  const P = [], I = [], WI = [], WA = [], N = 8, H = 24;
  for (const [s,z,dz,r] of [[1,.686,.026,.0035],[1,.713,.033,.00145],[-1,.767,-.055,.0026],[-1,.611,-.01,.0036],[1,1.078,-.092,.0019]]) {
    const a = V(...kafadan(s*(DISR(z,true)-.016),KF(z,1)+.035,z));
    const b = V(...ceneden(s*(DISR(z+dz,false)-.008),CN(z+dz,0)-.032,z+dz));
    for (let i=0;i<=H;i++) {
      const t=i/H, p=a.clone().lerp(b,t), f=Math.sin(t*Math.PI);
      p.z-=.044*f; p.x-=s*(.012+.010*Math.sin(z*42+t*3))*f;
      const rad=r*(.57+3.85*(1-f)**6+1.37*Math.exp(-(((t-.68)/.053)**2)));
      for (let j=0;j<N;j++) {
        const u=j*2*Math.PI/N, q=P.length/3, k=j===N-1?q+1-N:q+1;
        P.push(p.x+Math.cos(u)*rad,p.y,p.z+Math.sin(u)*rad);
        WI.push(K.kafa,K.cene,0,0); WA.push(1-t,t,0,0);
        if (i<H) I.push(q,k,q+N,k,k+N,q+N);
      }
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(WI,4));
  g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(WA,4));
  g.setIndex(I); g.computeVertexNormals();
  const m=new THREE.MeshPhysicalMaterial({color:0x98837a,transparent:true,opacity:.425,depthWrite:false,roughness:.105,ior:1.35,envMapIntensity:3.1,emissive:0x564b43});
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `
      vec3 gor=normalize(vViewPosition);
      float yan=pow(1.-saturate(dot(normal,gor)),2.);
      totalEmissiveRadiance+=vec3(.34,.31,.27)*yan;
    `);
  };
  const ag=new THREE.SkinnedMesh(g,m);
  ag.bind(isk,new THREE.Matrix4()); ag.bindMode='detached'; ag.frustumCulled=false;
  return ag;
}

export async function dinoKur(rend) {
  const kok = new THREE.Group(), kem = KEMIK.map(k => { const b = new THREE.Bone(); b.name = k.ad; return b; }), R = KEMIK.map(k => V(...k.p));
  KEMIK.forEach((k, i) => { if (k.ust < 0) { kok.add(kem[i]); kem[i].position.copy(R[i]); } else { kem[k.ust].add(kem[i]); kem[i].position.copy(R[i]).sub(R[k.ust]); } });
  const isk = new THREE.Skeleton(kem, R.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
  // Motor oyun modunda çizim tamponunu saklamıyor.
  const sinema = !!rend?.getContext().getContextAttributes().preserveDrawingBuffer;
  const deri = deriMal(dokuYap(rend, 'pul', 1024), dokuYap(rend, 'kiris', 1024), sinema), I4 = new THREE.Matrix4();
  if (sinema) kok.add(salyaYap(isk));
  const parca = {}; for (const ad of ['govde', 'kafa', 'goz', 'ayak', 'kol']) { const m = new THREE.SkinnedMesh(await agOku(ad), deri); m.bind(isk, I4); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bindMode = 'detached'; m.bindMatrixInverse.copy(I4); kok.add(m); parca[ad] = m; }
  // hafif ag: golge, yansima ve hiz gecislerinde kullanilir
  const hafifP = []; for (const ad of ['govde', 'kafa', 'goz', 'ayak', 'kol']) { const m = new THREE.SkinnedMesh(await agOku('h_' + ad), deri); m.bind(isk, I4); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bindMode = 'detached'; m.bindMatrixInverse.copy(I4); m.visible = false; kok.add(m); hafifP.push(m); }
  const hafif = h => { h ||= D.sade; for (const m of hafifP) m.visible = h; for (const k in parca) parca[k].visible = !h; };
  // sert parcalar tek kemige bagli: kemigin cocugu olarak
  const disM = sertMal(true), penM = sertMal(false), ek = (g, mal, kemik, p, q) => { const m = new THREE.Mesh(g, mal); m.position.copy(p).sub(R[K[kemik]]); m.quaternion.copy(q); m.castShadow = m.receiveShadow = true; kem[K[kemik]].add(m); return m; };
  const yonel = (ileri, asagi) => { const z = ileri.clone().normalize(), y = asagi.clone().negate(); y.addScaledVector(z, -y.dot(z)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
  for (const t of DIS) { const z = t.z, ust = t.ust, w = DISR(z, ust), y = ust ? KF(z, 1) + .042 : CN(z, 0) - .040, f = ust ? kafadan : ceneden, s = t.s, p = V(...f(w * s, y, z)), yo = V(...f(w * s + s * (ust ? .07 : .10) + t.a * .6, y + (ust ? -1 : 1), z + (t.on ? .10 : ust ? -.06 : -.02) + t.d)).sub(p), ar = V(...f(w * s, y, z - 1)).sub(p);
    const g = boynuz((t.b + .042) * KAFA.s, t.r * KAFA.s, t.egri, .83, sinema ? 20 : 14, sinema ? 30 : 14, 1.47, .72, t.leke > .87 ? .108 : .017*t.leke), n = g.attributes.position.count, k = (.042 * KAFA.s) / ((t.b + .042) * KAFA.s); g.setAttribute('aL', new THREE.Float32BufferAttribute(new Float32Array(n * 2).map((_, i) => i % 2 ? k : t.leke), 2)); ek(g, disM, ust ? 'kafa' : 'cene', p, yonel(yo, ar)); }
  const ayakP = []; for (const [y, s] of [['S', 1], ['G', -1]]) {
    for (const q of ['ic', 'orta', 'dis']) { const c = V(...BC(PARMAK[q][2])), a = V(...BC(PARMAK[q][1])); c.x *= s; a.x *= s; const yo = c.clone().sub(a).setY(-.05); ek(boynuz(q === 'orta' ? .30 : .26, .070, .85, .78, 16, 16), penM, q + 'B' + y, c.clone().addScaledVector(yo.clone().normalize(), -.035).setY(.125), yonel(yo.setY(.10), V(0, -1, 0))); }
    ek(boynuz(.15, .042, .8, .8), penM, 'tarak' + y, V(...BC([.200 * s, .275, .203])), yonel(V(-.4 * s, -.8, -.1), V(0, 0, 1)));
    ek(boynuz(.155, .031, 1.0, .66), penM, 'el' + y, V(...GV([.612 * s, 1.335, 2.270])), yonel(V(-.15 * s, -1, .25), V(0, 0, -1))); ek(boynuz(.145, .030, 1.0, .66), penM, 'el' + y, V(...GV([.748 * s, 1.298, 2.230])), yonel(V(.1 * s, -1, .1), V(0, 0, -1)));
  }
  // ayni kemigin disleri ve penceleri tek agda toplanir (cizim cagrisi azalir)
  for (const b of kem) for (const mal of [disM, penM]) { const L = b.children.filter(m => m.isMesh && m.material === mal); if (L.length < 2) continue; const g = new THREE.BufferGeometry(), I = []; let n = 0; for (const m of L) { m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); for (const i of m.geometry.index.array) I.push(i + n); n += m.geometry.attributes.position.count; b.remove(m); } for (const ad in L[0].geometry.attributes) { const k = L[0].geometry.attributes[ad].itemSize, d = new Float32Array(n * k); let o = 0; for (const m of L) { d.set(m.geometry.attributes[ad].array, o); o += m.geometry.attributes[ad].array.length; } g.setAttribute(ad, new THREE.BufferAttribute(d, k)); } g.setIndex(I); const M = new THREE.Mesh(g, mal); M.castShadow = M.receiveShadow = true; b.add(M); }
  // goz: kure + kirpma zari
  const gM = gozMal(), gozler = [], gzG = new THREE.SphereGeometry(GR, 64, 48).rotateX(Math.PI / 2); { const p = gzG.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / GR, k = 1 + .055 * ss(.70, .95, z); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } gzG.computeVertexNormals(); }
  const zarM = new THREE.MeshPhysicalMaterial({ color: 0x656256, roughness: .24, transparent: true, opacity: .46, depthWrite: false, side: 2 }), zarG = new THREE.SphereGeometry(GR + .005, 40, 24, 0, Math.PI, 0, Math.PI * .5);
  for (const s of [1, -1]) { const e = new THREE.Object3D(); e.position.copy(V(...kafadan(GOZ.c[0] * s, GOZ.c[1], GOZ.c[2]))).sub(R[K.kafa]); const yon = V(...kafadan((GOZ.c[0] + GOZ.yon[0]) * s, GOZ.c[1] + GOZ.yon[1], GOZ.c[2] + GOZ.yon[2])).sub(V(...kafadan(GOZ.c[0] * s, GOZ.c[1], GOZ.c[2]))); e.quaternion.copy(yonel(yon, V(0, -1, 0))); kem[K.kafa].add(e); const k = new THREE.Mesh(gzG, gM); k.receiveShadow = true; e.add(k); const z = new THREE.Mesh(zarG, zarM); e.add(z); gozler.push({ e, k, z, yon: yon.normalize() }); }
  const D = { hafif, sert: [disM, penM], kok, kem, isk, parca, gozler, bebek: gM.userData.u.uBebek, R, deri }; D.poz = pozcu(D); D.poz.sifirla(); return D;
}
// ---- hareket. Ayak basisi dunyada sabit, govde ona gore; darbeler yayla soner
const yay = (f, z) => ({ x: 0, v: 0, h: 0, adim(dt) { const w = 6.2832 * f; const n = Math.max(1, Math.ceil(dt / .008)); for (let i = 0; i < n; i++) { const d = dt / n; this.v += (-w * w * (this.x - this.h) - 2 * z * w * this.v) * d; this.x += this.v * d; } return this.x; } });
function pozcu(D) {
  const { kem, R, kok } = D, q1 = new THREE.Quaternion(), YER = { S: BACAK, G: BACAK }, YAN = V(1, 0, 0), rest = (a, b) => R[K[b]].clone().sub(R[K[a]]);
  const Lf = rest('uylukS', 'baldirS').length(), Lt = rest('baldirS', 'tarakS').length(), Lm = rest('tarakS', 'ayakS').length(), YM = R[K.ayakS].y;
  const S = { t: 0, faz: 0, yol: 0, bas: V(), yon: 0, hiz: 0, ayak: {}, egil: 0, kafaYaw: 0, kafaPitch: 0, uzan: 0, agiz: 0, kirp: 0, nefesF: 0, koku: 0, zemin: () => 0, bakis: null, olay: [] }, dusey = yay(1.55, .22), kafaY = yay(1.25, .28), cY = yay(3.1, .22), dS = yay(2.6, .12), dG = yay(2.6, .12), gogus = yay(2.2,.37), sarki = yay(2.85,.24), donY = yay(.5, .7), roll = yay(1.2, .35);
  let DF = .66, ADIM = 3, kos = 0, ACI = .24, yur = 0, yerY = 0, cok = 0, fazla = 0; // kos: 0 yuruyus, 1 kosu; yur: adim atiyor mu; cok: bacak yetsin diye kalca iner
  const SAL = .78, PRM = ['ic', 'orta', 'dis'], uz2 = (ad, kok) => { const v = R[K[ad]].clone().sub(R[K[kok]]); return { x: v.x, y: v.y, z: v.z, l: Math.hypot(v.y, v.z), b: Math.atan2(v.y, v.z) }; }, PK = {}; for (const y of ['S', 'G']) for (const q of PRM) { const u = V(...BC(PARMAK[q][2])); if (y === 'G') u.x *= -1; const c = u.clone().sub(R[K[q + 'B' + y]]); PK[q + y] = { a: uz2(q + 'A' + y, 'ayak' + y), b: uz2(q + 'B' + y, q + 'A' + y), c: { x: c.x, y: c.y, z: c.z, l: Math.hypot(c.y, c.z), b: Math.atan2(c.y, c.z) }, B: uz2(q + 'B' + y, 'ayak' + y), yB: R[K[q + 'B' + y]].y, yC: u.y }; }
  const eY = (v, e) => v.y * Math.cos(e) - v.z * Math.sin(e), eZ = (v, e) => v.y * Math.sin(e) + v.z * Math.cos(e), yaw2 = a => Math.atan2(Math.sin(a), Math.cos(a));
  // adim boyu hizin karekokuyle uzar: agir hayvan yavasken kisa, hizliyken uzun basar. En yavas halde bile havadaki ayak SAL sn icinde iner
  const tempo = v => { const L = Math.max(.8, kar(2.5, 2.42, kos) * Math.sqrt(Math.max(v, 0))), r0 = v / L, rf = Math.max(r0, (1 - DF) / SAL); return { L, r0, rf, basma: v < .05 ? 0 : v * ((1 - DF) / rf + (2 * DF - 1) / r0) }; };
  const dunyaQ = i => { const q = new THREE.Quaternion(); let b = kem[i]; while (b && b !== kok) { q.premultiply(b.quaternion); b = b.parent; } return q; };
  const temel = (yon, yan) => { const y = yon.clone().normalize(), x = yan.clone().addScaledVector(y, -yan.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y)); };
  const cevir = (rd, d, yan) => new THREE.Quaternion().setFromRotationMatrix(temel(d, yan).multiply(temel(rd, YAN).transpose()));
  const ileri = a => V(Math.sin(a), 0, Math.cos(a)), sag = a => V(Math.cos(a), 0, -Math.sin(a));
  const yerBul = (y, m, a, on) => { const s = y === 'S' ? 1 : -1, p = m.clone().addScaledVector(ileri(a), on + R[K.ayakS].z - .12).addScaledVector(sag(a), s * ACI); p.y = S.zemin(p.x, p.z); return p; };
  S.sifirla = (x = 0, z = 0, a = 0, faz = .33) => { S.bas.set(x, 0, z); S.yon = a; S.faz = faz; kos = 0; DF = .66; ACI = .24; yur = 0; cok = fazla = 0; const T = tempo(1.2); for (const [y, o] of [['S', 0], ['G', .5]]) { const f = (faz + o) % 1, st = f < DF; S.ayak[y] = { p: yerBul(y, S.bas, a, st ? (.5 - f / DF) * T.basma : -T.basma / 2), a, yerde: st, f, son: null }; } yerY = (S.ayak.S.p.y + S.ayak.G.p.y) / 2; gogus.x = gogus.v = sarki.x = sarki.v = dusey.x = dusey.v = 0; ciz(); };
  S.adim = dt => { // hiz (m/sn) ve donus (rad/sn) disaridan
    S.t += dt; kos += (ss(2.2, 4.6, S.hiz) - kos) * Math.min(1, dt * 3); DF = kar(.66, .53, kos); ACI = kar(.24, .17, kos); const d = S.hiz * dt, T = tempo(S.hiz); ADIM = T.L; S.yon += (S.donus || 0) * dt; S.bas.addScaledVector(ileri(S.yon), d); S.yol += d; S.olay.length = 0;
    // dururken govde ayaklarin uzerinden kaydiysa ya da dondugunde bir adim atar
    const hava = !S.ayak.S.yerde || !S.ayak.G.yerde, bozuk = ['S', 'G'].some(y => { const A = S.ayak[y], n = yerBul(y, S.bas, S.yon, 0); return Math.abs(yaw2(S.yon - A.a)) > .42 || Math.hypot(A.p.x - n.x, A.p.z - n.z) > 1.15; }), hz = hava || (bozuk && S.hiz < .6) ? T.rf : T.r0;
    S.faz = (S.faz + hz * dt) % 1; yur += ((hava || S.hiz > .12 ? 1 : 0) - yur) * Math.min(1, dt * 3.2);
    for (const [y, o] of [['S', 0], ['G', .5]]) { const f = (S.faz + o) % 1, A = S.ayak[y], yerde = f < DF;
      if (yerde && !A.yerde) { A.p.copy(A.hedef || yerBul(y, S.bas, S.yon, T.basma / 2)); A.a = A.hedefA ?? S.yon; const g = kis(S.hiz / 1.5, .35, 1.2); gogus.v -= .54*g; dusey.v -= .42 * g; kafaY.v += .30 * g; cY.v += .9 * g; (y === 'S' ? dS : dG).v += .55 * g; S.olay.push({ y, p: A.p.clone() }); }
      A.yerde = yerde; A.f = f;
      if (!yerde) { const kal = (1 - f) / T.rf, w = S.donus || 0, m = S.bas.clone().addScaledVector(ileri(S.yon + w * kal / 2), S.hiz * kal); A.hedefA = S.yon + kis(w * (kal + .45), -.5, .5); 
        // devrik govdenin ustune degil, onune ya da arkasina basar
        const on = T.basma * (.5 - .10 * kos), duz = k => { const p = yerBul(y, m, A.hedefA, on + k), h = [-.15, .3, .75].map(z => S.zemin(p.x + Math.sin(A.hedefA) * z, p.z + Math.cos(A.hedefA) * z)); return Math.max(...h) - Math.min(...h) < .16; }; A.sec ??= 0; if (!duz(A.sec)) A.sec = [0, .3, -.3, .6, -.6, .9, -.9].find(duz) ?? 0; A.sap = (A.sap || 0) + (A.sec - (A.sap || 0)) * Math.min(1, dt * 9); A.hedef = yerBul(y, m, A.hedefA, on + A.sap); let en = 0; for (let i = 1; i < 8; i++) for (const z of [-.1, .5]) en = Math.max(en, S.zemin(kar(A.p.x, A.hedef.x, i / 8) + Math.sin(S.yon) * z, kar(A.p.z, A.hedef.z, i / 8) + Math.cos(S.yon) * z)); en = Math.max(0, en - Math.max(A.p.y, A.hedef.y) - .06); A.eng = (A.eng || 0) + (en - (A.eng || 0)) * Math.min(1, dt * 14); } else { A.sec = undefined; A.eng = 0; } }
    const yh = ['S', 'G'].map(y => (S.ayak[y].yerde || !S.ayak[y].hedef ? S.ayak[y].p : S.ayak[y].hedef).y); yerY += ((yh[0] + yh[1]) / 2 - yerY) * (1 - Math.exp(-dt * (3 + S.hiz * 1.2))); cok += (kis(cok + fazla * 1.4, 0, .4) - cok) * Math.min(1, dt * 9); cok *= Math.exp(-dt * 1.2);
    S.nefesF += dt * (S.koku > .3 ? .85 : .26); if (S.koku > .3) S.nefesF += dt * .5 * S.koku; gogus.adim(dt); sarki.h = gogus.x*1.17; sarki.adim(dt); for (const k of [dusey, kafaY, cY, dS, dG]) k.adim(dt); donY.h = kis((S.donus || 0) * 1.1, -.7, .7); donY.adim(dt); ciz(); };
  const ciz = S.ciz = () => {
    const w = S.faz * 6.2832, hz = yur * kis(.5 + S.hiz * .36, 0, 1.15), Sg = sag(S.yon);
    for (const b of kem) b.quaternion.identity();
    // kalca: destek ayagi uzerine kay, basista cok, orta destekte yuksel. Sol ayak (S) destek ortasi faz=DF/2
    const yanF = Math.cos(w - DF / 2 * 6.2832), bob = Math.cos(2 * (w - DF / 2 * 6.2832)), nef = Math.sin(S.nefesF * 6.2832);
    const kp = S.bas.clone().addScaledVector(Sg, .135 * yanF * Math.min(1, yur * 1.1)); kp.y = yerY - cok + R[0].y - .075 + (.055 - .125 * kos) * bob * hz - .13 * kos + dusey.x * .55 - S.egil * .30 + nef * .008;
    kem[0].position.copy(kp); const E = new THREE.Euler(.03 + S.egil * .10 + .09 * kos + .018 * Math.sin(2 * w + .6) * hz + dusey.x * .10, S.yon + .095 * Math.sin(w - DF / 2 * 6.2832) * hz, -.052 * yanF * hz, 'YXZ'); kem[0].quaternion.setFromEuler(E);
    const ker = (ad, x, y, z) => kem[K[ad]].quaternion.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')), yb = -.095 * Math.sin(w - DF / 2 * 6.2832) * hz;
    ker('bel', .012 * Math.sin(2 * w) * hz, yb * .55 + donY.x * .10, .022 * yanF * hz); ker('gogus', .010 * nef + .01 * Math.sin(2 * w - .5) * hz, yb * .5 + donY.x * .14, .018 * yanF * hz);
    // kuyruk: gecikmeli yan dalga + dusey salinim
    for (let i = 0; i < 10; i++) { const g = .022 + .0095 * i; ker('kuyruk' + i, (i < 3 ? -.012 : .012 + .009 * i) - .010 * Math.sin(2 * w - i * .5) * hz * (.5 + i * .12) - dusey.x * .10 + gogus.x * .28 * Math.exp(-i*.55) + .006 * Math.sin(S.t * .7 - i * .4), g * Math.sin(w - DF / 2 * 6.2832 - .9 - i * .42) * (hz * 1.25 + .0) + .012 * Math.sin(S.t * .55 - i * .45) - donY.x * .10, 0); }
    // boyun + kafa: hedefe bak, govde sallantisini bosalt
    const u = S.uzan, by = S.kafaYaw - .3 * yb, bp = S.kafaPitch, ky = kafaY.x * .16; const pn = [.10, .10, .06, .02];
    for (let i = 0; i < 4; i++) ker('boyun' + (i + 1), .02 + u * [.42, .30, .10, -.10][i] + bp * .12 + ky * (.6 + .2 * i) - pn[i] * .3 + .012 * nef - .012 * Math.sin(2 * w - .8 - i * .2) * hz, by * .19, by * -.05);
    ker('kafa', -.05 - u * .65 + bp * .52 - ky * 1.6 + .016 * Math.sin(2 * w - 1.2) * hz + S.koku * .02 * Math.sin(S.nefesF * 6.2832 * 2), by * .24, (S.kafaRoll || 0) + .012 * yanF * hz);
    ker('cene', KAFA.acik * -1 - .075 + S.agiz + cY.x * .035 + .012 * Math.max(0, nef), 0, 0);
    // kollar
    for (const [y, s] of [['S', 1], ['G', -1]]) { ker('kol' + y, .10 * Math.sin(w + (s > 0 ? 0 : 3.14)) * hz * .5 + dusey.x * .5, 0, 0); ker('onkol' + y, -.50 + dusey.x * .9 + .03 * nef, 0, 0); ker('el' + y, .38 + .06 * Math.sin(S.t * 1.3 + s), 0, 0); }
    kok.updateMatrixWorld(true);
    // Yakalamada alt çenenin iç yüzü bakış noktasını kesmesin.
    // Çene kemiğinin yerel ekseninde ilk duruşun eğimini geri al.
    if (S.bakis && S.uzan > .64 && S.agiz > .44) {
      const cene = kem[K.cene], p = cene.worldToLocal(S.bakis.clone());
      const aci = KAFA.egim + KAFA.acik;
      const ileri = p.z*Math.cos(aci)-p.y*Math.sin(aci), yukari = p.y*Math.cos(aci)+p.z*Math.sin(aci);
      const yakin = ss(2.14,1.64,ileri)*ss(.38,.78,ileri)*ss(.58,.31,Math.abs(p.x));
      const pay = ss(.64,.88,S.uzan)*ss(.44,.61,S.agiz)*yakin;
      cene.rotation.x += pay*kis(Math.atan2(.213-yukari, Math.max(.76,ileri)),0,.205);
    }
    fazla = 0; for (const y of ['S', 'G']) bacak(y, y === 'S' ? 1 : -1);
    kok.updateMatrixWorld(true);
    DU.uKoku.value = S.koku*(.5+.5*nef); DU.uNefes.value = nef * (.71 + .29 * S.koku); DU.uGirtlak.value = Math.sin(S.nefesF * 6.2832 - .7) * (.6 + S.koku) + cY.x * 1.5; DU.uDarbe.value.set(dS.x * 1.37, dG.x * 1.37, sarki.x, gogus.x);
    for (const g of D.gozler) { g.z.rotation.set(kar(-1.13,1.29,S.kirp),0,g.yon.x*.53); if (S.bakis) { g.e.updateMatrixWorld(); const h = g.e.worldToLocal(S.bakis.clone()).normalize(); const ax = kis(Math.atan2(h.x, Math.max(h.z, .05)), -.80, .80), ay = kis(Math.atan2(h.y, Math.max(h.z, .05)), -.48, .48); g.k.rotation.set(-ay, ax, 0, 'YXZ'); } }
  };
  const yerK = (ad, qw) => { const b = kem[K[ad]], p = dunyaQ(KEMIK[K[ad]].ust); b.quaternion.copy(p.invert().multiply(qw)); };
  // parmaklarin dunya egimi: her bogum kendi altindaki yere oturur
  const otur = (y, M, a, e) => PRM.map(q => { const k = PK[q + y], c = Math.cos(a), n = Math.sin(a), yer = (v, z) => S.zemin(M.x + v.x * c + z * n, M.z - v.x * n + z * c), zB = eZ(k.B, e), fa = kis(k.b.b - Math.asin(kis((yer(k.B, zB) + k.yB + (q === 'orta' ? 0 : .14 * ss(.18, .62, e)) - M.y - eY(k.a, e)) / k.b.l, -1, 1)), -.5, 1.25), yB = M.y + eY(k.a, e) + eY(k.b, fa); return [fa, kis(k.c.b - Math.asin(kis((yer({ x: k.B.x + k.c.x }, zB + k.c.z) + k.yC - yB) / k.c.l, -1, 1)), -.4, .4)]; });
  function bacak(y, s) {
    const A = S.ayak[y], f = A.f, oB = PK['orta' + y].B, H = kem[K['uyluk' + y]].getWorldPosition(V()), mx = (Lf + Lt) * .975; let a, e, th, M, pr, kv = 0; const bil = () => M.clone().addScaledVector(ileri(a), -Math.sin(th) * Lm).setY(M.y + Math.cos(th) * Lm);
    if (A.yerde) { const t = f / DF; a = A.a; // topuk kalkarken orta parmagin ucu yerde sabit kalir; ayak onun cevresinde doner
      const kur = x => { e = x; th = kar(.46, .26, t) - e * .62; M = A.p.clone().addScaledVector(ileri(a), oB.z - eZ(oB, e)).setY(A.p.y + YM + oB.y - eY(oB, e)); return bil().distanceTo(H) - mx; };
      const e0 = kar(.35, 1, yur) * .82 * ss(.58 - .04 * ss(.3, 1, kos), 1, t); const em = Math.max(e0, 1.15 * ss(.35, .75, t)); if (kur(e0) > 0) { let p = e0, q = em; if (kur(q) < 0) for (let i = 0; i < 12; i++) { const o = (p + q) / 2; kur(o) > 0 ? p = o : q = o; } const k = kur(q); if (t > .04) fazla = Math.max(fazla, k); }
      pr = otur(y, M, a, e); kv = ss(0, .10, t) * (1 - ss(.72, 1, t)); A.son = { M: M.clone(), e, th, pr, a };
    } else { const t = (f - DF) / (1 - DF), B = A.son ||= { M: A.p.clone().setY(A.p.y + YM + .3), e: .8, th: -.25, pr: PRM.map(() => [.8, 0]), a: A.a }, h = (A.hedef || A.p).clone(), hy = h.y + YM, yol = ss(0, 1, t) * .6 + .4 * t, kiv = Math.sin(Math.PI * kis(t / .8, 0, 1)); a = B.a + yaw2((A.hedefA ?? S.yon) - B.a) * ss(.05, .95, t);
      M = B.M.clone().lerp(h, yol).addScaledVector(sag(S.yon), s * (.07 + .03 * kos) * Math.sin(Math.PI * t)); M.y = kar(B.M.y, hy, ss(0, 1, t)) + (.20 + .22 * kos) * Math.pow(Math.sin(Math.PI * t), 1.5) + (A.eng || 0) * 1.1 * ss(0, .22, t) * (1 - ss(.76, 1, t));
      e = kar(B.e, 0, ss(.22, .92, t)) + .30 * kiv - .16 * Math.sin(Math.PI * kis((t - .7) / .3, 0, 1)); th = kar(B.th, .46, ss(.25, .97, t)) - (.42 + .20 * kos) * Math.sin(Math.PI * kis(t / .8, 0, 1));
      const g = ss(0, .38, t), k = ss(.72, 1, t), son = otur(y, h.setY(hy), a, 0); pr = B.pr.map((p, i) => [kar(kar(p[0], e + .22 * kiv, g), son[i][0], k), kar(kar(p[1], e + .62 * kiv, g), son[i][1], k)]);
      // hicbir parmak yere girmez: gerekirse ayak yukselir
      let ek = 0; PRM.forEach((q, i) => { const c = PK[q + y], z1 = eZ(c.a, e) + eZ(c.b, pr[i][0]), y1 = eY(c.a, e) + eY(c.b, pr[i][0]), z2 = z1 + eZ(c.c, pr[i][1]), y2 = y1 + eY(c.c, pr[i][1]), yer = z => S.zemin(M.x + Math.sin(a) * z, M.z + Math.cos(a) * z), pay = .06 * Math.sin(Math.PI * t); ek = Math.max(ek, yer(z1) + c.yB + pay - M.y - y1, yer(z2) + c.yC + pay - M.y - y2); }); M.y += ek; }
    const Yn = sag(a), Bk = bil(), d = Bk.clone().sub(H); let L = d.length(); if (L > mx) { Bk.addScaledVector(d.clone().normalize(), mx - L); L = mx; }
    const n = Bk.clone().sub(H).normalize(), ca = kis((Lf * Lf + L * L - Lt * Lt) / (2 * Lf * L), -1, 1), on = ileri(S.yon).addScaledVector(sag(S.yon), s * .12); on.addScaledVector(n, -on.dot(n)).normalize(); const Dz = H.clone().addScaledVector(n, Lf * ca).addScaledVector(on, Lf * Math.sqrt(1 - ca * ca));
    const yanU = sag(S.yon); yerK('uyluk' + y, cevir(rest('uyluk' + y, 'baldir' + y), Dz.clone().sub(H), yanU)); yerK('baldir' + y, cevir(rest('baldir' + y, 'tarak' + y), Bk.clone().sub(Dz), yanU.clone().lerp(Yn, .5))); yerK('tarak' + y, cevir(rest('tarak' + y, 'ayak' + y), M.clone().sub(Bk), Yn));
    yerK('ayak' + y, new THREE.Quaternion().setFromEuler(new THREE.Euler(e, a, 0, 'YXZ')));
    // Yerde yükü yay, kalkışta dış parmakları orta parmağa yaklaştır.
    const topla = A.yerde ? 0 : Math.sin(Math.PI * (f - DF) / (1 - DF)) ** 2;
    const ac = .017 * (kv - .3) - .119 * topla;
    PRM.forEach((q, i) => {
      ker2(q + 'A' + y, pr[i][0] - e, q === 'orta' ? 0 : (q === 'ic' ? -1 : 1) * s * ac);
      ker2(q + 'B' + y, pr[i][1] - pr[i][0], 0);
    });
  }
  const ker2 = (ad, x, y) => kem[K[ad]].quaternion.setFromEuler(new THREE.Euler(x, y, 0, 'YXZ'));
  return S;
}
