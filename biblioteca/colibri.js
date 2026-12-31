// Colibrí esculpido con código: volúmenes base -> malla de quads -> esqueleto -> plumaje iridiscente.
// Se dibuja en un lienzo pequeño que se desplaza por encima de la página, así cuesta poco en el teléfono.
import * as T from './vendor/three.module.min.js';
import {RUIDO,sss} from './comun.js';
const {cl,lerp}=BIB,V=(x,y,z=0)=>new T.Vector3(x,y,z),PI=Math.PI;
const cv=document.createElement('canvas');cv.id='ave';cv.setAttribute('aria-hidden','true');document.body.append(cv);
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new T.Scene(),C=new T.PerspectiveCamera(10,1,300,4200);C.position.z=2300;
S.add(new T.HemisphereLight('#ffffff','#f1ece3',PI*.56));
const key=new T.DirectionalLight('#fffbf4',PI*.6);key.position.set(-900,1000,1150);S.add(key);
/* ================= COLIBRÍ ================= */
// 1) blockout: volúmenes simples (x adelante, y arriba)
const BLQ=[[-.255,-.47,.036],[-.2,-.37,.08],[-.115,-.2,.146],[-.03,-.02,.165],[.045,.12,.132],[.105,.235,.12],[.15,.3,.128]];
const sdf=(x,y,z)=>{let d=9;for(let i=0;i<BLQ.length-1;i++){const[a,b,r]=BLQ[i],[c,e,s]=BLQ[i+1],ux=c-a,uy=e-b,h=cl(((x-a)*ux+(y-b)*uy)/(ux*ux+uy*uy)),k=Math.hypot(x-a-ux*h,y-b-uy*h,z*1.06)-lerp(r,s,h),m=cl(.5+.5*(k-d)/.05);d=lerp(k,d,m)-.05*m*(1-m)}
 for(const s of[-1,1]){const k=Math.hypot(x-.2,y-.325,z-s*.125)-.034,m=cl(.5-.5*(d+k)/.02);d=lerp(d,-k,m)+.02*m*(1-m)} // cuencas de los ojos
 const k=Math.hypot(Math.max(0,x-.3)*1.2,(y-.29),z)-.03+Math.max(0,x-.26)*.5,m=cl(.5+.5*(k-d)/.05);if(x>.18)d=lerp(k,d,m)-.05*m*(1-m);return d};
// 2) remesh: el campo de distancia se vuelve una malla uniforme de quads (surface nets)
const h0=.0205,O=[-.36,-.56,-.225],N=[38,52,23],idx=(i,j,k)=>i+(N[0]+1)*(j+(N[1]+1)*k),F=new Float32Array((N[0]+1)*(N[1]+1)*(N[2]+1));
for(let k=0;k<=N[2];k++)for(let j=0;j<=N[1];j++)for(let i=0;i<=N[0];i++)F[idx(i,j,k)]=sdf(O[0]+i*h0,O[1]+j*h0,O[2]+k*h0);
const vp=[],vi=new Int32Array(F.length).fill(-1),tri=[],qed=new Set(),qs=[];
for(let k=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++){let s=[0,0,0],n=0;const v=(a,b,c)=>F[idx(i+a,j+b,k+c)];for(let e=0;e<12;e++){const ax=e>>2,p=e&1,q=(e>>1)&1,A=[0,0,0],B=[0,0,0];A[(ax+1)%3]=B[(ax+1)%3]=p;A[(ax+2)%3]=B[(ax+2)%3]=q;B[ax]=1;const a=v(...A),b=v(...B);if(a<0!==b<0){const t=a/(a-b);for(let c=0;c<3;c++)s[c]+=A[c]+(B[c]-A[c])*t;n++}}
 if(n){vi[idx(i,j,k)]=vp.length/3;vp.push(O[0]+(i+s[0]/n)*h0,O[1]+(j+s[1]/n)*h0,O[2]+(k+s[2]/n)*h0)}}
for(let k=1;k<N[2];k++)for(let j=1;j<N[1];j++)for(let i=1;i<N[0];i++){const a=F[idx(i,j,k)]<0;for(let ax=0;ax<3;ax++){const d=[0,0,0];d[ax]=1;const b=F[idx(i+d[0],j+d[1],k+d[2])]<0;if(a===b)continue;const u=[0,0,0],w=[0,0,0];u[(ax+1)%3]=1;w[(ax+2)%3]=1;const q=[vi[idx(i-u[0]-w[0],j-u[1]-w[1],k-u[2]-w[2])],vi[idx(i-w[0],j-w[1],k-w[2])],vi[idx(i,j,k)],vi[idx(i-u[0],j-u[1],k-u[2])]];if(q.some(x=>x<0))continue;if(!a)q.reverse();tri.push(q[0],q[1],q[2],q[0],q[2],q[3]);qs.push(q);for(let e=0;e<4;e++){const m=Math.min(q[e],q[(e+1)%4]),M=Math.max(q[e],q[(e+1)%4]);qed.add(m*1e5+M)}}}
const NV=vp.length/3,nor=new Float32Array(NV*3);for(let i=0;i<NV;i++){const x=vp[i*3],y=vp[i*3+1],z=vp[i*3+2],e=.004,g=V(sdf(x+e,y,z)-sdf(x-e,y,z),sdf(x,y+e,z)-sdf(x,y-e,z),sdf(x,y,z+e)-sdf(x,y,z-e)).normalize();g.toArray(nor,i*3)}
const gb=new T.BufferGeometry();gb.setAttribute('position',new T.Float32BufferAttribute(vp,3));gb.setAttribute('normal',new T.BufferAttribute(nor,3));gb.setIndex(tri);
// 3) rig: esqueleto y pesos automáticos por distancia a cada hueso
const JN={pecho:[-.02,0],vientre:[-.09,-.15],cola:[-.235,-.43],cuello:[.05,.13],cabeza:[.11,.245]},FIN={pecho:[.05,.13],vientre:[-.235,-.43],cola:[-.38,-.8],cuello:[.11,.245],cabeza:[.29,.3]},PAD={vientre:'pecho',cola:'vientre',cuello:'pecho',cabeza:'cuello'},HU={},nomb=Object.keys(JN);
nomb.forEach(n=>{const b=new T.Bone(),p=PAD[n]?JN[PAD[n]]:[0,0];b.position.set(JN[n][0]-p[0],JN[n][1]-p[1],0);if(PAD[n])HU[PAD[n]].add(b);HU[n]=b});
{const si=new Uint16Array(NV*4),sw=new Float32Array(NV*4);for(let i=0;i<NV;i++){const x=vp[i*3],y=vp[i*3+1],z=vp[i*3+2];const w=nomb.map((n,q)=>{const[a,b]=JN[n],[c,d]=FIN[n],h=cl(((x-a)*(c-a)+(y-b)*(d-b))/((c-a)**2+(d-b)**2));return[q,1/(Math.hypot(x-a-(c-a)*h,y-b-(d-b)*h,z*.35)**4+1e-6)]}).sort((a,b)=>b[1]-a[1]).slice(0,4),t=w.reduce((s,e)=>s+e[1],0);w.forEach((e,c)=>{si[i*4+c]=e[0];sw[i*4+c]=e[1]/t})}gb.setAttribute('skinIndex',new T.BufferAttribute(si,4));gb.setAttribute('skinWeight',new T.BufferAttribute(sw,4))}
// 4) blend shapes del cuerpo: 0 pecho inflado, 1 cresta (asombro)
{const A=new Float32Array(NV*3),B=new Float32Array(NV*3);for(let i=0;i<NV;i++){const x=vp[i*3],y=vp[i*3+1],z=vp[i*3+2],a=Math.exp(-((x-.06)**2+(y-.02)**2+z*z*.4)/.018)*.075,b=Math.exp(-((x-.07)**2+(y-.42)**2+z*z*3)/.007)*.085;for(let c=0;c<3;c++)A[i*3+c]=nor[i*3+c]*a;B[i*3]=-b*.55;B[i*3+1]=b}
 gb.morphAttributes.position=[new T.BufferAttribute(A,3),new T.BufferAttribute(B,3)];gb.morphTargetsRelative=true}
// 5) plumaje procedural: escamas + iridiscencia según el ángulo de vista. uB/uF: barrido blockout -> malla -> final
const uB={value:2},uFi={value:2},uV={value:0},uT={value:0};
const BARR=`uniform float uB,uFi;float eje(vec3 p){return clamp((p.y+.82)/1.3,0.,1.);}`;
const CLAY=`if(sj>uFi){diffuseColor.rgb=vec3(.60,.63,.62);roughnessFactor=.9;diffuseColor.a=1.;}float bo=smoothstep(.035,0.,abs(sj-uFi));`;
const PLUMA=`float sj=eje(vB);if(sj>uB)discard;
 float ejeS=dot(vB.xy,vec2(.53,.848)),an=atan(vB.z,dot(vB.xy-vec2(-.03,-.02),vec2(.848,-.53))-ejeS*.02);
 float fr=ejeS*34.;float f0=floor(fr);vec2 ce=vec2((an*4.2+mod(f0,2.)*.5),fract(fr));float cx=abs(fract(ce.x)-.5)*2.;float es=smoothstep(1.05,.2,length(vec2(cx*.9,1.-ce.y)));
 float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float ru=fbm(vB*22.);
 vec3 dorso=mix(vec3(.0,.42,.26),vec3(.05,.78,.38),nv);dorso=mix(vec3(.0,.35,.52),dorso,smoothstep(.12,.6,nv+ru*.2));
 vec3 viol=mix(vec3(.16,.06,.62),vec3(.42,.12,.86),nv);
 float ven=smoothstep(.35,.95,cos(an))*smoothstep(-.42,-.24,ejeS)*smoothstep(.12,-.02,ejeS);
 float oido=smoothstep(.085,.045,length((vB.xy-vec2(.105,.285))*vec2(.75,1.3)))*smoothstep(.05,.085,abs(vB.z));
 float gola=smoothstep(.3,.9,cos(an))*smoothstep(.05,.14,ejeS)*smoothstep(.36,.26,ejeS);
 vec3 col=mix(dorso,viol,clamp(max(ven,oido),0.,1.));col=mix(col,mix(vec3(.02,.55,.62),vec3(.25,.95,.75),pow(nv,2.)),gola*.8);col=mix(col,vec3(.02,.05,.06),smoothstep(.225,.275,vB.x)*.75);
 diffuseColor.rgb=col*mix(.5,1.22,es)*(.85+ru*.3);roughnessFactor=mix(.55,.3,es);${CLAY}`;
const BORDE=`outgoingLight+=vec3(.6,.95,.78)*bo*.9*step(uFi,1.6);`;
function pluma(o){const m=sss(new T.MeshStandardMaterial({roughness:.4,...o.m}),{tinte:o.tinte,paso:o.paso,brillo:o.brillo,env:.45,pot:2.5,vars:BARR,color:o.color,u:{uB,uFi}});const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',BORDE+'\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>o.k;return m}
const ave=new T.Group(),mod=new T.Group();ave.add(mod);S.add(ave);ave.rotation.order='YZX';
const cuerpo=new T.SkinnedMesh(gb,pluma({k:'cuerpo',tinte:'#5dffb4',paso:.18,brillo:.35,color:PLUMA,m:{}}));cuerpo.frustumCulled=false;cuerpo.castShadow=cuerpo.receiveShadow=true;mod.add(cuerpo);cuerpo.add(HU.pecho);cuerpo.updateMatrixWorld(true);cuerpo.bind(new T.Skeleton(nomb.map(n=>HU[n])));
const enHueso=(n,o,x=0,y=0,z=0)=>{o.position.set(x-JN[n][0],y-JN[n][1],z);HU[n].add(o);return o};
// pico con blend shape de apertura
const oscuro=(c,r=.35)=>{const m=new T.MeshStandardMaterial({color:c,roughness:r});return m};
const picoG=s=>{const p=[];for(let i=0;i<=16;i++)p.push(new T.Vector2(lerp(.0205,.0035,Math.pow(i/16,.75)),i/16*.36));const g=new T.LatheGeometry(p,14);g.rotateZ(-PI/2);const q=g.attributes.position,d=new Float32Array(q.count*3);for(let i=0;i<q.count;i++){const x=q.getX(i);q.setY(i,q.getY(i)*.55+s*.0045-x*x*.12);d[i*3+1]=s*x*(s>0?.07:.2)}g.computeVertexNormals();g.morphAttributes.position=[new T.BufferAttribute(d,3)];g.morphTargetsRelative=true;return g};
const picos=[1,-1].map(s=>{const m=enHueso('cabeza',new T.Mesh(picoG(s),oscuro('#1b2022',.3)),.262,.293);m.castShadow=true;return m});
// ojos y párpados (blend shape de parpadeo)
const parp=[];for(const s of[-1,1]){const o=enHueso('cabeza',new T.Group(),.198,.324,s*.097);o.add(new T.Mesh(new T.SphereGeometry(.0305,28,20),oscuro('#0a0c0d',.08)));for(const[x,y,r]of[[.009,.012,.0085],[-.008,-.008,.004]]){const b=new T.Mesh(new T.SphereGeometry(r,12,10),new T.MeshBasicMaterial({color:'#ffffff'}));b.position.set(x,y,s*.0265);o.add(b)}
 const g=new T.SphereGeometry(.0335,28,18),p=g.attributes.position,d=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const v=V(p.getX(i),p.getY(i),p.getZ(i)),th=Math.acos(cl((v.y/.0335+1)/2)*2-1),ph=Math.atan2(v.z,v.x),q=th*.27;const a=[Math.sin(q)*Math.cos(ph)*.0335,Math.cos(q)*.0335,Math.sin(q)*Math.sin(ph)*.0335];p.setXYZ(i,...a);d[i*3]=v.x-a[0];d[i*3+1]=v.y-a[1];d[i*3+2]=v.z-a[2]}g.computeVertexNormals();g.morphAttributes.position=[new T.BufferAttribute(d,3)];g.morphTargetsRelative=true;const m=new T.Mesh(g,oscuro('#0f6b48',.5));o.add(m);parp.push(m);
 const an=new T.Mesh(new T.TorusGeometry(.0315,.003,10,30),oscuro('#9fc9b4',.7));an.position.z=s*.006;o.add(an);an.scale.set(1.08,1.08,1)}
// plumas largas: ala (3 huesos) y cola
const COLP=(a,b)=>`float sj=eje(vB*vec3(0.)+vec3(0.,uAlt,0.));if(sj>uB)discard;float nv=abs(dot(normal,normalize(vViewPosition)));float ba=.5+.5*sin(vUv.y*150.+abs(vUv.x-.5)*26.);float ra=smoothstep(.07,.02,abs(vUv.x-.5));
 vec3 col=mix(${a},${b},smoothstep(.1,.9,vUv.y+(1.-nv)*.5));diffuseColor.rgb=col*mix(.78,1.12,ba)*(1.-.45*ra);gros=mix(1.15,.55,ra)*mix(.75,1.15,ba);${CLAY}`;
function pluG(len,an,seg=10){const g=new T.PlaneGeometry(1,1,4,seg),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getY(i)+.5,x=p.getX(i);const w=an*Math.pow(Math.sin(PI*Math.min(1,v*.86+.09)),.55);p.setXYZ(i,x*w,v*len,-Math.abs(x)*w*.18-v*v*len*.05)}return g}
function juntar(gs){const P=[],U=[],I=[];let o=0;for(const g of gs){P.push(...g.attributes.position.array);U.push(...g.attributes.uv.array);I.push(...[...g.index.array].map(i=>i+o));o+=g.attributes.position.count}const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(P,3));r.setAttribute('uv',new T.Float32BufferAttribute(U,2));r.setIndex(I);r.computeVertexNormals();return r}
const conUv=(m,alt)=>{const f=m.onBeforeCompile;m.defines={...m.defines,USE_UV:''};m.onBeforeCompile=s=>{f(s);s.uniforms.uAlt={value:alt};s.fragmentShader=s.fragmentShader.replace('uniform vec3 uTin;','uniform vec3 uTin;uniform float uAlt;')};return m};
{const gs=[-2,-1,0,1,2].map(i=>{const g=pluG(.37-Math.abs(i)*.025,.085);g.rotateX(PI);g.rotateZ(0);g.rotateY(PI/2);g.rotateX(i*.17);g.translate(0,-Math.abs(i)*.002,i*.006);g.rotateZ(-.36);return g});
 const c=enHueso('cola',new T.Mesh(juntar(gs),conUv(pluma({k:'cola',tinte:'#6fd8ff',paso:.7,brillo:.6,color:COLP('vec3(.02,.36,.4)','vec3(.06,.12,.42)'),m:{side:T.DoubleSide}}),-.6)),-.245,-.435);c.castShadow=true}
function alaG(){const gs=[];for(let i=0;i<10;i++){const q=i/9,g=pluG(lerp(.24,.56,Math.pow(q,.8)),lerp(.085,.062,q),12);g.rotateX(PI/2);/* largo en +z */g.rotateY(-lerp(1.25,.12,Math.pow(q,.85)));g.translate(lerp(-.015,.03,q),i*.0012,lerp(.03,.22,q));gs.push(g)}for(let i=0;i<8;i++){const q=i/7,g=pluG(lerp(.12,.17,q),.06,6);g.rotateX(PI/2);g.rotateY(-lerp(1.3,.25,q));g.translate(lerp(0,.035,q),.012,lerp(.0,.2,q));gs.push(g)}
 const g=juntar(gs),p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){const q=cl(p.getZ(i)/.72)*2.999,a=Math.floor(q),f=q-a;si[i*4]=a;si[i*4+1]=Math.min(3,a+1);sw[i*4]=1-f;sw[i*4+1]=f}g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4));return g}
const AG=alaG(),alas=[];
for(const s of[1,-1])for(let e=0;e<3;e++){const m=conUv(pluma({k:'ala'+e,tinte:'#a8ffe0',paso:1.25,brillo:.9,color:COLP('vec3(.02,.44,.32)','vec3(.13,.24,.34)')+(e?`diffuseColor.a=${[0,.34,.17][e]};`:''),m:{side:T.DoubleSide,transparent:!!e,depthWrite:!e}}),.05);
 const G=new T.Group();G.position.set(.0-JN.pecho[0],.085-JN.pecho[1],s*.095);G.scale.z=s;HU.pecho.add(G);const b=[0,1,2,3].map(()=>new T.Bone());b.forEach((o,i)=>{if(i){o.position.z=.24;b[i-1].add(o)}});const k=new T.SkinnedMesh(AG,m);k.frustumCulled=false;k.castShadow=!e;G.add(k);G.add(b[0]);G.updateMatrixWorld(true);k.bind(new T.Skeleton(b),new T.Matrix4());k.bindMode='detached';alas.push({s,e,b,G,k})}
alas.forEach(a=>{const z=a.b.map((_,i)=>new T.Matrix4().makeTranslation(0,0,-.24*i));a.k.skeleton.boneInverses=z;a.k.bindMode='attached';a.k.bindMatrix.identity();a.k.bindMatrixInverse.identity()});
// etapas visibles: volúmenes del blockout, malla de quads y huesos
const arc=new T.MeshStandardMaterial({color:'#aab2ae',roughness:.95});arc.onBeforeCompile=s=>{s.uniforms.uB=uB;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float eje;varying float vE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvE=eje;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vE;uniform float uB;').replace('#include <opaque_fragment>','if(vE<uB)discard;outgoingLight+=vec3(.6,.95,.78)*smoothstep(.05,0.,vE-uB)*step(.01,uB);\n#include <opaque_fragment>')};
const blk=new T.Group();mod.add(blk);const vol=(g,x,y,z,rx=0,rz=0)=>{g.rotateX(rx);g.rotateZ(rz);g.translate(x,y,z);const p=g.attributes.position,e=new Float32Array(p.count);for(let i=0;i<p.count;i++)e[i]=cl((p.getY(i)+.82)/1.3);g.setAttribute('eje',new T.BufferAttribute(e,1));const m=new T.Mesh(g,arc);m.castShadow=true;blk.add(m);const l=new T.LineSegments(new T.EdgesGeometry(g,20),new T.LineBasicMaterial({color:'#4d5956'}));return m};
arc.flatShading=true;vol(new T.IcosahedronGeometry(.18,1),-.04,-.04,0);vol(new T.IcosahedronGeometry(.145,1),-.13,-.22,0);vol(new T.IcosahedronGeometry(.14,1),.14,.29,0);vol(new T.CylinderGeometry(.06,.1,.2,8),.05,.13,0,0,-.5);vol(new T.ConeGeometry(.026,.36,6),.44,.285,0,0,-PI/2);vol(new T.BoxGeometry(.02,.4,.16),-.32,-.6,0,0,-.36);for(const s of[-1,1])vol(new T.BoxGeometry(.24,.02,.56),-.05,.13,s*.38,-s*.45);
const la=[];for(const e of qed){la.push(Math.floor(e/1e5),e%1e5)}const lg=new T.BufferGeometry();{const p=new Float32Array(NV*3);for(let i=0;i<NV*3;i++)p[i]=vp[i]+nor[i]*.0025;lg.setAttribute('position',new T.BufferAttribute(p,3));lg.setIndex(la)}
const lm=new T.ShaderMaterial({uniforms:{uB,uFi},transparent:true,vertexShader:'varying float s;void main(){s=clamp((position.y+.82)/1.3,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float s;uniform float uB,uFi;void main(){if(s>uB||s<uFi)discard;gl_FragColor=vec4(.04,.36,.25,.95);}'});const alam=new T.LineSegments(lg,lm);mod.add(alam);
const hg=new T.Group();mod.add(hg);const hm=new T.MeshBasicMaterial({color:'#ffcf6b',depthTest:false,transparent:true}),hmo=new T.MeshBasicMaterial({color:'#ff7a3c',depthTest:false,transparent:true});
const hueso=(a,b,p)=>{const L=a.distanceTo(b),g=new T.ConeGeometry(L*.13,L*.82,4),m=new T.Mesh(g,hm);m.position.copy(a).lerp(b,.59);m.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());m.renderOrder=9;p.add(m);const o=new T.Mesh(new T.SphereGeometry(.019,12,10),hmo);o.position.copy(a);o.renderOrder=10;p.add(o)};
nomb.forEach(n=>{const g=new T.Group();HU[n].add(g);hueso(V(0,0),V(FIN[n][0]-JN[n][0],FIN[n][1]-JN[n][1]),g);hg.userData[n]=g});
const hAla=[];alas.filter(a=>!a.e).forEach(a=>a.b.forEach((b,i)=>{if(i<3){const g=new T.Group();b.add(g);hueso(V(0,0),V(0,0,.24),g);hAla.push(g)}}));
/* pose del ave: x,y en px de pantalla, tam en px, giro 0 = mira a la derecha, -PI = a la izquierda */
function posar(t,o){uB.value=o.uB;uFi.value=o.uF;const rig=o.rig;
 ave.scale.setScalar(o.tam*1.08);ave.rotation.set(o.ala||0,o.giro,o.cab||0);
 const ciclo=(d)=>{const w=t*o.vel*2*PI-d;return[Math.sin(w),Math.cos(w)]};
 alas.forEach(a=>{const[s,c]=ciclo(a.e*.42);const amp=o.amp;a.k.visible=o.uB>.55&&(a.e===0||(o.uF>1.2&&amp>.5));a.b[0].rotation.set(-(.38+s*.92*amp),.12+c*.4*amp,0);for(let i=1;i<4;i++)a.b[i].rotation.set(c*.2*amp+.05,-.07,0)});
 HU.pecho.rotation.z=Math.sin(t*3.1)*.03;HU.vientre.rotation.z=Math.sin(t*3.1-.6)*.06+(o.col||0)*.5;HU.cola.rotation.z=Math.sin(t*3.1-1.1)*.13+(o.col||0);HU.cola.rotation.x=Math.sin(t*2.3)*.12;
 HU.cuello.rotation.set(0,(o.mira||0)*.4,(o.incl||0)*.45);HU.cabeza.rotation.set(0,(o.mira||0)*.6,(o.incl||0)*.55);
 cuerpo.morphTargetInfluences[0]=o.pecho||0;cuerpo.morphTargetInfluences[1]=o.cresta||0;parp.forEach(p=>{p.morphTargetInfluences[0]=o.parp||0});picos.forEach(p=>p.morphTargetInfluences[0]=o.pico||0);
 const fin=o.uB>.92;picos.forEach(p=>p.visible=fin);parp.forEach(p=>p.parent.visible=fin);blk.visible=o.uB<1;alam.visible=o.uB>0&&o.uF<1;
 hm.opacity=hmo.opacity=rig;nomb.forEach(n=>hg.userData[n].visible=rig>.01);hAla.forEach(g=>g.visible=rig>.01)}


/* lienzo del tamaño justo para el ave; solo cambia de resolución por escalones */
const PASOS=[180,260,380,560,820,1200];let lado=0;
export function colibri(t,o){const b=PASOS.find(p=>p>=o.tam*2.25)||1200;if(b!==lado){lado=b;R.setSize(b,b,true);C.fov=2*Math.atan(b/2/2300)*180/PI;C.updateProjectionMatrix()}
 cv.style.transform=`translate3d(${(o.x-b/2).toFixed(1)}px,${(o.y-b/2).toFixed(1)}px,0)`;posar(t,o);R.render(S,C)}
export const ver=s=>{cv.style.display=s?'block':'none'};
