// TAA ile aynı hız. Hareket eden yüzeyde kemikler, çevrede kamera.
export const hiz = `
uniform sampler2D tM,tHiz;
uniform mat4 uOnce;
uniform vec2 uKay;
uniform float uIlk;
vec2 hareket(vec2 u,vec4 eski){
  vec2 v=eski.xy/max(.001,eski.w)*.5+.5-u-uKay;
  if(abs(texture2D(tM,u).a-.5)<.2){
    vec4 h=textureLod(tHiz,u,0.);
    if(h.a>.5) v=h.xy;
  }
  return v;
}`;

export const pozlama = hiz+`
uniform float uHarBul;
void main(){
  float z=dz(vUv);
  vec3 p=gor(vUv,min(z,.99999));
  vec4 once=uOnce*uEV*vec4(p,1.);
  vec2 v=hareket(vUv,once)*uHarBul;
  vec2 ham=v;
  float l=length(v/uP);
  v*=min(1.,.008/(uP.y*max(.01,l)));
  vec3 c=texture2D(tR,vUv).rgb;
  float w=1.;
  if(l>1. && once.w>.001){
    // Saf dönüşte yakın ve uzak kenar aynı hızla kayar. Derinlik eşiğini gevşet.
    vec4 yon=uOnce*vec4(mat3(uEV)*p,0.);
    vec2 dv=yon.xy/max(.001,yon.w)*.5+.5-vUv-uKay;
    float donus=smoothstep(.006,.034,length(dv));
    donus*=1.-smoothstep(.18,.65,length(dv*uHarBul-ham)/max(.001,length(dv)*uHarBul));
    for(int i=1;i<=6;i++) for(int j=-1;j<=1;j+=2){
      vec2 u=vUv+float(j*i)*v/12.;
      float q=gor(u,min(dz(u),.99999)).z;
      float k=(1.-.085*float(i))*(1.-(1.-.78*donus)*smoothstep(.02,.20,abs(q-p.z)/-p.z));
      c+=textureLod(tR,u,0.).rgb*k; w+=k;
    }
  }
  gl_FragColor=vec4(c/w,1.);
}`;

// Birbirine karıştırmadan önce ön ve arka düzlemi ayrı topla.
export const mercek = `
uniform vec2 uOdak;
float cc(float z){ return clamp(uOdak.y*(z-uOdak.x)/z,-1.,1.); }
void main(){
  float z=-gor(vUv,min(dz(vUv),.99999)).z, c=cc(z);
  vec3 orta=texture2D(tR,vUv).rgb;
  vec4 onAlan=vec4(0.), arka=vec4(orta,1.);
#ifdef OYUN
  const int N=36;
#else
  const int N=112;
#endif
  float R=.016/uP.y;
  for(int i=0;i<N;i++){
    float t=float(i)*2.399963, q=sqrt((float(i)+.5)/float(N));
    float iris=.955/cos(mod(t+.392699,.785398)-.392699);
    vec2 u=vUv+vec2(cos(t),sin(t))*uP*q*R*iris;
    float zz=-gor(u,min(dz(u),.99999)).z, k=cc(zz);
    float a=smoothstep(q-.075,q+.045,abs(k));
    vec4 col=vec4(min(texture2D(tR,u).rgb,vec3(16.)),1.);
    if(k<-.03) onAlan+=col*a/max(.035,k*k);
    else arka+=col*a*smoothstep(q-.075,q+.045,max(c,0.));
  }
  float kap=clamp(onAlan.w/float(N),0.,1.);
  vec3 b=mix(orta,arka.rgb/arka.w,smoothstep(.06,.22,c));
  vec3 f=onAlan.rgb/max(.001,onAlan.w);
  gl_FragColor=vec4(mix(b,f,kap),max(abs(c),kap));
}`;
