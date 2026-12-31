// Sala 3D de la biblioteca (Three.js). Los textos viven en libros.js; el libro que se abre es el de index.html.
import * as T from './vendor/three.module.min.js';
const {REPISAS,LIBROS,cl,lerp,io}=BIB, $=i=>document.getElementById(i), V=(x,y,z)=>new T.Vector3(x,y,z);
const MENTA='#98e6c0';
const lienzo=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
let sem=11;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;

const renderer=new T.WebGLRenderer({canvas:$('gl'),antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new T.Scene();scene.background=new T.Color('#080b10');
const cam=new T.PerspectiveCamera(60,1,.05,60);cam.rotation.order='YXZ';

/* ---------- Materiales ---------- */
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.75,...o});
const nogal=mat('#4a2d1a',{roughness:.6}), nogalO=mat('#2a180d',{roughness:.7}), pared=mat('#2a6353',{roughness:.95}), techo=mat('#23413a',{roughness:1}), metal=mat('#b98a52',{roughness:.35,metalness:.6});
const plano=(c,o={})=>new T.MeshBasicMaterial({color:c,toneMapped:false,...o});
const caja=(w,h,d,m,x=0,y=0,z=0,p=scene)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);p.add(b);return b};
const sombra=lienzo(128,128,(c,w)=>{const g=c.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'#000c');g.addColorStop(.6,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,w)});
const piso=(x,z,w,d,p=scene)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);p.add(m)};

/* ---------- Sala ---------- */
const madera=lienzo(1024,1024,(c,w,h)=>{for(let i=0;i<8;i++){let y=-rnd()*300;while(y<h){const l=260+rnd()*320,k=26+rnd()*13;c.fillStyle=`hsl(24 42% ${k*1.02}%)`;c.fillRect(i*128,y,127,l-2);for(let j=0;j<14;j++){c.fillStyle=`hsla(22 50% ${rnd()*18}% / .16)`;c.fillRect(i*128+rnd()*124,y,1+rnd()*2.5,l)}y+=l}}});
madera.wrapS=madera.wrapT=T.RepeatWrapping;madera.repeat.set(4,3.4);
const suelo=new T.Mesh(new T.PlaneGeometry(12,10.4),new T.MeshStandardMaterial({map:madera,roughness:.42}));suelo.rotation.x=-Math.PI/2;scene.add(suelo);
const ZB=-4.3, VW=1.5, VA=.78, VB=2.97, HT=3.35; // ventana al fondo: mitad de ancho, base y altura
caja(12,HT,.1,pared,0,HT/2,5);caja(.1,HT,10.4,pared,-5,HT/2,0);caja(.1,HT,10.4,pared,5,HT/2,0);
const te=new T.Mesh(new T.PlaneGeometry(12,10.4),techo);te.rotation.x=Math.PI/2;te.position.y=HT;scene.add(te);
caja(5-VW,HT,.16,pared,-(5+VW)/2,HT/2,ZB);caja(5-VW,HT,.16,pared,(5+VW)/2,HT/2,ZB);caja(VW*2,VA,.16,pared,0,VA/2,ZB);caja(VW*2,HT-VB,.16,pared,0,(HT+VB)/2,ZB);
for(const x of[-VW,0,VW])caja(x?.09:.045,VB-VA+.09,.2,nogal,x,(VA+VB)/2,ZB+.02);
for(const y of[VA,VB])caja(VW*2+.18,.09,.24,nogal,0,y,ZB+.03);caja(VW*2,.04,.12,nogal,0,1.98,ZB+.02);caja(VW*2+.3,.05,.42,nogal,0,VA-.03,ZB+.14);
for(const s of[-1,1]){caja(.03,.12,10,nogalO,s*4.94,.06,0)}

/* Quito de noche: cordillera, nevado y luces del valle */
const cielo=lienzo(2048,1024,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050a18');g.addColorStop(.45,'#12264a');g.addColorStop(.68,'#3b4a72');g.addColorStop(.78,'#7a5f6c');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<420;i++){c.fillStyle=`rgba(255,255,255,${rnd()*.8})`;c.fillRect(rnd()*w,rnd()*h*.5,1+rnd()*2,1+rnd()*2)}
 const pol=(p,f)=>{c.beginPath();c.moveTo(p[0][0],p[0][1]);p.forEach(q=>c.lineTo(q[0],q[1]));c.fillStyle=f;c.fill()};
 pol([[0,h],[0,690],[260,650],[520,690],[820,640],[930,560],[1000,470],[1024,452],[1052,454],[1080,474],[1160,570],[1280,650],[1560,680],[1800,630],[2048,690],[w,h]],'#2b3c5c');
 {c.save();c.beginPath();[[880,610],[930,560],[1000,470],[1024,452],[1052,454],[1080,474],[1160,570],[1190,600]].forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.clip();const n=c.createLinearGradient(0,452,0,600);n.addColorStop(0,'#c9d6ea');n.addColorStop(.55,'#93a6c6');n.addColorStop(1,'#93a6c600');c.fillStyle=n;c.fillRect(860,440,360,170);for(let i=0;i<70;i++){const x=905+rnd()*250,y=505+Math.abs(x-1035)*.5+rnd()*70;c.fillStyle='#2b3c5c';c.globalAlpha=.55;c.beginPath();c.moveTo(x,y-26-rnd()*22);c.lineTo(x+9+rnd()*10,y+50);c.lineTo(x-9-rnd()*10,y+50);c.fill()}c.globalAlpha=.4;c.fillStyle='#1c2a44';c.beginPath();c.moveTo(1052,454);c.lineTo(1190,610);c.lineTo(1075,610);c.lineTo(1062,520);c.fill();c.restore()}
 pol([[0,h],[0,632],[300,650],[640,618],[980,660],[1400,622],[1760,652],[2048,612],[w,h]],'#16243a');
 for(let i=0;i<4200;i++){const y=656+Math.pow(rnd(),1.6)*360,a=.3+rnd()*.7,s=1.2+rnd()*(y-590)/75;c.fillStyle=rnd()<.76?`rgba(255,${190+rnd()*45|0},${110+rnd()*70|0},${a})`:`rgba(205,232,255,${a})`;c.fillRect(rnd()*w,y,s,s)}});
const fondo=new T.Mesh(new T.PlaneGeometry(30,15),plano('#ffffff',{map:cielo}));fondo.position.set(0,1.75,-17);scene.add(fondo);

/* Fuegos artificiales: todo depende de uT, así la web y el video se ven igual */
const uT={value:0},uF={value:0},uP={value:1};
{const N=16,M=110,p=[],d=[],k=[],s=[];const cols=['#98e6c0','#ffd28a','#ff9d8a','#cfe5ff','#b9a2ff'].map(x=>new T.Color(x));
 for(let b=0;b<N;b++){const x=(rnd()-.5)*7.6,y=3.2+rnd()*1.7,t0=b*.62+rnd()*.3,r=.75+rnd()*.95,c=cols[b%5];
  for(let i=0;i<M;i++){const a=rnd()*6.283,z=rnd()*2-1,q=Math.sqrt(1-z*z),v=r*(.8+rnd()*.25);p.push(x,y,-14.5);d.push(Math.cos(a)*q*v,Math.sin(a)*q*v,z*v);k.push(c.r,c.g,c.b);s.push(t0)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('d',new T.Float32BufferAttribute(d,3));g.setAttribute('k',new T.Float32BufferAttribute(k,3));g.setAttribute('s',new T.Float32BufferAttribute(s,1));
 const frag=`varying vec3 vk;varying float va;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(vk*1.5,va*smoothstep(.5,.05,r));}`;
 const m=new T.ShaderMaterial({uniforms:{uT,uP},transparent:true,depthWrite:false,blending:T.AdditiveBlending,fragmentShader:frag,
  vertexShader:`attribute vec3 d;attribute vec3 k;attribute float s;uniform float uT,uP;varying vec3 vk;varying float va;void main(){float t=mod(uT-s+9.92,9.92);vec3 q=position+d*(1.-exp(-2.6*t))-vec3(0.,.17*t*t,0.);va=t<2.6?pow(1.-t/2.6,1.4):0.;vk=k;vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=uP*(.075+.05*fract(s*7.+d.x*9.))/-v.z;}`});
 const f=new T.Points(g,m);f.frustumCulled=false;scene.add(f);
 // "2027" dibujado con chispas
 const cv=document.createElement('canvas');cv.width=320;cv.height=110;const c=cv.getContext('2d');c.font='800 118px Manrope, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('2027',160,60);const im=c.getImageData(0,0,320,110).data,q=[],r=[];
 for(let y=0;y<110;y+=3)for(let x=0;x<320;x+=3)if(im[(y*320+x)*4+3]>120){q.push((x-160)*.0168+(rnd()-.5)*.05,4.25-(y-55)*.0168+(rnd()-.5)*.05,-14);r.push(rnd())}
 const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(q,3));g2.setAttribute('s',new T.Float32BufferAttribute(r,1));
 const m2=new T.ShaderMaterial({uniforms:{uT,uF,uP},transparent:true,depthWrite:false,blending:T.AdditiveBlending,fragmentShader:frag,
  vertexShader:`attribute float s;uniform float uT,uF,uP;varying vec3 vk;varying float va;void main(){float e=1.-pow(1.-clamp(uF*1.5-s*.5,0.,1.),3.);vec3 c=vec3((s-.5)*3.,2.6,-14.);vec3 q=mix(c,position,e);va=smoothstep(0.,.25,uF)*(.72+.28*sin(uT*7.+s*60.));vk=mix(vec3(.6,.9,.75),vec3(1.,.93,.75),s);vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=uP*(.05+.045*fract(s*13.))/-v.z;}`});
 const f2=new T.Points(g2,m2);f2.frustumCulled=false;scene.add(f2)}

/* ---------- Estanterías ---------- */
const BAHIAS=[[-3.5,.35,74],[-2.42,-2.72,29],[2.42,-2.72,-29],[3.5,.35,-74]].map(([x,z,g])=>{const r=g*Math.PI/180;return{x,z,r,nx:Math.sin(r),nz:Math.cos(r)}});
const AN=2.1,PR=.36,Yf=1.14,FILAS=[.1,.62,1.88];
const luzFondo=lienzo(256,256,(c,w,h)=>{const g=c.createRadialGradient(w/2,0,10,w/2,20,h*1.05);g.addColorStop(0,'#e2a566');g.addColorStop(.35,'#9a6236');g.addColorStop(.75,'#4c2c17');g.addColorStop(1,'#25140a');c.fillStyle=g;c.fillRect(0,0,w,h)});
const canto=lienzo(64,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);const b=(y,a,k)=>{c.fillStyle=k;c.fillRect(0,y,w,a)};b(34,5,'#c9a462');b(48,3,'#c9a462');b(196,5,'#c9a462');b(210,3,'#c9a462');const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#0008');g.addColorStop(.3,'#0000');g.addColorStop(.8,'#0001');g.addColorStop(1,'#0008');c.fillStyle=g;c.fillRect(0,0,w,h)});
const TINTAS=['#2c5a4c','#5a3b2c','#5f6d67','#8c6b50','#2f4c5b','#9c876d','#2a3438','#a34b38','#3b647b','#c2a57c'].map(c=>new T.Color(c));
const lomos=[],mallas=[],marcas=[],cargas=[];const cargador=new T.TextureLoader();let hechas=0;
const avance=()=>{hechas++;const b=$('entrar');if(b)b.style.setProperty('--p',hechas/12)};
const papel=mat('#e4dfd0',{roughness:.9}),GL=new T.BoxGeometry(.4235,.55,.052);
BAHIAS.forEach((b,k)=>{
 const g=new T.Group();g.position.set(b.x,0,b.z);g.rotation.y=b.r;scene.add(g);b.g=g;g.updateMatrixWorld();
 for(const s of[-1,1])caja(.055,2.8,PR,nogal,s*(AN/2-.027),1.4,-PR/2,g);
 caja(AN,.05,PR+.03,nogal,0,2.8,-PR/2+.015,g);caja(AN-.1,.1,PR-.03,nogalO,0,.05,-PR/2,g);
 for(const y of[.6,Yf-.02,1.86,2.38])caja(AN-.1,.04,PR,nogal,0,y,-PR/2,g);
 caja(AN-.08,2.75,.02,nogalO,0,1.4,-PR,g);
 const fo=new T.Mesh(new T.PlaneGeometry(AN-.11,.7),plano('#ffffff',{map:luzFondo}));fo.position.set(0,1.49,-PR+.013);g.add(fo);
 caja(AN-.3,.012,.02,plano('#fff0d2'),0,1.834,-.05,g);
 // rótulo
 const R=REPISAS[k];const ro=new T.Mesh(new T.PlaneGeometry(AN-.1,.39),plano('#ffffff',{map:lienzo(1400,273,(c,w,h)=>{const l=c.createLinearGradient(0,0,0,h);l.addColorStop(0,'#0f2a22');l.addColorStop(1,'#0a1c17');c.fillStyle=l;c.fillRect(0,0,w,h);c.textBaseline='alphabetic';c.fillStyle=MENTA;c.font='400 56px "DM Mono", monospace';c.fillText(R.pregunta,56,92);c.fillStyle='#ffffff';c.letterSpacing='-4px';c.font='700 118px Manrope, sans-serif';c.fillText(R.nombre,50,212)})}));ro.position.set(0,2.592,-.03);g.add(ro);
 piso(0,-.1,AN+.9,1.5,g);
 // lomos de relleno
 FILAS.forEach((y0,f)=>{const alto=f===2?.46:.48;let x=-AN/2+.07;const hueco=f===2&&(k===1||k===2);while(x<AN/2-.1){const w=.028+rnd()*.042;if(hueco&&x>-.36&&x<.36){x=.37;continue}if(rnd()<.03){x+=.07;continue}const h=alto*(.62+rnd()*.32);lomos.push([V(x+w/2,y0+h/2,-.17-rnd()*.04).applyMatrix4(g.matrixWorld),b.r,w*.96,h,.24,TINTAS[rnd()*10|0]]);x+=w}});
 // portadas
 R.libros.forEach((l,j)=>{const i=k*3+j,m=new T.MeshBasicMaterial({color:'#efefec',toneMapped:false});
  cargas.push(new Promise(ok=>cargador.load('img/'+l.id+'.jpg',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m.map=t;m.needsUpdate=true;avance();ok()},undefined,()=>{avance();ok()})));
  const e=new T.Mesh(GL,[papel,nogalO,papel,papel,m,nogalO]);e.position.set((j-1)*.6,Yf+.275,-.13);e.rotation.x=-.05;e.userData={i,z:-.13,h:0,p:e.position.clone(),q:e.quaternion.clone(),gq:g.quaternion.clone().invert()};g.add(e);mallas.push(e);
  const s=new T.Mesh(new T.PlaneGeometry(.5,.09),new T.MeshBasicMaterial({map:sombra,transparent:true,depthWrite:false}));s.rotation.x=-Math.PI/2;s.position.set((j-1)*.6,Yf+.004,-.1);g.add(s);
  const c=caja(.035,.2,.004,plano(MENTA),.13,.215,.029,e);c.visible=false;marcas.push(c)});
});
{const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({map:canto,roughness:.7}),lomos.length),o=new T.Object3D();lomos.forEach(([p,r,w,h,d,c],i)=>{o.position.copy(p);o.rotation.y=r;o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c)});scene.add(m)}

/* Alfombra, atril con el espacio 13, plantas y sillón */
{const a=new T.Mesh(new T.CircleGeometry(1.85,64),new T.MeshStandardMaterial({roughness:1,map:lienzo(512,512,(c)=>{const an=[[256,'#123429'],[236,'#98e6c0'],[232,'#123429'],[190,'#1b4a3b'],[120,'#123429'],[116,'#98e6c0'],[113,'#0f2b22']];for(const[r,f]of an){c.fillStyle=f;c.beginPath();c.arc(256,256,r,0,7);c.fill()}})}));a.rotation.x=-Math.PI/2;a.position.set(0,.015,-.6);scene.add(a)}
const ATRIL=V(0,0,-1.25);
{const g=new T.Group();g.position.copy(ATRIL);scene.add(g);caja(.46,.05,.4,nogal,0,.025,0,g);caja(.13,.92,.13,nogal,0,.5,0,g);const t=caja(.62,.04,.44,nogal,0,1,0,g);t.rotation.x=.3;caja(.62,.05,.03,metal,0,.945,.215,g);piso(0,0,1.3,1.2,g)}
const trece=new T.Group();trece.position.set(0,1.44,-1.25);scene.add(trece);
{const GE=new T.BoxGeometry(.4,.52,.07),l=new T.LineSegments(new T.EdgesGeometry(GE),new T.LineBasicMaterial({color:MENTA,toneMapped:false}));trece.add(l);
 const r=new T.Mesh(GE,plano(MENTA,{transparent:true,opacity:.13,depthWrite:false}));trece.add(r);r.userData.trece=1;trece.r=r;
 for(const s of[1,-1]){const n=new T.Mesh(new T.PlaneGeometry(.36,.36),plano('#ffffff',{transparent:true,depthWrite:false,map:lienzo(256,256,c=>{c.fillStyle=MENTA;c.font='800 150px Manrope, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('13',128,134)})}));n.position.z=s*.04;if(s<0)n.rotation.y=Math.PI;trece.add(n)}
 const h=new T.Mesh(new T.CylinderGeometry(.2,.05,.4,32,1,true),plano(MENTA,{transparent:true,opacity:.07,side:2,depthWrite:false,blending:T.AdditiveBlending}));h.position.y=-.3;trece.add(h)}
const HOJAS=['#6cc096','#3f8f68','#3f8f68'].map(c=>{const m=mat(c,{side:2,roughness:.55});m.userData.hoja=1;return m});
const planta=(x,z,s)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);const p=new T.Mesh(new T.CylinderGeometry(.2,.15,.42,28),mat('#d8d2c4'));p.position.y=.21;g.add(p);const ti=new T.Mesh(new T.CircleGeometry(.19,24),mat('#24170e'));ti.rotation.x=-Math.PI/2;ti.position.y=.415;g.add(ti);
 const sh=new T.Shape();sh.moveTo(0,0);sh.bezierCurveTo(.13,.25,.11,.62,0,.95);sh.bezierCurveTo(-.11,.62,-.13,.25,0,0);const lg=new T.ShapeGeometry(sh,10),q=lg.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setZ(i,y*y*.42+Math.abs(q.getX(i))*.5)}lg.computeVertexNormals();
 for(let i=0;i<15;i++){const l=new T.Mesh(lg,HOJAS[i%3]);l.position.y=.4;l.rotation.set(0,i*2.4,0);l.scale.set(1,.62+rnd()*.5,.5+rnd()*1.1);g.add(l)}piso(0,0,1,1,g)};
planta(-1.72,-3.72,1.15);planta(1.72,-3.72,1.15);planta(-4.35,2.35,1.3);planta(4.35,2.35,1.3);

/* ---------- Luces ---------- */
scene.add(new T.HemisphereLight('#b9d3d6','#6a4526',1.25));
BAHIAS.forEach(b=>{const l=new T.PointLight('#ffbf80',4.2,5,1.9);l.position.set(b.x+b.nx*.75,2.35,b.z+b.nz*.75);scene.add(l)});
{const c=new T.PointLight('#ffd2a0',11,9,1.7);c.position.set(0,2.95,1);scene.add(c);const l=new T.PointLight('#8fb4ff',5,6,1.8);l.position.set(0,2,-3.7);scene.add(l);const m=new T.PointLight(MENTA,1.1,3,2);m.position.set(0,1.4,-.95);scene.add(m)}

/* ---------- Cámara ---------- */
const P={x:0,y:1.62,z:3.95,yaw:0,pit:-.03};let W=1,H=1,movil=false;
const FOV=()=>{const a=W/H;return a>1.2?56:a>.7?62:70};
function vista(k){const a=W/H,t=Math.tan(cam.fov*Math.PI/360),d=Math.max(1.05/(t*a),a>1.2?1.12/t:0),b=BAHIAS[k];const c=a>1.2?1.72:1.74;return{x:b.x+b.nx*d,z:b.z+b.nz*d,y:1.6,yaw:b.r,pit:Math.atan((c-1.6)/d)-(a<.7?.07:0)}}
const vistaAtril=()=>({x:0,y:1.6,z:W/H>1?.75:1.35,yaw:0,pit:W/H>1?-.02:-.03});
const poner=v=>{Object.assign(P,v);cam.position.set(P.x,P.y,P.z);cam.rotation.set(P.pit,P.yaw,0);cam.updateMatrixWorld()};
const angulo=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d};
const entre=(a,b,p,paso=0)=>({x:lerp(a.x,b.x,p),z:lerp(a.z,b.z,p),y:lerp(a.y,b.y,p)+Math.sin(p*Math.PI*paso)*.014*Math.sin(p*Math.PI),yaw:lerp(a.yaw,angulo(a.yaw,b.yaw),p),pit:lerp(a.pit,b.pit,p)});
let extraPx=null;
function tam(w,h,r){W=w;H=h;movil=matchMedia('(pointer:coarse)').matches;renderer.setPixelRatio(r||Math.min(devicePixelRatio,movil?1.75:2));renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=FOV();cam.updateProjectionMatrix();uP.value=h*renderer.getPixelRatio()/Math.tan(cam.fov*Math.PI/360)*.9;if(extraPx)extraPx.value=uP.value/1.8}
function rect(i){const m=mallas[i];m.updateWorldMatrix(true,false);const c=(x,y)=>{const v=V(x*.2118,y*.275,.026).applyMatrix4(m.matrixWorld).project(cam);return[(v.x+1)*W/2,(1-v.y)*H/2]};const a=c(-1,1),b=c(1,1),d=c(-1,-1),e=c(1,-1);return{cx:(a[0]+b[0]+d[0]+e[0])/4,cy:(a[1]+b[1]+d[1]+e[1])/4,w:(b[0]-a[0]+e[0]-d[0])/2,ry:0}}
/* Portadas flotando frente a la cámara: p=1 flotan, p=0 cada una en su repisa. zona = [izq, der, arriba, abajo] en -1..1 */
const _e=new T.Euler(),_q=new T.Quaternion();
function flotar(p,t,zona){const D=2.7,ty=Math.tan(cam.fov*Math.PI/360)*D,tx=ty*W/H,[a,b,c,d]=zona,cw=(b-a)*tx/4,ch=(c-d)*ty/3,bw=Math.min(cw*.84,ch*.86*.77),es=bw/.4235;cam.updateMatrixWorld();renderer.toneMappingExposure=lerp(1.15,.5,cl(p));
 mallas.forEach((m,i)=>{const u=m.userData,k=i/3|0,j=i%3,e=io(cl(p*1.55-(11-i)*.05));if(e<=0){m.position.copy(u.p);m.quaternion.copy(u.q);m.scale.setScalar(1);return}
  const w=V(a*tx+cw*(k+.5),c*ty-ch*(j+.5)+Math.sin(t*1.3+i*1.7)*ch*.022,-D).applyMatrix4(cam.matrixWorld);m.parent.worldToLocal(w);
  _e.set(Math.sin(t*.9+i)*.05,Math.sin(t*.8+i*2.1)*.17-.1,Math.sin(t*.7+i*1.3)*.02);const q=u.gq.clone().multiply(cam.quaternion).multiply(_q.setFromEuler(_e));
  m.position.lerpVectors(u.p,w,e);m.position.z+=Math.sin(e*Math.PI)*.5;m.quaternion.slerpQuaternions(u.q,q,e);m.scale.setScalar(lerp(1,es,e))})}
function pintar(t){uT.value=t;trece.rotation.y=Math.sin(t*.8)*.55;trece.position.y=1.45+Math.sin(t*1.6)*.02;renderer.render(scene,cam)}
await document.fonts.load('700 20px Manrope').catch(()=>0);
window.SALA={P,uF,poner,vista,vistaAtril,entre,tam,rect,pintar,flotar,mallas,marcas,listo:Promise.all(cargas),cam,renderer};
const extra=await import('./anaquel.js').catch(e=>{console.warn(e);return null}),guia=await import('./colibri.js').catch(e=>{console.warn(e);return null});
{
/* ---------- Juego ---------- */
if(extra)extraPx=extra.uPx;
const G=$('juego'),quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;let modo='portada',FL=1,viaje=null,reloj=0,ant=0,bahia=-1;
const CL='biblioteca-2026';let vistos=new Set();try{vistos=new Set(JSON.parse(localStorage.getItem(CL)||'[]'))}catch{}
const guardar=()=>{try{localStorage.setItem(CL,JSON.stringify([...vistos]))}catch{}};
$('nav').innerHTML=REPISAS.map((r,k)=>`<button data-k="${k}"><span>${r.nombre}</span><i>${'<b></b>'.repeat(3)}</i></button>`).join('')+(extra?'<button class="av" id="av">Quemar el año viejo</button>':'');
const NB=[...$('nav').children].slice(0,4);
/* ---------- Año viejo: terraza, cuenta regresiva y 2027 ---------- */
const C0=3.7,PASO=1,MED=C0+10*PASO,TAR=MED+4.2;let zf=-1;
const RU=[[0,1.6,1.0,.02],[.5,1.5,-.9,.0],[.76,1.42,-2.9,0],[.76,1.42,-4.5,0],[.2,1.62,-5.1,.05],[0,1.72,-5.25,.085]];
const ruta=p=>{const q=p*(RU.length-1),i=Math.min(RU.length-2,Math.floor(q)),f=q-i,g=k=>RU[Math.max(0,Math.min(RU.length-1,k))],h=c=>{const a=g(i-1)[c],b=g(i)[c],d=g(i+1)[c],e=g(i+2)[c];return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f*f*f)};return{x:h(0),y:h(1),z:h(2),yaw:0,pit:h(3)}};
async function quemar(){if(!extra||modo==='fiesta')return;BIB.medir('ano-viejo');$('p13').hidden=true;$('fin').hidden=true;FL=0;G.classList.add('dentro');modo='juego';bahia=-1;NB.forEach(b=>b.removeAttribute('aria-current'));await ir({x:0,y:1.6,z:1.15,yaw:0,pit:.02});modo='fiesta';zf=2.7;$('feliz').textContent='';G.classList.add('fiesta');$('saltar').hidden=false}
function volver(){$('velo').classList.add('si');setTimeout(()=>{zf=-1;modo='juego';G.classList.remove('fiesta');$('fin').hidden=true;$('saltar').hidden=true;$('feliz').className='';const c=$('mg');c.getContext('2d').clearRect(0,0,c.width,c.height);poner(vistaAtril());aBahia(0);$('velo').classList.remove('si')},380)}
$('p13f').hidden=!extra;$('p13f').onclick=()=>quemar();$('saltar').onclick=$('finx').onclick=volver;$('finr').onclick=()=>{$('fin').hidden=true;$('saltar').hidden=false;$('feliz').className='';$('feliz').textContent='';zf=C0-.6};
function noche(dt){zf+=dt;const z=zf;poner(ruta(io(cl((z-2.7)/2.1))));const an=W/H<.62?.86:1;extra.sala(99,z<4.2);uF.value=0;extra.fiesta(reloj+6,z,C0,PASO,an);
 const v=V(0,4.35,-14).project(cam),w=V(0,5.7,-14).project(cam),X=(v.x+1)*W/2,Y=(1-v.y)*H/2;GRAF.fiesta($('mg'),(z-C0)/PASO,z-MED,X,Y,(w.y-v.y)*H/2*1.62);
 const f=$('feliz');if(z>MED&&!f.classList.contains('si')&&$('fin').hidden&&z<TAR){f.textContent='¡Feliz año!';f.classList.add('si')}if(z>TAR&&$('fin').hidden&&f.classList.contains('si')){f.className='';$('fin').hidden=false;$('saltar').hidden=true;$('finx').focus({preventScroll:true})}}
/* ---------- El colibrí te guía ---------- */
const sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},pul=(t,c,a)=>Math.exp(-(((t-c)/a)**2));
const ave={x:-300,y:300,s:120,g:-.4,vx:0,vy:0,e:0,toque:-9,i:-1,sm:0,on:0};
function destino(){const k=Math.min(W,H*.8),T0=Math.max(92,Math.min(185,k*.27)),e=BIB.estado();
 if(e&&e.i>=0){if(e.O<.02&&!e.on){const r=$('vol').getBoundingClientRect();if(ave.i!==e.i){ave.i=e.i;ave.toque=reloj}return[r.right+T0*.3,r.top+r.height*.4,T0*.95,-2.75,16]}
  if(e.O<.52){const b=$('cover').getBoundingClientRect(),a=e.O<.27;return[(a?b.right:b.left)+T0*.4,b.top+b.height*.62,T0,-2.3,22]}
  if(!e.on)ave.on=reloj; // al rato de abrir, el colibrí baja a señalar los enlaces
  const c=$('gr')?.getBoundingClientRect(),p=$('block').getBoundingClientRect(),m=W<900,l=!m&&e.on&&reloj-ave.on>3.2&&document.querySelector('.page .lks')?.getBoundingClientRect(),y=l?l.top+l.height*.4:c?Math.max(p.top+60,Math.min(p.bottom-40,c.top+c.height*.5)):p.bottom-90;return[p.right+(m?-T0*.02:T0*.34),y,T0*(m?.86:1),-2.35,5]}
 ave.i=-1;
 if(modo==='fiesta'){const z=zf-MED;return z<0?[W*.5+Math.min(W*.4,H*.3),H*.66,T0,-2.45,3]:z<TAR-MED?[W*.5+Math.cos(z*1.5)*Math.min(W*.36,H*.34),H*.36+Math.sin(z*3)*H*.06,T0,-1.6-Math.cos(z*1.5)*.9,4]:[W*.5+Math.min(W*.4,H*.36),H*.5,T0*.9,-2.5,3]}
 if(modo==='portada'){const[a,b,c,d]=zona(),cx=((a+b)/2+1)*W/2,cy=(1-(c+d)/2)*H/2,q=Math.min((b-a)*W/2,(c-d)*H/2);if(ave.e<3.05)return[cx,cy,Math.min(330,q*.62),-.42,ave.e<1?5:9];return[(b+1)*W/2-T0*.35,(1-c)*H/2+T0*.45,T0,-2.35,2.6]}
 if(sobre>=0){const r=rect(sobre);return[r.cx+r.w/2+T0*.42,r.cy-r.w*.25,T0,-2.75,7]}
 if(bahia>=0&&!viaje){const r=rect(bahia*3+2);return[Math.min(W-T0*.42,r.cx+r.w*.62+T0*.2),r.cy-r.w*1.25,T0,-2.4,2.6]}
 return[W-T0*.75,H*.36,T0,-2.3,2.4]}
function volar(dt){if(!guia||quieto)return;const t=reloj,ini=ave.e<3.6;ave.e=modo!=='portada'&&ini?3.6:ave.e+dt*1.4;const e=ave.e,[X,Y,T0,g,w]=destino();
 // resorte amortiguado: sigue el destino sin saltos
 for(let n=0;n<2;n++){const h=dt/2;ave.vx+=((X-ave.x)*w*w-2*w*ave.vx)*h;ave.vy+=((Y-ave.y)*w*w-2*w*ave.vy)*h;ave.x+=ave.vx*h;ave.y+=ave.vy*h}
 const k=1-Math.exp(-dt*4.5);ave.s=lerp(ave.s,T0,ini?1-Math.exp(-dt*9):k);ave.g=lerp(ave.g,g,k);
 const lib=BIB.estado(),lee=ave.sm=lerp(ave.sm,lib?.on?1:0,k),mu=ini?sm(.9,1.2,e)*(1-sm(2.9,3.2,e)):0,c=(t*.37)%1,parp=Math.max(pul(c,.5,.028),pul((t*.23)%1,.31,.018)),to=pul(t,ave.toque+.12,.1),fe=modo==='fiesta'&&zf>MED?1:0;
 guia.colibri(t,{x:ave.x,y:ave.y+(Math.sin(t*4.2)*.028+Math.sin(t*2.7+1)*.016)*ave.s,tam:ave.s,giro:ave.g+Math.sin(t*1.1)*.05*(1-mu),uB:ini?sm(1.05,1.6,e)*1.1:2,uF:ini?sm(2.2,2.75,e)*1.1+(e>2.8?1:0):2,rig:ini?sm(1.65,1.8,e)*(1-sm(2.35,2.65,e)):0,vel:7.3,amp:ini?lerp(lerp(0,.34,sm(1.65,1.8,e)),1,sm(2.5,2.85,e)):1,
  cab:Math.max(-.35,Math.min(.35,-ave.vx/(ave.s*20)*Math.cos(ave.g)))+to*.16*Math.cos(ave.g),ala:Math.max(-.3,Math.min(.3,ave.vy/(ave.s*24))),col:Math.min(.4,Math.abs(ave.vx)/(ave.s*14)),incl:-lee*.1+Math.sin(t*1.7)*.05-to*.15,mira:lee*(.35+Math.sin(t*1.3)*.25),pecho:pul(e,2.95,.22)+lee*(.35+.35*Math.sin(t*2.6))+fe*(.5+.4*Math.sin(t*2.4)),cresta:Math.max(pul(e,3.05,.25),fe*.8),parp,pico:Math.max(pul(e,3,.12),to*.5,lee*.25*Math.max(0,Math.sin(t*5)))})}
function cuenta(){const n=vistos.size;$('n').textContent=n;LIBROS.forEach((l,i)=>{const s=vistos.has(l.id);marcas[i].visible=s;NB[i/3|0].querySelectorAll('b')[i%3].className=s?'si':''})}
const ir=(v,ms)=>new Promise(ok=>{const a={...P},d=Math.hypot(v.x-a.x,v.z-a.z),g=Math.abs(angulo(a.yaw,v.yaw)-a.yaw);if(viaje)viaje.ok();if(quieto||d+g<.02){poner(v);viaje=null;return ok()}viaje={a,b:v,t:0,ms:ms||Math.min(1900,520+d*330+g*330),paso:Math.max(2,Math.round(d*2.4)),ok}});
const aBahia=k=>{bahia=k;NB.forEach((b,j)=>b.toggleAttribute('aria-current',j===k));return ir(vista(k))};
async function entrar(k=0){if(modo!=='portada')return;BIB.medir('sala');modo='juego';G.classList.add('dentro');if(quieto)FL=0;await aBahia(k);while(FL>0)await new Promise(r=>setTimeout(r,60))}
const zona=()=>{const a=W/H;if(a<1){const b=$('tit').offsetHeight+Math.max(28,H*.06)+22;return[-.95,.95,1-2*76/H,-1+2*b/H]}return[-.02,.94,.78,-.86]};
BIB.rectOf=rect;BIB.antes=async i=>{const k=i/3|0,v=vista(k);if(modo==='portada')await entrar(k);else if(Math.hypot(P.x-v.x,P.z-v.z)>.25||Math.abs(angulo(P.yaw,v.yaw)-P.yaw)>.12)await aBahia(k)};
BIB.fuera=(i,s)=>{mallas[i].visible=!s;extra?.sombras()};
BIB.leido=i=>{vistos.add(LIBROS[i].id);guardar();cuenta()};
let festejo=false;try{festejo=localStorage.getItem(CL+'-fin')==='1'}catch{}
BIB.despues=()=>{if(vistos.size===12&&!festejo){festejo=true;try{localStorage.setItem(CL+'-fin','1')}catch{}setTimeout(()=>{if($('stage').hidden)atril()},250)}};
async function atril(){if(modo==='portada')entrar();bahia=-1;NB.forEach(b=>b.removeAttribute('aria-current'));await ir(vistaAtril());const n=vistos.size;$('p13t').textContent=n===12?'Abriste los 12. El 13 lo pones tú.':'El libro 13 lo pones tú.';$('p13').hidden=false;$('p13a').focus({preventScroll:true})}
$('p13x').onclick=()=>{$('p13').hidden=true};
$('entrar').onclick=()=>entrar(0);$('nav').onclick=e=>{const b=e.target.closest('button');if(b?.id==='av')return quemar();if(b){$('p13').hidden=true;modo==='portada'?entrar(+b.dataset.k):aBahia(+b.dataset.k)}};
const activo=()=>document.body.classList.contains('modo3d')&&$('stage').hidden&&modo!=='fiesta';
const alternar=s=>{document.body.classList.toggle('modo3d',s);$('pagina').inert=s;if(s){BIB.rectOf=rect;BIB.antes=antes3;medir()}else{antes3=BIB.antes;BIB.rectOf=BIB.antes=null}};let antes3=BIB.antes;
$('rapida').onclick=()=>{alternar(false);scrollTo(0,0)};$('v3d').onclick=()=>alternar(true);$('v3d').hidden=false;
/* mirar, tocar, caminar */
const gl=$('gl'),rayo=new T.Raycaster(),pt=new T.Vector2(),teclas={},J={x:0,y:0,id:null};let ar=null,sobre=-1;
const apuntar=e=>{const r=gl.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);rayo.setFromCamera(pt,cam);return rayo.intersectObjects([...mallas,trece.r,...BAHIAS.map(b=>b.g),suelo],true)[0]};
const libroDe=o=>{while(o){if(o.userData.i>=0)return o.userData.i;o=o.parent}return -1};
gl.addEventListener('pointerdown',e=>{ar={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId};gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{if(ar&&ar.id===e.pointerId){if(Math.hypot(e.clientX-ar.x0,e.clientY-ar.y0)>7)ar.m=1;if(ar.m&&!viaje&&modo==='juego'){const s=2.1/H;P.yaw+=(e.clientX-ar.x)*s;P.pit=Math.max(-.6,Math.min(.6,P.pit+(e.clientY-ar.y)*s))}ar.x=e.clientX;ar.y=e.clientY}else if(e.pointerType==='mouse'){const h=apuntar(e);sobre=h?libroDe(h.object):-1;gl.style.cursor=sobre>=0||h?.object===trece.r?'pointer':ar?'grabbing':'grab'}});
const suelta=e=>{if(!ar)return;const t=ar;ar=null;if(t.m||!activo()||viaje||e.type!=='pointerup')return;const h=apuntar(e);if(!h)return;const i=libroDe(h.object);$('p13').hidden=true;
 if(i>=0)return BIB.abrir(i);if(h.object===trece.r)return atril();let o=h.object,k=-1;while(o){k=BAHIAS.findIndex(b=>b.g===o);if(k>=0)break;o=o.parent}
 if(k>=0)return modo==='portada'?entrar(k):aBahia(k);if(modo==='portada')return entrar(0);const q={x:h.point.x,z:h.point.z};limites(q);ir({...q,y:1.6,yaw:P.yaw,pit:0})};
gl.addEventListener('pointerup',suelta);gl.addEventListener('pointercancel',suelta);
const JO=$('joy');JO.addEventListener('pointerdown',e=>{J.id=e.pointerId;JO.setPointerCapture(e.pointerId);jm(e)});const jm=e=>{const r=JO.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2),l=Math.max(1,Math.hypot(x,y));J.x=x/l;J.y=y/l;JO.firstElementChild.style.transform=`translate(${J.x*26}px,${J.y*26}px)`};
JO.addEventListener('pointermove',e=>e.pointerId===J.id&&jm(e));for(const v of['pointerup','pointercancel'])JO.addEventListener(v,()=>{J.id=null;J.x=J.y=0;JO.firstElementChild.style.transform=''});
addEventListener('keydown',e=>{if(!activo())return;const k=e.key.toLowerCase();teclas[k]=1;if(modo==='portada'&&/^[wasd]$|^arrow/.test(k))entrar(0);if(/^[1-4]$/.test(k)){$('p13').hidden=true;modo==='portada'?entrar(k-1):aBahia(k-1)}if(k==='escape')$('p13').hidden=true;if(/^arrow/.test(k)&&e.target===document.body)e.preventDefault()});
addEventListener('keyup',e=>{delete teclas[e.key.toLowerCase()]});addEventListener('blur',()=>{for(const k in teclas)delete teclas[k]});
function limites(q){q.x=Math.max(-3.9,Math.min(3.9,q.x));q.z=Math.max(-3.3,Math.min(4.2,q.z));for(const b of BAHIAS){const dx=q.x-b.x,dz=q.z-b.z,f=dx*b.nx+dz*b.nz,l=dx*b.nz-dz*b.nx;if(Math.abs(l)<1.3&&f<.95){q.x+=b.nx*(.95-f);q.z+=b.nz*(.95-f)}}const dx=q.x-ATRIL.x,dz=q.z-ATRIL.z,r=Math.hypot(dx,dz);if(r<.75){q.x=ATRIL.x+dx/(r||1)*.75;q.z=ATRIL.z+dz/(r||1)*.75}}
function medir(){tam(innerWidth,innerHeight);if(modo==='juego'&&bahia>=0&&!viaje)poner(vista(bahia))}
addEventListener('resize',medir);
let lentos=0,calidad=1,ve=null,hs=0;
function cuadro(t){requestAnimationFrame(cuadro);if(calidad&&ant&&!document.hidden){lentos=lentos*.96+(t-ant>38?.04:0);if(lentos>.6){lentos=0;if(calidad===1){calidad=2;renderer.setPixelRatio(1);renderer.setSize(W,H,false);uP.value=H/Math.tan(cam.fov*Math.PI/360)*.9;if(extraPx)extraPx.value=uP.value/1.8}else{calidad=0;extra?.sinSombras()}}}const dt=Math.min(.05,(t-ant)/1000);ant=t;const v3=document.body.classList.contains('modo3d');if(v3!==ve){ve=v3;guia?.ver(v3&&!quieto)}if(!v3)return;
 if(!quieto)reloj+=dt;volar(dt);
 if(!$('stage').hidden&&$('stage').classList.contains('on'))return; // libro abierto: la sala descansa
 if(modo==='fiesta'){noche(dt);return pintar(reloj)}
 if(viaje){viaje.t+=dt*1000;const p=cl(viaje.t/viaje.ms);poner(entre(viaje.a,viaje.b,io(p),viaje.paso));if(p>=1){const o=viaje.ok;viaje=null;o()}}
 else if(modo==='portada'){const s=quieto?0:Math.sin(reloj*.22);poner({x:s*.35,z:3.75,y:1.62,yaw:-s*.16,pit:-.02})}
 else{const a=(teclas.w||teclas.arrowup?1:0)-(teclas.s||teclas.arrowdown?1:0)-J.y,l=(teclas.d?1:0)-(teclas.a?1:0)+J.x*.7,g=(teclas.arrowleft?1:0)-(teclas.arrowright?1:0)-J.x*.55;
  if(a||l||g){P.yaw+=g*dt*1.7;const s=Math.sin(P.yaw),c=Math.cos(P.yaw),v=2.3*dt,q={x:P.x+(-s*a+c*l)*v,z:P.z+(-c*a-s*l)*v};limites(q);P.x=q.x;P.z=q.z;P.y=1.6+Math.sin(reloj*9)*.012;if(bahia>=0){bahia=-1;NB.forEach(b=>b.removeAttribute('aria-current'))}}poner(P)}
 uF.value=lerp(uF.value,vistos.size===12||!$('p13').hidden?1:0,.03);
 if(modo!=='portada'&&FL>0)FL=Math.max(0,FL-dt/1.5);if(FL>0||modo==='portada')flotar(FL,reloj,zona());else mallas.forEach((m,i)=>{const h=m.userData.h=lerp(m.userData.h,i===sobre&&modo==='juego'?1:0,.18);m.position.z=m.userData.z+h*.1;m.position.x=m.userData.p.x;m.position.y=m.userData.p.y;m.quaternion.copy(m.userData.q);m.scale.setScalar(1+h*.03)});
 if(extra){const e=ave.e,b=quieto||e>=4.4?99:e<2.95?0:Math.pow((e-2.95)/1.15,1.35)*13;extra.sala(b);const suma=mallas.reduce((s,m)=>s+m.userData.h,0)+(FL>0?FL*9:0);if(Math.abs(suma-hs)>.02){hs=suma;extra.sombras()}}
 pintar(reloj)}
cuenta();medir();poner(P);await SALA.listo;if(extra){extra.fiesta(0,-1,C0,PASO);extra.sombras()}await renderer.compileAsync(scene,cam).catch(()=>0);G.classList.add('lista');$('entrar').disabled=false;requestAnimationFrame(cuadro);
alternar(!quieto||location.hash.length>1);BIB.hash()
}
