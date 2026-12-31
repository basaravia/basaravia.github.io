// Ruido procedural y dispersión de luz bajo la superficie, compartidos por el anaquel y el colibrí
import * as T from './vendor/three.module.min.js';
export const RUIDO=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.1)*.28+n3(p*4.3)*.17;}`;
/* Luz que envuelve + luz que atraviesa desde atrás */
export function sss(m,{tinte='#ffffff',paso=.5,brillo=.6,env=.35,pot=3,luz='D',vars='',color='',vert='',vdecl='',u={}}){
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uTin:{value:new T.Color(tinte)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;'+vdecl).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;'+vert);
  const L=luz==='D'?'vec3 sL=directionalLights[0].direction;vec3 sC=directionalLights[0].color;':`vec3 sD=pointLights[5].position-geometryPosition;vec3 sL=normalize(sD);vec3 sC=pointLights[5].color*2.2/max(1.,dot(sD,sD));`;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;uniform vec3 uTin;float gros=1.;'+RUIDO+vars)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+color)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {${L}float nl=dot(normal,sL);float wr=max(0.,(nl+${env.toFixed(2)})/(1.+${env.toFixed(2)}))-max(0.,nl);
   float at=max(0.,-nl)*${paso.toFixed(2)};float tr=pow(clamp(dot(geometryViewDir,-normalize(sL+normal*.25)),0.,1.),${pot.toFixed(1)})*${brillo.toFixed(2)};
   reflectedLight.directDiffuse+=sC*RECIPROCAL_PI*diffuseColor.rgb*uTin*(wr*.8+(at+tr)*gros);}`)};
 m.customProgramCacheKey=()=>luz+paso+brillo+env+pot+color.length+vert.length;return m}

