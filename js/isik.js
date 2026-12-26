// Güneşin açısal büyüklüğünden gölge yarıçapı. Derinlikler orman ve avcı için ayrı.
export const golge = `
#if NUM_DIR_LIGHT_SHADOWS == 2
float penumbra(sampler2D tex, vec3 p, vec2 piksel, float aralik, vec2 yon) {
  if(any(lessThan(p,vec3(0.))) || any(greaterThan(p,vec3(1.)))) return 1.;
  mat2 don=mat2(-.73737,.67549,-.67549,-.73737);
  float fark=0., say=0.;
  vec2 q=yon;
  for(int i=0;i<8;i++){
    float z=unpackRGBAToDepth(textureLod(tex,p.xy+q*piksel*(1.+float(i)*1.7),0.));
    fark+=max(0.,p.z-z); say+=step(z,p.z); q=don*q;
  }
  float r=clamp(.8+fark*aralik*1.35/max(1.,say),.8,16.);
  float s=0.;
  for(int i=0;i<16;i++){
    vec2 uv=p.xy+q*piksel*(r*sqrt((float(i)+.5)/16.));
    s+=step(p.z,unpackRGBAToDepth(textureLod(tex,uv,0.))); q=don*q;
  }
  return s/16.;
}
#endif
`;

export const atmosfer = `
#include <packing>
precision highp sampler3D;
uniform sampler3D t3;
uniform mat4 uGM,uGM2;
uniform sampler2D tG2;
uniform float uIki,uSisY,uFaz;
uniform vec3 uGun,uGunR,uSisR,uSisU,uIsikR;
uniform vec4 uSis,uIsik,uFisek;
float gol(vec3 p,vec3 q){
  if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.)))) return .16;
  float k=step(p.z-.00018,unpackRGBAToDepth(textureLod(tG,p.xy,0.)));
  if(uIki>.5 && k>0. && all(greaterThan(q,vec3(0.))) && all(lessThan(q,vec3(1.))))
    k*=step(q.z-.00035,unpackRGBAToDepth(textureLod(tG2,q.xy,0.)));
  return k;
}
float yog(vec3 w,float mesafe){
  float h=max(0.,w.y-uSisY);
  vec3 p=w+uZaman*vec3(-.19,.005,.075);
  float n=textureLod(t3,p*vec3(.036,.09,.036),0.).r;
  float m=textureLod(t3,p*vec3(.105,.41,.105)+vec3(0.,uZaman*.018,0.),0.).r;
  float k=smoothstep(.33,.69,n*.58+m*.42);
  float taban=exp(-h*1.65)*(.11+.89*k);
  float kat=exp(-h/uSis.y)*(.34+.83*k);
  // Geçitten sonra gölün üstünde sis açılır. Uzak gövdelerin silueti kalır.
  float aciklik=clamp(1.-(w.z-uIsik.z+6.)*.0625,.17,1.);
  return (uSis.x*(kat+3.1*taban)+uSis.z)*mix(.16,1.18,smoothstep(1.,16.,mesafe))*aciklik;
}
void main(){
  vec2 u=gl_FragCoord.xy*2.*uP+kose();
  vec3 v=gor(u,min(dz(u),.99999));
  vec3 r=normalize(mat3(uEV)*v);
  float L=min(length(v),uSis.w);
#ifdef HAFIF
  const int N=12;
#elif defined(OYUN)
  const int N=28;
#else
  const int N=176;
#endif
  float j=fract(ign(gl_FragCoord.xy)+uKare*.618034);
  vec3 I=vec3(0.);
  float T=1., mu=dot(r,uGun), g=uFaz;
  float faz=(1.-g*g)/pow(max(.04,1.+g*g-2.*g*mu),1.5)*.0796;
  vec3 gunes=uGunR*(.069+min(1.06,2.02*faz));
  #ifdef OYUN
  gunes*=.69;
  #endif
  vec3 p0=(uGM*vec4(uK,1.)).xyz, q0=(uGM2*vec4(uK,1.)).xyz;
  vec3 dp=mat3(uGM)*r, dq=mat3(uGM2)*r;
  float bas=0.;
  for(int i=0;i<N;i++){
    float a=(float(i)+1.)/float(N), son=L*a*(.48+.52*a);
    float ds=son-bas, t=bas+fract(j+float(i)*.381966)*ds; bas=son;
    vec3 w=uK+r*t;
    float s=yog(w,t), yk=smoothstep(.4,15.,w.y);
    vec3 p=p0+dp*t;
    #ifndef OYUN
    p.xy+=(vec2(fract(j*31.7+t*.91),fract(j*13.3+t*.53))-.5)*.00043;
    #endif
    float acik=gol(p,q0+dq*t);
    vec3 hava=mix(uSisR,uSisU,yk+.32*(1.-yk)*smoothstep(14.,42.,t));
    vec3 e=hava+gunes*acik*(1.-.65*yk)*(1.-.39*smoothstep(19.,53.,t));
    vec3 iy=(w-uIsik.xyz)/uIsik.w;
    e+=uIsikR*exp(-dot(iy,iy));
    vec3 sicak=(w-uIsik.xyz+vec3(-3.,-1.,10.))*vec3(.16,.23,.18);
    e+=uIsikR*exp(-dot(sicak,sicak))*.75;
    float tau=s*ds;
    float q=exp(-tau);
    I+=T*(1.-q)*e;
    T*=q;
    
  }
  // Kısa görüş yolunda bile görünen, yüzeyde kesilen fişek halesi
  if(uFisek.w>0.){
    vec3 k=uFisek.xyz-uK;
    float d=dot(r,k), h=length(k-r*d);
    I+=vec3(1.,.096,.015)*uFisek.w*.11*exp(-h*4.5)*smoothstep(-.55,.3,L-d)*smoothstep(0.,.55,d);
  }
  gl_FragColor=vec4(I,T);
}`;

export const birlestir = `
#ifndef OYUN
uniform mat4 uYanM;
uniform sampler2D tYan;
uniform float uSu;
precision highp sampler3D;
uniform sampler3D t3;
vec3 camur(vec3 renk,vec3 w, vec3 n){
  float h=w.y-uSu;
  vec3 bak=uK-w;
  if(h<.003 || h>.23 || n.y<.65 || dot(bak,bak)>380.) return renk;
  float d=length(bak);
  vec3 nokta=vec3(w.xz,.14);
  float film=texture(t3,nokta*.39).r, irilik=texture(t3,nokta*2.8).r;
  float islak=(1.-smoothstep(.04,.23,h))*smoothstep(.37,.66,film*.7+irilik*.30);
  islak*=smoothstep(.65,.91,n.y)*(1.-smoothstep(12.,19.,d));
  vec4 a=uYanM*vec4(w.x,uSu,w.z,1.);
  vec2 uv=a.xy/a.w+.045*n.xz+.026*vec2(film-.5,irilik-.5);
  vec2 r=vec2(.004,.014)*(.55+irilik);
  vec3 y=texture2D(tYan,uv).rgb*.4;
  y+=.15*(texture2D(tYan,uv+r).rgb+texture2D(tYan,uv-r).rgb
     +texture2D(tYan,uv+vec2(-r.x,r.y)).rgb+texture2D(tYan,uv+vec2(r.x,-r.y)).rgb);
  float fr=.024+.976*pow(1.-clamp(dot(bak/d,n),0.,1.),5.);
  return mix(renk,min(y,vec3(1.75)),islak*fr*.7);
}
#endif

void main(){
  vec3 c=texture2D(tR,vUv).rgb;
  float d=dz(vUv), z=-gor(vUv,min(d,.99999)).z;
  vec2 e=uP*2., merkez=vUv-kose();
  vec2 taban=(floor(merkez/e-.5)+.5)*e;
  float tw=0.;
  vec4 s=vec4(0.);
  vec3 o=vec3(0.);
  for(int i=0;i<=1;i++) for(int j=0;j<=1;j++){
    vec2 u=taban+vec2(i,j)*e;
    vec2 b=1.-abs((u-merkez)/e);
    vec2 h=u+kose();
    float zz=-gor(h,min(dz(h),.99999)).z;
    float w=b.x*b.y*exp(-abs(zz-z)/(.035*z+.018));
    o+=w*texture2D(tA,u).rgb;
    s+=w*texture2D(tS,u); tw+=w;
  }
  #ifndef OYUN
  vec3 w=(uEV*vec4(gor(vUv,min(d,.99999)),1.)).xyz;
  vec3 n=normalize(cross(dFdx(w),dFdy(w)));
  c=camur(c,w,n);
  #endif
  float l=dot(c,vec3(.3,.6,.1));
  o=(o+.025)/(tw+.025);
  s/=max(tw,.000001);
  // İnce dallar yarım çözünürlükte kaybolursa arkadaki sisi dalın üstüne taşıma.
  if(tw<.015){
    vec4 y=texture2D(tS,vUv);
    float tr=exp(-min(z,64.)*.022*smoothstep(0.,14.,z));
    vec4 k=vec4(y.rgb*min(1.5,(1.-tr)/max(.02,1.-y.a)),tr);
    s=mix(k,s,smoothstep(0.,.015,tw));
  }
  if(d<1.) c*=mix(o,vec3(1.),smoothstep(.35,2.,l)*.62);
  gl_FragColor=vec4(min(c*s.a+s.rgb,vec3(48.)),1.);
}`;
// Yakında ince temas, genişte gökyüzünü kapatan yüzeyler.
export const kapanma = `
uniform float uAO;
uniform vec3 uGun;
vec3 konum(vec2 u){
  u=(floor(u/uP)+.5)*uP;
  return gor(u,min(.99999,dz(u)));
}
void main(){
  vec2 uvMerkez=gl_FragCoord.xy*2.*uP+kose();
  float d=dz(uvMerkez);
  if(d>=1.){ gl_FragColor=vec4(1.); return; }
  vec3 p=gor(uvMerkez,d);
  vec2 x=vec2(uP.x,0.), y=vec2(0.,uP.y);
  vec3 a=konum(uvMerkez+x)-p,b=p-konum(uvMerkez-x),c=konum(uvMerkez+y)-p,f=p-konum(uvMerkez-y);
  vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(f.z)?c:f));
  vec3 L=uGun*mat3(uEV);
  vec2 odak=.5/vec2(uTP[0][0],uTP[1][1]);
  float j=fract(ign(gl_FragCoord.xy)+uKare*.618034);
  vec2 yon=vec2(cos(j*6.283),sin(j*6.283));
#ifdef OYUN
  const int YON=5, ADIM=3, TEMAS=4;
#else
  const int YON=9, ADIM=5, TEMAS=12;
#endif
  mat2 don=mat2(-.73737,.67549,-.67549,-.73737);
  float genis=0.,ince=0.;
  float boy=max(.002,-p.z*uP.y/odak.y);
  for(int i=0;i<YON;i++){
    vec2 h=vec2(0.);
    float rast=fract(j*13.7+float(i)*.618);
    for(int k=0;k<ADIM;k++){
      float t=(float(k)+rast)/float(ADIM);
      float r=min(1.14,-.33*p.z)*t*t+.98*boy;
      vec2 u=uvMerkez+yon*odak*(r/-p.z);
      vec3 delta=konum(u)-p;
      float l=length(delta)+.0001;
      float egim=max(0.,dot(n,delta)/l-.095);
      h=max(h,egim*(1.-smoothstep(vec2(.05,.24),vec2(.235,1.24),vec2(l))));
    }
    ince+=h.x; genis+=h.y; yon=don*yon;
  }
  float go=0.;
  if(dot(n,L)>-.05 && p.z> -23.){
    for(int i=0;i<TEMAS;i++){
      float t=(float(i)+j)/float(TEMAS);
      vec3 q=p+n*(.002+.85*boy)+L*(t*t*.56+boy);
      vec2 u=q.xy*odak/-q.z+.5;
      float dzm=konum(u).z-q.z;
      float vur=smoothstep(.001,.006+boy,dzm)*(1.-smoothstep(.03,.15,dzm));
      go=max(go,vur*(1.-t*.68));
    }
  }
  float k=uAO*(1.08*ince+1.02*genis)/float(YON);
  vec3 renk=exp(-k*vec3(.93,1.,1.14));
  renk*=1.-.47*go*vec3(1.,.90,.77);
  gl_FragColor=vec4(renk,1.);
}`;
