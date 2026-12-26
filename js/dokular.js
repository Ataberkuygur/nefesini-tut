// Butun dokular acilista ekran kartinda uretilir (dosya yok). Kirpilmadan doser. RG = yukseklik egimi, B = yukseklik, A = kimlik/oge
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
  pul: `vec2 yuk(vec2 u){ float N=22.; vec2 q=u*N+.35*vec2(fb(u,5.)-.5,fb(u+.37,5.)-.5)*2.; vec4 v=vo(q,N,.95); float d=smoothstep(0.,.20,v.x); d*=.62+.38*v.y; d+=.10*sqrt(max(0.,1.-v.w*v.w)); vec4 k=vo(u*N*4.,N*4.,.9); d+=.10*smoothstep(0.,.3,k.x)*smoothstep(.02,.2,v.x); return vec2(d,v.z); }`,
  // derin kirisik agi
  kiris: `vec2 yuk(vec2 u){ vec2 w=vec2(fb(u,4.),fb(u+.5,4.))-.5; vec2 q=u*vec2(9.,9.)+w*1.6; vec4 v=vo(q,9.,1.); vec4 k=vo(u*26.+w*2.,26.,1.); float a=1.-exp(-v.x*9.), b=1.-exp(-k.x*7.); return vec2(a*.68+b*.32,v.y); }`,
  // Lifler boyunca kayan yarıklar ve içte kalan ince, kesik çatlaklar
  kabuk: `vec2 yuk(vec2 u){
    vec2 q=u+vec2(.096,.04)*(vec2(fb(u,4.),fb(u+.32,7.))-.5);
    float a=fb(q*vec2(5.,1.),4.), b=fb(q*vec2(9.,1.)+.1,9.);
    float k=fb(q*vec2(3.,1.)+b*.004,38.);
    float s=a*.61+b*.39, d=smoothstep(.22,.57,s);
    float yarik=smoothstep(.35,.14,b)*smoothstep(.33,.59,d);
    return vec2(.04+.58*d+.25*b+.16*k-.19*yarik, .62*a+.38*k);
  }`,
  // Çamın pulları kat kat kalkar. Her katın üst kenarı ve rengi farklı.
  levha: `vec2 katman(vec2 p,float N){
    vec2 n=floor(p),f=fract(p);
    float a=9.,b=9.,id=0.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 of=vec2(i,j),c=mod(n+of,N);
      vec2 d=of+.07+.86*h2(c)-f;
      float r=dot(d,d);
      if(r<a){b=a;a=r;id=h1(c+5.);}else b=min(b,r);
    }
    return vec2(sqrt(b)-sqrt(a),id);
  }
  vec2 yuk(vec2 u){
    vec2 w=vec2(fb(u,7.),fb(u+.43,8.))-.5;
    vec2 q=u*vec2(1.,.5)+w*vec2(.118,.125);
    vec2 a=katman(q*16.,16.), b=katman(q*32.+w*.7,32.);
    float lif=fb(q*vec2(4.,2.),28.), p=smoothstep(.0,.21,a.x+.035*(lif-.5));
    float kabuk=.46+.23*a.y+.125*b.y+.15*lif+.07*fb(u,19.);
    float kirik=smoothstep(.14,.0,b.x)*smoothstep(.32,.6,w.y+.5);
    return vec2(.09+(.56+.44*p)*kabuk-.30*(1.-p)-.145*kirik+.08*lif,.62*a.y+.38*b.y);
  }`,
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
  igne: `void main(){ vec2 hucre=floor(vUv*2.), u=fract(vUv*2.)-vec2(.5,0.);
 float tip=hucre.x+2.*hucre.y;
 u.x+=.012*sin(u.y*(7.+tip*2.))+.026*sin(u.y*4.)*(tip-1.5); float a=0.,od=0.,v=0.; { float d=abs(u.x); od=smoothstep(.0075,.0045,d*(1.+u.y*.8))*step(u.y,.985); a=od; }
 for(int i=0;i<21;i++){ float fi=float(i), t=(fi+.3)/20., s=mod(fi,2.)*2.-1., r1=h1(vec2(fi,2.+tip*5.)), r2=h1(vec2(fi,5.+tip*7.)); if(i!=20&&r2<.085) continue; if(i==20){ t=0.; } vec2 k=vec2(0.,t*.95+.02*r1), y=normalize(vec2(s,.51+.78*r1+tip*.18)); float L=(.52*pow(1.-t,.50)*(.51+.65*r2)+.035); if(i==20){ k=vec2(0.,.02); y=vec2(0.,1.); L=.97; s=0.; } vec2 q=u-k; float x=dot(q,y), yn=q.x*y.y-q.y*y.x; yn+=s*x*x*1.16*(r1-.4); float h=x/L; if(h<-.02||h>1.04) continue; float w=smoothstep(.0038,.0018,abs(yn)*(1.+h)); float on=step(0.,h)*step(h,1.); od=max(od,w*on); a=max(a,w*on); float sik=.012+.0007*tip, al=(x-abs(yn)*.85)/sik, id=floor(al), f=abs(fract(al)-.5)*2., bo=(.024+.005*tip)*(1.-.45*h*h*h)*(.72+.5*h1(vec2(id,fi+40.*step(0.,yn)))); float gen=.68*(1.-pow(abs(yn)/bo,2.2)); float n=step(abs(yn),bo)*smoothstep(gen,gen-.25,f)*step(.0,h); if(n>a){ a=n; } v=max(v,n*h1(vec2(fi,9.+id))); } gl_FragColor=vec4(a,od,v,a); }`,
  // egrelti yaprakcigi: RGB renk katkisi degil; R=saydamlik, G=damar, B=renk oynamasi, A=yukseklik
  yaprak: `void main(){ vec2 u=vUv; float y=u.y; float x=abs(u.x-.5)*2.; float k=pow(max(0.,1.-y),.55)*smoothstep(0.,.03,y+.02); float n=26.; float t=y*n - x*2.6; float f=fract(t), id=floor(t); float dis=.86+.14*sin(id*3.7); float loblar=smoothstep(.98,.80,abs(f*2.-1.)+ (x/max(k*dis,.001))*(x/max(k*dis,.001))*.55); float ic=step(x,k*dis); float a=ic*max(loblar,smoothstep(.10,.06,x)); float orta=smoothstep(.055,.02,x*(.4+y)); float dm=smoothstep(.12,.0,abs(f-.5)); gl_FragColor=vec4(a,max(orta,dm*.6),h1(vec2(id,step(.5,u.x))),max(orta,loblar*(1.-abs(f*2.-1.)*.7))); }`,
};
export function dokuYap(rend, ad, boy = 1024, guc = 1) { if (!rend) return null;
  const rt = new THREE.WebGLRenderTarget(boy, boy, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: 8 });
  const govde = YUK[ad] ? YUK[ad] + `void main(){ float e=1./${boy}.; vec2 a=yuk(vUv); float x=yuk(vUv+vec2(e,0)).x-yuk(vUv-vec2(e,0)).x, y=yuk(vUv+vec2(0,e)).x-yuk(vUv-vec2(0,e)).x; gl_FragColor=vec4(x/(2.*e),y/(2.*e),a); }` : MAL[ad];
  const m = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: ORT + govde, depthTest: false, depthWrite: false });
  const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); rend.setRenderTarget(rt); rend.render(s, new THREE.Camera()); rend.setRenderTarget(null); m.dispose(); return rt.texture;
}
