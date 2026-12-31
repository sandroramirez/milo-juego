// Cara y respiración: la piel se mueve en la tarjeta gráfica (cejas, comisuras, belfos, trufa, costillas y panza).
// Medidas en metros sobre el modelo en reposo: x lado, y arriba, z adelante.
import * as THREE from 'three';
const MILO = { ci: [.0165, .3415, .3185, .0090, .0048], ce: [.0330, .3350, .3070, .0085, .0036], ojo: [.3265, .3345], la: [.0265, .2800, .3310, .0125, .0052], be: [.0150, .2780, .3750, .0130, .0016], na: [0, .2885, .4130, .0130, .0016],
  eje: [-.12, .08, .168], co: [.045, .085, .105, .145, .0030], pa: [-.115, .062, .215, .160, .0026] };
const TYR = { ci: [.0340, .6920, .5060, .0190, .0140], ce: [.0680, .6830, .4920, .0165, .0055], ojo: [.6670, .6830], la: [.0690, .5800, .4800, .0240, .0100], be: [.0560, .5620, .5480, .0270, .0070], na: [0, .6225, .6290, .0250, .0028],
  eje: [-.18, .12, .420], co: [.045, .150, .270, .350, .0068], pa: [-.150, .110, .500, .400, .0058] };
const f = v => v.toFixed(5), v3 = a => `vec3(${f(a[0])},${f(a[1])},${f(a[2])})`;
export const nuevos = () => ({ uCI: { value: new THREE.Vector2() }, uCE: { value: new THREE.Vector2() }, uLabio: { value: new THREE.Vector2() }, uBelfo: { value: new THREE.Vector2() }, uNariz: { value: new THREE.Vector2() }, uAire: { value: new THREE.Vector2() }, uPiel: { value: new THREE.Vector2() }, uLengua: { value: 0 } });
export function gestos(s, u, escala) {
  const D = escala > 1 ? TYR : MILO; Object.assign(s.uniforms, u);
  // bulto(): empuja la piel alrededor de un punto y corrige la normal, para que se marquen el pliegue y la sombra
  const G = `uniform vec2 uCI,uCE,uLabio,uBelfo,uNariz,uAire,uPiel;
void bulto(vec3 q,vec3 c,float r,vec3 d,float m,inout vec3 o,inout vec3 n){vec3 e=q-c;float g=exp(-dot(e,e)/(r*r))*m;o+=d*g;n+=e*(2.*g/(r*r))*dot(d,n);}
void gesto(vec3 p,inout vec3 o,inout vec3 n){
float l=smoothstep(-.004,.004,p.x),a=p.x<0.?-1.:1.;vec3 q=vec3(abs(p.x),p.yz);
if(p.z>${f(D.la[2] - D.la[3] * 2.6)}){
float ci=mix(uCI.y,uCI.x,l),ce=mix(uCE.y,uCE.x,l),la=mix(uLabio.y,uLabio.x,l),ar=smoothstep(${f(D.ojo[0])},${f(D.ojo[1])},p.y);vec3 k=vec3(0.),m=vec3(a*n.x,n.yz);
bulto(q,${v3(D.ci)},${f(D.ci[3])},vec3(-.18,.92,.30)*${f(D.ci[4])},ci*ar,k,m);
bulto(q,${v3(D.ce)},${f(D.ce[3])},vec3(.10,.95,.12)*${f(D.ce[4])},ce*ar,k,m);
bulto(q,${v3(D.la)},${f(D.la[3])},vec3(.22,.50,-.84)*${f(D.la[4])},la,k,m);
bulto(q,${v3(D.be)},${f(D.be[3])},vec3(.25,uBelfo.x,uBelfo.y*.4)*${f(D.be[4])},1.,k,m);
bulto(p,${v3(D.na)},${f(D.na[3])},vec3(uNariz.x,uNariz.y,0.)*${f(D.na[4])},1.,k,m);
o+=vec3(a*k.x,k.yz);n=normalize(vec3(a*m.x,m.yz));}
else{
float c=(p.z-${f(D.co[0])})/${f(D.co[1])},b=(p.z-(${f(D.pa[0])}))/${f(D.pa[1])};
float cm=exp(-c*c)*smoothstep(${f(D.co[2])},${f(D.co[3])},p.y)*(.35+.65*abs(n.x)),pm=exp(-b*b)*(1.-smoothstep(${f(D.pa[3])},${f(D.pa[2])},p.y))*(.25+.75*max(abs(n.x),-n.y));
o+=n*(cm*uAire.x*${f(D.co[4])}+pm*uAire.y*${f(D.pa[4])});
if(uPiel.x!=0.||uPiel.y!=0.){float g=mix(uPiel.y,uPiel.x,smoothstep(${f(D.eje[0])},${f(D.eje[1])},p.z))*smoothstep(${f(D.co[2])},${f(D.co[3])},p.y);o+=vec3(${f(D.eje[2])}-p.y,p.x,0.)*g;}}
}
`;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + G)
    .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 oGesto=vec3(0.);gesto(position,oGesto,objectNormal);')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=oGesto;');
}
