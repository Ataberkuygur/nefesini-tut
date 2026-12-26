// Isaret fisegi sandigi. kutuB: [geometri, malzeme] listesi (malzeme basina tek ag), lamba: yanip sonen malzeme
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export function kutuKur(O, env, propM) {
  // Döküm kenarlarda boya incelir, girintilerde ıslak toprak kalır.
  const asin = (renk, r, metal = 0) => O.mal({
    par: { envMap: env, envMapIntensity: 2.1, metalness: metal },
    f: `float n=f3(vL*19.+4.), tane=n3(vL*255.);
      float cizik=smoothstep(.745,.84,n3(vec3(vL.x*9.,(vL.y+.23*vL.x)*410.,vL.z*172.)))*smoothstep(.48,.65,n);
      float kenar=1.-max(max(abs(gN.x),abs(gN.z)),abs(gN.y));
      float pul=smoothstep(.687,.812,tane*.37+n*.63+kenar*.85);
      c=${renk}*(.6+.6*n+.19*tane);
      c=mix(c,vec3(.41,.35,.255),max(pul,cizik)*.68);
      float kir=smoothstep(.665,.808,f3(vL*25.)+.34*max(0.,1.-vL.y*5.)+.14*(tane-.5));
      c=mix(c,vec3(.070,.041,.019)*(.44+tane),kir);
      gRo=mix(${r.toFixed(3)},.15,smoothstep(.54,.72,n+.14*tane));
      gRo=mix(gRo,.74,kir);
      gN=normalize(gN+(vec3(tane,n3(vL*134.+9.),n3(vL*165.+4.))-.5)*(.075+kir*.32));
      gAO=.58+.42*smoothstep(.02,.20,vL.y);`
  });
  const boya = asin('vec3(.35,.069,.022)', .46), lastik = asin('vec3(.032,.036,.032)', .63),
    celik = asin('vec3(.49,.48,.414)', .32, .57), tup = asin('vec3(.50,.032,.016)', .36),
    krem = asin('vec3(.76,.64,.41)', .43),
    lamba = propM(new THREE.Color(.6, .022, .01), .22, { emissive: new THREE.Color(1, .045, .008), emissiveIntensity: 1 });
  const yuv = (x, y, z, r = .02) => { const b = new THREE.Shape(), w = x / 2 - r, h = y / 2 - r; b.moveTo(-w, -h - r); b.lineTo(w, -h - r); b.quadraticCurveTo(w + r, -h - r, w + r, -h); b.lineTo(w + r, h); b.quadraticCurveTo(w + r, h + r, w, h + r); b.lineTo(-w, h + r); b.quadraticCurveTo(-w - r, h + r, -w - r, h); b.lineTo(-w - r, -h); b.quadraticCurveTo(-w - r, -h - r, -w, -h - r); const g = new THREE.ExtrudeGeometry(b, { depth: z - 2 * r, bevelSize: r * .6, bevelThickness: r, bevelSegments: 2, curveSegments: 3 }); g.translate(0, 0, -(z - 2 * r) / 2); return g; };
  const sil = (r, h, n = 16) => new THREE.CylinderGeometry(r, r, h, n);
  const kutuG = [], e = (...a) => kutuG.push(a), dik = Math.PI / 2;
  const lev = (w, h, d, m, x, y, z, r = .004, rx = 0) => e(yuv(w, h, d, r), m, x, y, z, rx);

  // İç hazne, kalın dudak, köşe takozları
  lev(.64, .232, .406, boya, 0, .119, 0, .022);
  lev(.65, .034, .416, lastik, 0, .224, 0, .009);
  lev(.666, .029, .431, boya, 0, .249, 0, .009);
  lev(.617, .031, .386, lastik, 0, .254, 0, .009);

  // Kilitli menteşe etrafında kısmen açılmış kapak
  const ac = .335, kap = (g, m, x, y, z, rz = 0) =>
    e(g, m, x, .266 + y * Math.cos(ac) - z * Math.sin(ac), -.204 + y * Math.sin(ac) + z * Math.cos(ac), ac, 0, rz);
  kap(yuv(.667, .425, .069, .019), boya, 0, .212, -.029);
  kap(yuv(.622, .386, .014, .006), lastik, 0, .211, .007);
  kap(yuv(.582, .346, .016, .006), boya, 0, .211, .012);
  for (const q of [-1, 1]) {
    const x = q * .201;
    e(sil(.022, .164), celik, x, .257, -.213, 0, 0, dik);
    for (const h of [-1, 1]) {
      e(sil(.026, .041), lastik, x + .048 * h, .257, -.213, 0, 0, dik);
      lev(.078, .203, .079, lastik, q * .298, .125, h * .179, .013);
      lev(.057, .128, .012, celik, q * .298, .135, h * .22);
      kap(yuv(.075, .06, .082, .009), lastik, q * .3, .211 + h * .182, -.026);
      for (const y of [.09,.18]) e(sil(.006, .007, 8), lastik, q * .298, y, h * .227, dik);
    }
    for (const a of [.106,.254]) {
      kap(yuv(.019,.31,.012,.005), boya, q*a,.21,.024);
      lev(.025, .153, .021, boya, q*a, .124, .207);
    }
    // Mandal dili, pim ve perçinler
    lev(.088,.094,.026,celik,x,.164,.219);
    lev(.059,.10,.024,lastik,x,.139,.243,.006,-.21);
    e(sil(.011,.096),celik,x,.197,.245,0,0,dik);
    kap(yuv(.081,.05,.027,.005),celik,x,.398,.017);
    kap(yuv(.048,.023,.012,.004),lastik,x,.405,.032);
    e(new THREE.TorusGeometry(.067,.011,7,20,Math.PI),lastik,q*.333,.128,0,0,dik);
    lev(.022,.042,.181,celik,q*.327,.128,0);
  }
  // Kabartma işaret fişeği ve ışınlar
  kap(yuv(.036,.108,.016,.006),krem,0,.159,.025,-.35);
  for (let i=-2;i<=2;i++) {
    const f=i*.76;
    kap(yuv(.012,.04,.012,.004),krem,.016+.056*Math.sin(f),.236+.056*Math.cos(f),.023,-f);
  }
  // Köpük yatağa gömülü fişekler ve birinin kırmızı koruma kafesi
  for (let j=0;j<3;j++) {
    const z=.132-j*.104, y=.29;
    e(sil(.043,.492,24),tup,-.019,y,z,0,0,dik);
    for (const x of [-.243,.184]) {
      e(sil(.046,.044),lastik,x,y,z,0,0,dik);
      e(sil(.046,.009),celik,x+.026,y,z,0,0,dik);
      e(sil(.044,.018),krem,x+.044,y,z,0,0,dik);
    }
    for (const x of [-.121,-.095]) e(sil(.0435,.007),krem,x,y,z,0,0,dik);
    e(sil(.043,.047),celik,.251,y,z,0,0,dik);
  }
  e(sil(.052,.087),lastik,.249,.318,.114);
  e(sil(.054,.016),celik,.249,.363,.114);
  e(sil(.042,.045),lamba,.249,.389,.114);
  e(new THREE.SphereGeometry(.042,20,10),lamba,.249,.408,.114);
  for (const a of [0,dik]) e(new THREE.TorusGeometry(.049,.0035,6,20,Math.PI),celik,.249,.41,.114,0,a);
  e(new THREE.TorusGeometry(.049,.004,6,24),celik,.249,.41,.114,dik);
  for (const q of [-1,1]) for (const h of [-1,1]) e(sil(.0035,.047,6),celik,.249+q*.034,.388,.114+h*.034);
  // ayni malzemeli parcalar tek agda: kutu basina alti cizim
  const kutuB = [...new Set(kutuG.map(q => q[1]))].map(mal => { const L = kutuG.filter(q => q[1] === mal).map(([geo, , x, y, z, rx = 0, ry = 0, rz = 0]) => { const g = geo.index ? geo.toNonIndexed() : geo.clone(); return g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1))); }), G2 = new THREE.BufferGeometry(); for (const ad of ['position', 'normal', 'uv']) { const d = new Float32Array(L.reduce((a, g) => a + g.attributes[ad].array.length, 0)); let o = 0; for (const g of L) { d.set(g.attributes[ad].array, o); o += g.attributes[ad].array.length; } G2.setAttribute(ad, new THREE.BufferAttribute(d, ad === 'uv' ? 2 : 3)); } return [G2, mal]; });
  return { kutuB, lamba };
}
