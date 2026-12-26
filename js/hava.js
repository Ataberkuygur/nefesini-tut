// Tohumlar sabit. Rüzgâr ve kanat hareketi yalnız sahne saatine bağlı.
import * as THREE from 'three';

export function havada(O, m, zU, oyun) {
  const bag = { ...zU, tG: m.u.tG, uGM: m.u.uGM, tG2: m.u.tG2, uGM2: m.u.uGM2, uGR: m.u.uGunR };
  const tane = new THREE.Points(O.zer, new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, uniforms: bag,
    vertexShader: `
      #include <packing>
      attribute float a;
      uniform float uZ;
      uniform vec3 uKK,uGR;
      uniform vec2 uB;
      uniform mat4 uGM,uGM2;
      uniform sampler2D tG,tG2;
      varying vec4 vR;
      varying vec2 vKanat;
      float acik(sampler2D harita,vec3 p) {
        if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.)))) return 1.;
        return step(p.z-.0003,unpackRGBAToDepth(texture2D(harita,p.xy)));
      }
      void main(){
        float bocek=step(.985,a), s=position.z*127., t=uZ*(1.+a);
        vec3 k=vec3(17.,7.,17.);
        vec3 p=position*k+vec3(.15*uZ+.26*sin(.5*t+s),-.056*uZ+.17*sin(t+s),.23*cos(.37*t+s));
        p+=bocek*vec3(.32*sin(t*2.+s),.28*cos(t*2.7+s),sin(t+s));
        p=mod(p-uKK+k*.5,k)-k*.5+uKK;
        vec4 v=viewMatrix*vec4(p,1.);
        float z=max(.01,-v.z);
        float lum=acik(tG,(uGM*vec4(p,1.)).xyz)*acik(tG2,(uGM2*vec4(p,1.)).xyz);
        float r=mix(.0018,.006,a*a)*mix(1.,3.,bocek);
        float px=r*uB.y/z;
        float op=smoothstep(.4,1.3,z)*(1.-smoothstep(5.,8.,z))*min(1.,px*px*.30);
        op*=1.-smoothstep(2.7,3.48,abs(p.y-uKK.y));
        gl_PointSize=clamp(px,1.65,23.);
        gl_Position=projectionMatrix*v;
        vR=vec4(vec3(.23,.29,.34)+uGR*.45*lum*(.7+.3*sin(t*3.+s)),op);
        vKanat=vec2(bocek,.5+.5*sin(87.*uZ+s));
      }`,
    fragmentShader: `
      uniform sampler2D tD;
      uniform vec2 uB;
      varying vec4 vR;
      varying vec2 vKanat;
      void main(){
        if(gl_FragCoord.z>texture2D(tD,gl_FragCoord.xy/uB).x) discard;
        vec2 p=gl_PointCoord*2.-1.;
        vec4 c=vec4(vR.rgb,vR.a*(1.-smoothstep(.08,.95,length(p))));
        if(vKanat.x>.5){
          float b=1.-smoothstep(.63,1.,length(p*vec2(3.,1.45)));
          p.x=abs(p.x); p.y+=p.x*vKanat.y;
          float kanat=1.-smoothstep(.6,1.,length((p-vec2(.46,0.))*vec2(2.,5.)));
          c=vec4(mix(vR.rgb*.54,vec3(.024,.016,.009),b),max(b,.6*kanat)*vR.a);
        }
        gl_FragColor=c;
      }`
  }));
  tane.frustumCulled = false;
  m.on.add(tane);
  if (oyun) return;

  // Kıvrımlı, damarlı ince yapraklar. Kamera yakınında doğup kaybolmasınlar.
  const geo = new THREE.PlaneGeometry(1,1,2,7), p = geo.attributes.position;
  for (let i=0; i<p.count; i++) {
    const t = p.getY(i), x = p.getX(i);
    p.setXYZ(i, x*.054*Math.cos(t*3.1), t*.136, .024*x*x+.036*t*t);
  }
  const yaprak = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: bag, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `
      #include <packing>
      uniform mat4 uGM;
      uniform sampler2D tG;
      uniform vec3 uKK,uGR;
      uniform float uZ;
      varying vec2 v;
      varying vec4 c;
      mat2 don(float t){ return mat2(cos(t),sin(t),-sin(t),cos(t)); }
      void main(){
        float id=float(gl_InstanceID), a=fract(id*.61803), t=uZ*(.64+a*.38);
        vec3 k=vec3(21.,8.,21.);
        vec3 p=k*fract(vec3(.591,.765,.442)*id)+vec3(.29*t+sin(t+id),-.65*t+.17*sin(3.*t+id),.47*cos(2.*t+id));
        p=mod(p-uKK+k*.5,k)-k*.5+uKK;
        vec3 q=position*(.50+.47*a);
        q.yz=don(1.43+.68*sin(t*3.+id))*q.yz;
        q.xz=don(t+id)*q.xz;
        q.xy=don(.82*sin(t*4.+id))*q.xy;
        gl_Position=projectionMatrix*viewMatrix*vec4(p+q,1.);
        vec3 g=(uGM*vec4(p,1.)).xyz;
        float ac=step(g.z,unpackRGBAToDepth(texture2D(tG,g.xy)));
        float op=1.-smoothstep(6.,10.,length(p-uKK));
        v=uv;
        c=vec4(mix(vec3(.11,.042,.014),vec3(.36,.16,.025),a)*(.38+.14*ac*uGR),op*smoothstep(.0,.33,p.y)*smoothstep(.75,2.,length(p-uKK)));
      }`,
    fragmentShader: `
      uniform sampler2D tD;
      uniform vec2 uB;
      varying vec2 v;
      varying vec4 c;
      void main(){
        if(gl_FragCoord.z>texture2D(tD,gl_FragCoord.xy/uB).x) discard;
        gl_FragColor=vec4(c.rgb*(.8+.28*v.x+.35*(1.-smoothstep(.01,.06,abs(v.x-.5)))),c.a);
      }`
  }), 38);
  yaprak.frustumCulled=false;
  m.on.add(yaprak);
}
