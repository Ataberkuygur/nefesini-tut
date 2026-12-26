// Dinozorun kendi dokulari (dokular.js kopyasindan ayrildi; orman bunu kullanmaz). Acilista ekran kartinda uretilir (dosya yok). Kirpilmadan doser. RG = yukseklik egimi, B = yukseklik, A = kimlik/oge
import * as THREE from 'three';
const ORT = `precision highp float; varying vec2 vUv; 
vec2 h2(vec2 p){ vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); a+=dot(a,a.yzx+33.33); return fract((a.xx+a.yz)*a.zy); }
float h1(vec2 p){ return h2(p).x; }
float gn(vec2 p, float N){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); 
 #define H(o) h1(mod(i+o,N))
 return mix(mix(H(vec2(0)),H(vec2(1,0)),f.x),mix(H(vec2(0,1)),H(vec2(1,1)),f.x),f.y); }
float fb(vec2 u, float N){ float s=0.,a=.5; for(int i=0;i<6;i++){ s+=a*gn(u*N,N); N*=2.; a*=.5; } return s; }
// iki gecisli Voronoi: x kenar uzakligi, yz hucre kimligi, w merkez uzakligi
vec4 vo(vec2 p, float N, float j){ vec2 n=floor(p), f=fract(p), mg, mr; float md=8.; for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ vec2 g=vec2(a,b), o=(h2(mod(n+g,N))-.5)*j+.5, r=g+o-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } }
 float e=8.; for(int a=-2;a<=2;a++)for(int b=-2;b<=2;b++){ vec2 g=mg+vec2(a,b), o=(h2(mod(n+g,N))-.5)*j+.5, r=g+o-f; if(dot(mr-r,mr-r)>1e-5) e=min(e,dot(.5*(mr+r),normalize(r-mr))); } return vec4(e,h2(mod(n+mg,N)+7.),sqrt(md)); }
`;
const YUK = {
  // deri pullari: duzensiz cokgen, her pul kubbe, aralarda ince bogaz
  pul: `vec2 yuk(vec2 u){
    // Hücre kenarı ince ve keskin, merkezleri farklı yükseklikte.
    vec2 q=u*19.+.78*(vec2(fb(u,5.),fb(u+.37,5.))-.5);
    vec4 v=vo(q,19.,.98), k=vo(u*76.,76.,.93);
    float taban=smoothstep(.0,.087,v.x);
    float d=taban*(.44+.23*v.y+.22*smoothstep(0.,.37,v.x));
    d+=.15*sqrt(max(0.,1.-v.w*v.w))+.07*smoothstep(.0,.2,k.x)*taban;
    return vec2(d,v.z);
  }`,
  // derin kirisik agi
  kiris: `vec2 yuk(vec2 u){ vec2 w=vec2(fb(u,4.),fb(u+.5,4.))-.5; vec2 q=u*vec2(9.,9.)+w*1.6; vec4 v=vo(q,9.,1.); vec4 k=vo(u*26.+w*2.,26.,1.); float a=1.-exp(-v.x*9.), b=1.-exp(-k.x*7.); return vec2(a*.68+b*.32,v.y); }`,
  // kabuk: dusey yarikli levhalar
  kabuk: `vec2 yuk(vec2 u){ vec2 w=vec2(fb(u*vec2(1.,1.),5.),fb(u+.31,5.))-.5; vec2 q=vec2(u.x*14.+w.x*1.1,u.y*3.+w.y*.5); vec2 per=vec2(14.,3.); vec2 n=floor(q),f=fract(q); float a=9.,b=9.; vec2 id=vec2(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 g=vec2(i,j),c=mod(n+g,per),r=g+h2(c+3.)*.9-f; r.y*=.55; float d=length(r); if(d<a){b=a;a=d;id=c;}else if(d<b)b=d; } float e=b-a; float p=smoothstep(0.,.42,e); float lif=fb(vec2(u.x*3.,u.y*.5),32.); return vec2(p*(.55+.35*h1(id+9.))+.28*lif*p+.10*fb(u,24.),h1(id)); }`,
  // kabuk 2: kalin, ust uste binen levhalar (cam gibi)
  levha: `vec2 yuk(vec2 u){ vec2 w=vec2(fb(u,6.),fb(u+.43,6.))-.5; vec2 q=vec2(u.x*11.+w.x*2.4,u.y*6.+w.y*2.2); vec2 per=vec2(11.,6.), n=floor(q),f=fract(q); float a=9.,b=9.; vec2 id=vec2(0.); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){ vec2 g=vec2(i,j),c=mod(n+g,per),r=g+h2(c+5.)*.85-f; r.y*=.55; float d=length(r); if(d<a){b=a;a=d;id=c;}else if(d<b)b=d; } float e=b-a, p=pow(smoothstep(.0,.26,e),.8); float kat=floor((fb(u*1.,9.)*2.2+h1(id+2.)*.8)*5.)/5., pul=fb(vec2(u.x*2.,u.y),28.); return vec2(p*(.40+.30*h1(id+9.)+.18*fract(kat*2.3))+.22*pul*p+.20*(fb(u*vec2(1.,.5),44.)-.3),h1(id)); }`,
  // toprak/camur: topaklar, yaprak kirintisi, cakil
  toprak: `vec2 yuk(vec2 u){ float a=fb(u,6.); vec4 v=vo(u*18.+a*2.,18.,1.), k=vo(u*55.,55.,1.); float c=pow(max(0.,1.-v.w*1.25),1.5)*step(.62,v.y); float m=pow(max(0.,1.-k.w*1.2),1.4)*step(.5,k.y); return vec2(a*.75+.30*c+.16*m+.12*fb(u,48.),c>.02?v.z:.5*k.z); }`,
  // doseme yaprak ortusu: ust uste binen igne ve yapraklar
  ortu: `vec2 yuk(vec2 u){ float h=.18*fb(u,8.), id=0.; for(int s=0;s<7;s++){ float N=9.+float(s)*3.; vec2 q=u*N+float(s)*.37, n=floor(q); for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){ vec2 c=mod(n+vec2(a,b),N); vec2 r=h2(c+float(s)*17.); vec2 p=q-n-vec2(a,b)-.5-(r-.5)*.8; float t=6.283*h1(c+float(s)*31.+5.); p=mat2(cos(t),-sin(t),sin(t),cos(t))*p; float en=s<4?.17+.09*r.y:.028, L=.62; float x=p.x/L, w=en*(1.-x*x)*(1.+.25*x); float d=abs(p.y)-w; if(abs(x)<1.&&d<0.){ float y=.22+.10*float(s)+.10*r.x+.10*(1.-smoothstep(0.,.02,abs(p.y)))*step(float(s),3.5)+.12*x*x+.5*p.y*(r.y-.5); if(y>h){h=y;id=h1(c+float(s)*3.7);} } } } return vec2(h,id); }`,
};
const MAL = {
  // egreltinin tek yan yapragi: ortada damar, iki yanda yuvarlak loblar. R saydamlik, G damar, B oynama, A kabarti
  lob: `void main(){ vec2 u=vUv; float y=u.y, x=abs(u.x-.5)*2., yan=step(.5,u.x); float en=pow(max(0.,1.-y),.62)*(.55+.45*smoothstep(0.,.12,y))*.98; float n=15.; float t=y*n-x*1.5*(1.-y*.5)+yan*.5, f=fract(t), id=floor(t); float L=en*(.90+.14*h1(vec2(id,yan))); float q=x/max(L,.001); float gen=.97*sqrt(max(0.,1.-pow(q,3.2))); float lb=smoothstep(gen,gen-.16,abs(f*2.-1.)); float dis=.03*sin(t*50.); float a=step(q,1.+dis)*lb; a=max(a,smoothstep(.09,.05,x)*step(y,.985)); float orta=smoothstep(.07,.02,x); float dm=smoothstep(.10,.0,abs(f-.5))*step(q,.85); float ince=smoothstep(.25,.0,abs(fract((f-.5)*5.+q*2.)-.5))*.3; gl_FragColor=vec4(a,max(orta,max(dm*.65,ince*lb*.5)),h1(vec2(id,yan+3.)),max(orta,lb*(.35+.65*sqrt(max(0.,1.-pow(abs(f*2.-1.),2.)))))); }`,
  // igne yaprakli dal: R saydamlik, G odun, B oynama
  dal: `float seg(vec2 p,vec2 a,vec2 b,out float h){ vec2 d=b-a; h=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h); }
void main(){ vec2 u=vec2(vUv.x-.5,vUv.y); float a=0.,od=0.,v=0.; float h; float d0=seg(u,vec2(0.,0.),vec2(.02*sin(3.),.97),h); od=smoothstep(.010,.006,d0*(1.+h)); a=od;
 for(int i=0;i<26;i++){ float fi=float(i), t=(fi+.5)/26., s=mod(fi,2.)*2.-1.; vec2 k=vec2(.006*sin(fi),t*.95), y=normalize(vec2(s,.62+.35*h1(vec2(fi,2.)))); float L=.46*pow(1.-t,.62)*(.75+.4*h1(vec2(fi,5.)))+.03; vec2 b=k+y*L; b.y-=.05*L; float d=seg(u,k,b,h); float w=smoothstep(.005,.003,d); od=max(od,w); a=max(a,w); float al=h*L*62.; vec2 q=u-k; float yn=q.x*y.y-q.y*y.x; float ig=abs(fract(al-abs(yn)*38.)-.5)*2.; float bo=.026*(1.-.55*h)*(.8+.4*h1(vec2(floor(al),fi))); float n=step(abs(yn),bo)*smoothstep(.62,.40,ig)*step(.02,h)*step(d,bo); if(n>a){ a=n; } v=max(v,n*h1(vec2(fi,9.))); } gl_FragColor=vec4(a,od,v,a); }`,
  // igne yaprakli dal ucu: ana sap, iki yana egri surgunler, her birinde sik igneler; bosluklu ve duzensiz
  igne: `void main(){ vec2 u=vec2(vUv.x-.5,vUv.y); u.x+=.02*sin(u.y*7.); float a=0.,od=0.,v=0.; { float d=abs(u.x); od=smoothstep(.0075,.0045,d*(1.+u.y*.8))*step(u.y,.985); a=od; }
 for(int i=0;i<21;i++){ float fi=float(i), t=(fi+.3)/20., s=mod(fi,2.)*2.-1., r1=h1(vec2(fi,2.)), r2=h1(vec2(fi,5.)); if(r2<.05) continue; if(i==20){ t=0.; } vec2 k=vec2(0.,t*.95+.02*r1), y=normalize(vec2(s,.75+.6*r1)); float L=(.52*pow(1.-t,.50)*(.60+.5*r2)+.05); if(i==20){ k=vec2(0.,.02); y=vec2(0.,1.); L=.97; s=0.; } vec2 q=u-k; float x=dot(q,y), yn=q.x*y.y-q.y*y.x; yn+=s*x*x*.55*(r1-.2); float h=x/L; if(h<-.02||h>1.04) continue; float w=smoothstep(.0038,.0018,abs(yn)*(1.+h)); float on=step(0.,h)*step(h,1.); od=max(od,w*on); a=max(a,w*on); float sik=.0088, al=(x-abs(yn)*.85)/sik, id=floor(al), f=abs(fract(al)-.5)*2., bo=.026*(1.-.45*h*h*h)*(.72+.5*h1(vec2(id,fi+40.*step(0.,yn)))); float gen=.60*(1.-pow(abs(yn)/bo,2.2)); float n=step(abs(yn),bo)*smoothstep(gen,gen-.25,f)*step(.0,h); if(n>a){ a=n; } v=max(v,n*h1(vec2(fi,9.+id))); } gl_FragColor=vec4(a,od,v,a); }`,
  // egrelti yaprakcigi: RGB renk katkisi degil; R=saydamlik, G=damar, B=renk oynamasi, A=yukseklik
  yaprak: `void main(){ vec2 u=vUv; float y=u.y; float x=abs(u.x-.5)*2.; float k=pow(max(0.,1.-y),.55)*smoothstep(0.,.03,y+.02); float n=26.; float t=y*n - x*2.6; float f=fract(t), id=floor(t); float dis=.86+.14*sin(id*3.7); float loblar=smoothstep(.98,.80,abs(f*2.-1.)+ (x/max(k*dis,.001))*(x/max(k*dis,.001))*.55); float ic=step(x,k*dis); float a=ic*max(loblar,smoothstep(.10,.06,x)); float orta=smoothstep(.055,.02,x*(.4+y)); float dm=smoothstep(.12,.0,abs(f-.5)); gl_FragColor=vec4(a,max(orta,dm*.6),h1(vec2(id,step(.5,u.x))),max(orta,loblar*(1.-abs(f*2.-1.)*.7))); }`,
};
export function dokuYap(rend, ad, boy = 1024, guc = 1) { if (!rend) return null;
  const rt = new THREE.WebGLRenderTarget(boy, boy, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
  const govde = YUK[ad] ? YUK[ad] + `void main(){ float e=1./${boy}.; vec2 a=yuk(vUv); float x=yuk(vUv+vec2(e,0)).x-yuk(vUv-vec2(e,0)).x, y=yuk(vUv+vec2(0,e)).x-yuk(vUv-vec2(0,e)).x; gl_FragColor=vec4(x/(2.*e),y/(2.*e),a); }` : MAL[ad];
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: ORT + govde, depthTest: false, depthWrite: false });
  const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); rend.setRenderTarget(rt); rend.render(s, new THREE.Camera()); rend.setRenderTarget(null); m.dispose(); return rt.texture;
}
