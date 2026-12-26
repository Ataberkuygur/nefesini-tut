// Ölü odun, raf mantarı, açılan eğrelti ve orman tabanı.
// Bütün küçük parçalar aynı hücreleme ve uzaklık denetiminden geçer.
import * as THREE from 'three';
const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z);
const daire = Math.PI*2;

// Eğri boyunca kesitleri döndür. Dikey kısımlarda da burulmaz.
function sap(A, yol, en, kod, n=6) {
  let u=V(0,0,1);
  for(let i=0;i<yol.length;i++){
    const t=i/(yol.length-1), c=yol[i], d=yol[Math.min(yol.length-1,i+1)].clone().sub(yol[Math.max(0,i-1)]).normalize();
    u.addScaledVector(d,-u.dot(d)).normalize();
    const v=V().crossVectors(d,u);
    for(let j=0;j<=n;j++){
      const a=j/n*daire, N=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));
      const k=A.nokta(c.clone().addScaledVector(N,en(t)),N,kod,t);
      if(i&&j) A.dort(k-n-2,k-n-1,k-1,k);
    }
  }
}

// Sarılmış genç sürgünler. Spiral teğeti sapın sonuna oturur.
function filiz(Ag) {
  const A=new Ag();
  for(let i=0;i<3;i++){
    const s=i===1?-1:1, l=[.64,.47,.32][i], r=l*.125, p=[];
    for(let j=0;j<9;j++){
      const t=j/9;
      p.push(V(s*(.035+i*.025)*Math.sin(t*1.57),t*l,.085*i*t));
    }
    for(let j=0;j<42;j++){
      const t=j/41, a=t*daire*1.52;
      p.push(V(s*(.035+i*.025+r*(1-Math.cos(a)*(1-.86*t))),l+r*Math.sin(a)*(1-.86*t),.085*i));
    }
    sap(A,p,t=>.008*(1-.5*t),0);
    for(let j=10;j<p.length-2;j+=2){
      const q=p[j], a=(j-9)/41*daire*1.52, m=.013*(1-j/65);
      sap(A,[q,q.clone().add(V(-s*Math.cos(a)*m,m*Math.sin(a),m*.55))],t=>.007*(1-t*.98),.6,4);
    }
  }
  return A.geo();
}

function raf(Ag,rs) {
  const A=new Ag();
  for(let k=0;k<5;k++){
    const r=[.115,.18,.092,.144,.066][k], x=(rs()-.5)*.23;
    for(let i=0;i<8;i++){
      const t=[.001,.42,.7,.92,1,.97,.64,.001][i];
      for(let j=0;j<=22;j++){
        const a=(j/22-.5)*3.52, u=t*r*(.95+.044*Math.sin(a*7+k)+.06*rs());
        const p=V(x+Math.sin(a)*u*1.12,k*.098+r*([.42,.35,.24,.16,.08,0,-.12,-.32][i]+t*.08*Math.sin(a*4+k)),u*Math.cos(a)-.012);
        const n=V(Math.sin(a)*t,i<4?1:i===4?.1:-1,t*Math.cos(a)).normalize();
        const h=A.nokta(p,n,t,i/7);
        if(j&&i) A.dort(h-24,h-23,h-1,h);
      }
    }
  }
  return A.geo();
}

function kozalak(Ag) {
  const A=new Ag();
  for(let i=0;i<53;i++){
    const a=i*2.4,t=i/53, u=V(Math.sin(a),Math.cos(a),0), d=V(u.y,-u.x,0);
    const p=V(0,0,t*.116-.06), w=.034*Math.pow(Math.sin(.15+t*2.94),.48);
    for(let j=0;j<3;j++){
      const c=p.clone().addScaledVector(u,w*j/2).add(V(0,0,.017*j));
      const n=u.clone().add(V(0,0,-.8+j*.27)).normalize();
      const m=A.nokta(c.clone().addScaledVector(d,-.009),n,t,j*.5);
      A.nokta(c.clone().addScaledVector(d,.009),n,t,j*.5);
      if(j) A.dort(m-2,m-1,m,m+1);
    }
  }
  return A.geo();
}

export function altOrtu({Ag,orn,mal,sinema,zemin,SU,yol,yapraga,kayaM,kaya,cubukG,kM,agac,raflar,EW,EV}) {
  let s=71583;
  const rs=()=> (s=s*16807%2147483647)/2147483647;
  const az=sinema?1:.15;
  const dip=(x,z,s,h=0)=>({x,z,s,y:zemin(x,z)+h,ry:rs()*daire});
  const yakin={uz:[sinema?13:9],hucre:sinema?7:6,golge:false};

  const rafM=mal({iki:true,f:`
    float d=vU.x+.07*n3(vW*90.), q=sin(d*34.)*.5+.5;
    c=mix(vec3(.109,.046,.020),vec3(.38,.153,.044),q*.4+.6*d);
    c=mix(c,vec3(.55,.40,.21),smoothstep(.915,.99,d));
    c=mix(c,vec3(.37,.225,.142),smoothstep(.56,.78,vU.y));
    float por=n3(vW*224.), lamel=sin(vU.x*83.+q*2.+por);
    c*=.6+.45*n3(vW*120.)+.24*por+.13*lamel;
    gN=normalize(gN+vec3(por-.5,lamel*.28,q-.5)*.3);
    gAO=.28+.69*vU.x; gRo=.53;`});
  orn(raf(Ag,rs),rafM,raflar,{...yakin,uz:[20]});

  const yap=[], koz=[], dal=[], o=[], kay=[], su=[], sur=[];
  // Birikinti sınırında kümelenen döküntü. Yatak altındaki katman sudan görünür.
  for(let i=0;i<3100*az;i++){
    const x=(rs()-.5)*34,z=rs()*57-6,h=zemin(x,z)-SU;
    if(h<-.055||Math.abs(x-yol(z))<.48) continue;
    if(i%6===0) koz.push(dip(x,z,.65+rs()*.73,.019));
    if(i%9===0&&h<.105) dal.push(dip(x,z,.42+rs(),.013));
    if(h<.062||rs()<.15) {
      for(let k=0;k<5;k++){
        const s=.023+.105*rs()**3;
        kay.push(dip(x+rs()*.51,z+rs()*.4,V(s,s*.55,s*.78),s*.04));
      }
    }
    for(let j=0;j<11;j++){
      const a=x+(rs()-.5)*1.33,b=z+(rs()-.5)*.94;
      const l=.05+rs()**2*.158;
      yap.push(dip(a,b,V(l*(.45+rs()),l,l),.004+rs()*.006));
      if(j<3&&h<.035&&zemin(a,b)<SU-.01) su.push({...dip(a,b,l),y:SU+.002});
    }
  }
  for(const [x,z,r] of agac){
    if(Math.abs(x)>20||z< -11||z>54) continue;
    for(let i=0;i<52*az;i++){
      const a=rs()*daire, d=r*(1.4+rs()*1.85), u=x+d*Math.cos(a), v=z+d*Math.sin(a), b=.095+.28*rs();
      if(zemin(u,v)<SU-.08) continue;
      o.push(dip(u,v,V(b*1.4,b*.46,b),-.025));
      if(i%7===0) sur.push(dip(u,v,.46+rs()*.67,-.035));
      for(let k=0;k<5;k++) yap.push(dip(u+rs()*.32,v+rs()*.32,.06+.13*rs(),.014));
    }
  }
  const A=new Ag();
  yapraga(A,V(0,0,-.5),V(0,0,1),V(0,1,0),1,.205,-.06,5);
  const detritus=mal({iki:true,v:'vO.x=hh(iM[3].xyz*53.);',f:`
    float a=vO.x, u=abs(vU.x-.5)*2., b=n3(vW*87.);
    c=mix(vec3(.102,.042,.017),vec3(.47,.223,.061),a);
    c=mix(c,vec3(.25,.227,.056),step(.79,a)); c*=.64+.62*b;
    c*=1.+.41*smoothstep(.09,.01,u)-.22*smoothstep(.86,1.,sin(vU.y*64.-u*7.));
    gAO=.59+.34*u; gRo=.29+.39*b;`});
  orn(A.geo(),detritus,[...yap,...su],yakin);
  orn(kozalak(Ag),mal({iki:true,f:'c=mix(vec3(.054,.028,.011),vec3(.29,.137,.058),vU.y);gAO=.38+.58*vU.y;'}),koz,yakin);
  orn(cubukG(rs),kM,dal,yakin);
  for(let i=0;i<32;i++){
    const a=daire*rs(), d=.21+.54*rs(), r=.07+.18*rs();
    o.push({x:-2.61+Math.cos(a)*d,y:SU-.035,z:40.83+Math.sin(a)*d,s:V(r,r*.63,r),ry:a});
  }
  // Su kenarında tek kalan eğreltilerin altında küçük kıyı adacıkları.
  if(sinema) for(const [x,z] of [[1.32,40.89],[-.95,-.8],[-1.25,1.35],[-2.2,2.6],[2.7,2.7]]){
    o.push({x,z,y:SU-.018,s:V(.48,.233,.39),ry:x});
    for(let j=0;j<18;j++){
      const a=j*2.39996, d=.17+.53*((j*7)%17)/17, r=.235-.21*d;
      const u=x+Math.cos(a)*d, v=z+Math.sin(a)*d;
      o.push({x:u,y:SU-.018,z:v,s:V(r*1.4,r*.81,r),ry:a});
    }
  }
  orn(kaya(rs,1),kayaM,[...kay,...o],yakin);

  // Açıklığın kenarındaki taze sürgünler
  for(const [x,z,b] of [[-.57,6.54,1.74],[2.86,6.86,1.83],[-3.27,26.26,1.32],[-4.94,27.35,1.1],[-2.37,40.4,2],[1.31,40.5,1.78],[-9.69,7.1,.96],[-2.22,5.87,.84]]){
    sur.push(dip(x,z,b,-.025));
  }
  const genc=mal({iki:true,gecir:true,v:EV,vw:EW,f:`
    c=mix(vec3(.074,.103,.022),vec3(.27,.34,.064),vU.y);
    c*=.7+.54*n3(vW*150.); gAO=.43+.57*vO.z; gRo=.31; gGec=c*.88;`});
  orn(filiz(Ag),genc,sur,yakin);
}
