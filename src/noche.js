// La noche: vuelve a iluminar la imagen del jardín con luna y luces cálidas, sin una sola luz real, y dibuja luciérnagas, faroles y velas.
import * as THREE from 'three';
const NL = 14, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Noche {
  constructor(R, movil) {
    this.R = R; this.movil = movil; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.esc = new THREE.Scene(); this.T = { value: 0 }; this.prof = { value: null }; this.res = { value: new THREE.Vector2(4, 4) }; this.plano = { value: new THREE.Vector2(.03, 30) }; this.px = { value: 1 };
    this.luces = Array.from({ length: NL }, () => ({ p: V(0, -50, 0), r: 1, c: new THREE.Color(1, .6, .25), k: 0, m: 0 }));
    const L = this.uL = { value: this.luces.map(() => new THREE.Vector4()) }, C = this.uC = { value: this.luces.map(() => V()) };
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, prof: this.prof, inv: { value: new THREE.Matrix4() }, ojo: { value: V() }, L, C, T: this.T, luna: { value: 1 }, px: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D t,prof;uniform mat4 inv;uniform vec3 ojo;uniform vec4 L[${NL}];uniform vec3 C[${NL}];uniform float T,luna;uniform vec2 px;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      vec3 mundo(vec2 q){vec4 a=inv*vec4(q*2.-1.,texture2D(prof,q).r*2.-1.,1.);return a.xyz/a.w;}
      vec3 cielo(vec3 n){float h=max(n.y,0.);vec3 c=mix(vec3(.075,.085,.17),vec3(.012,.022,.075),smoothstep(0.,.55,h));c+=vec3(.10,.055,.05)*exp(-h*9.);
        vec2 s=vec2(atan(n.z,n.x),asin(clamp(n.y,-1.,1.)))*vec2(cos(asin(clamp(n.y,-1.,1.)))*.0+1.,1.);float ban=exp(-pow((n.y-.62-.35*n.x)*2.6,2.))*(.35+.65*rn(s*5.));c+=vec3(.05,.05,.10)*ban*rn(s*17.);
        for(int k=0;k<2;k++){float e=k==0?46.:92.;vec2 g=s*e,i=floor(g);float a=h2(i+float(k)*7.);if(a>.90){vec2 d=fract(g)-.5-(vec2(h2(i+3.),h2(i+5.))-.5)*.6;float w=.55+.45*sin(T*(1.+3.*h2(i+9.))+a*90.);c+=mix(vec3(1.,.86,.68),vec3(.72,.84,1.),h2(i+1.))*exp(-dot(d,d)*150.)*(a-.90)*7.*w*(k==0?1.3:.6)*smoothstep(.95,.55,exp(-dot((n.xy-vec2(0.,.40))*vec2(1.1,3.2),(n.xy-vec2(0.,.40))*vec2(1.1,3.2))));}}
        vec3 M=normalize(vec3(-.80,.62,.75));float m=dot(n,M);c+=vec3(.55,.62,.80)*(pow(max(m,0.),220.)*.35+pow(max(m,0.),14.)*.06);if(m>.9986){vec2 q=(n.xy-M.xy)*30.;c=vec3(1.5,1.46,1.30)*(.72+.28*rn(q*2.+4.))*smoothstep(.9986,.9989,m);}
        float a=atan(n.z,n.x),b=.05+.07*rn(vec2(a*7.,2.))+.03*rn(vec2(a*34.,4.))+.012*rn(vec2(a*120.,1.));return mix(vec3(.010,.016,.028),c,smoothstep(b-.006,b+.006,n.y));}
      void main(){vec3 c=texture2D(t,u).rgb;float z=texture2D(prof,u).r;vec3 w=mundo(u),v=normalize(w-ojo);
        if(z>.99999){gl_FragColor=vec4(cielo(v),1.);return;}
        vec3 a=mundo(u+vec2(px.x,0.)),b=mundo(u-vec2(px.x,0.)),d=mundo(u+vec2(0.,px.y)),e=mundo(u-vec2(0.,px.y));vec3 X=length(a-w)<length(w-b)?a-w:w-b,Y=length(d-w)<length(w-e)?d-w:w-e;vec3 n=cross(X,Y);n/=max(length(n),1e-9);
        float l=dot(c,vec3(.3,.59,.11));vec3 al=c/(.42+.75*l);al=mix(vec3(l/(.42+.75*l)),al,.72);al*=vec3(1.04,.94,1.06);al=max(al,0.);
        vec3 s=mix(vec3(l/(.42+.75*l)),al,.45)*vec3(.055,.085,.185)*luna*(.75+.35*n.y);
        for(int i=0;i<${NL};i++){vec3 q=L[i].xyz-w;float r=length(q),f=max(0.,1.-r/L[i].w);f*=f;float k=.42+.58*max(0.,dot(n,q/max(r,.001)));s+=al*C[i]*f*k*(.35+.65*smoothstep(.0,.5,l+.15));}
        float D=length(w-ojo);s=mix(s,vec3(.030,.042,.085),1.-exp(-max(0.,D-2.)*.045));gl_FragColor=vec4(s,1.);}` });
    this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); this.q.frustumCulled = false; this.e = new THREE.Scene(); this.e.add(this.q); this.o = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.puntos();
  }
  // un programa para todo lo que brilla: a = casa y fase; b = destino y turno; c = color y tamaño; d = tipo
  puntos() {
    this.k = { value: 0 }; this.act = { value: 0 }; this.milo = { value: V(0, -9, 0) }; this.gala = { value: 0 }; this.ap = { value: 1 };
    const cab = `varying vec4 o;varying float zz;uniform float px;`, frag = `varying vec4 o;varying float zz;uniform sampler2D prof;uniform vec2 res,plano;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.||o.a<.004)discard;float z=texture2D(prof,gl_FragCoord.xy/res).r;float e=plano.x*plano.y/(plano.y-z*(plano.y-plano.x));float v=clamp((e-zz+.05)*14.,0.,1.);float n=exp(-d*d*42.),h=pow(1.-d,2.6);gl_FragColor=vec4((mix(o.rgb,vec3(1.,.93,.66),.45)*n*5.5+o.rgb*h*.60)*o.a*v,1.);}`;
    const mat = vs => new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { T: this.T, prof: this.prof, res: this.res, plano: this.plano, px: this.px, k: this.k, act: this.act, milo: this.milo, gala: this.gala, ap: this.ap }, vertexShader: vs, fragmentShader: frag });
    this.mF = mat(`${cab}attribute vec4 a,b;attribute vec3 c;uniform float T,k,act,gala,ap;uniform vec3 milo;void main(){float f=a.w*6.283,g=fract(a.w*7.31);
      vec3 p=a.xyz+vec3(sin(T*.43+f)*.30+sin(T*1.1+f*3.)*.07,sin(T*.61+f*2.)*.11+.05*sin(T*1.7+f),cos(T*.37+f*1.7)*.30+sin(T*.9+f*5.)*.07);
      vec3 q=p-milo;float r=length(q);p+=q/max(r,.01)*.42*exp(-r*r*7.);p.y=max(p.y,.06);
      float bl=pow(.5+.5*sin(T*(1.1+g*1.3)+f*9.),2.6);float en=smoothstep(c.z,c.z+.06,act);float e=0.;
      if(b.w>=0.){float t=clamp((k-b.w*.42)/.58,0.,1.);e=t*t*(3.-2.*t);float s=sin(3.14159*t),an=f+T*.25+t*7.5;vec3 m=mix(p,b.xyz,e);m+=vec3(cos(an),.35*sin(an*1.3),sin(an))*s*(.55+.9*g)*vec3(1.,1.,.8);m.y+=s*.35;p=m+vec3(sin(T*1.3+f),cos(T*1.1+f*2.),0.)*.010*e;en=max(en,smoothstep(0.,.10,t));bl=mix(bl,.70+.30*sin(T*2.1+f*7.),smoothstep(.0,.35,t));}
      vec3 co=mix(mix(vec3(.72,1.,.26),vec3(1.,.86,.26),g*.8),vec3(1.,.64,.16),e);
      vec4 v=viewMatrix*vec4(p,1.);zz=-v.z;gl_Position=projectionMatrix*v;gl_PointSize=min(px*c.x*mix(1.,1.0,e)/max(.25,-v.z),220.);o=vec4(co,bl*en*c.y*ap*(1.+gala*e*.55));}`);
    this.mP = mat(`${cab}attribute vec4 a,c;attribute float s;uniform float T;void main(){vec4 v=viewMatrix*vec4(a.xyz,1.);zz=-v.z;gl_Position=projectionMatrix*v;gl_PointSize=min(px*s/max(.25,-v.z),300.);float f=a.w*6.283;o=vec4(c.rgb,c.a*(.90+.07*sin(T*7.+f*3.)+.05*sin(T*13.+f*7.)));}`);
    // faroles, velas, galletitas y ojos: se actualizan a mano
    const N = this.nP = 380, g = this.gP = new THREE.BufferGeometry(); this.P = []; for (const [n, k] of [['a', 4], ['c', 4], ['s', 1]]) g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(N * k), k)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = new THREE.Points(g, this.mP); p.frustumCulled = false; this.esc.add(p);
  }
  // luz pequeña: devuelve su ficha para moverla o apagarla
  punto(p, color = [1, .62, .24], s = 90, k = 0) { const q = { p: p.clone(), c: color, s, k, m: k, f: Math.random(), v: 4 }; this.P.push(q); return q; }
  luciernagas(casas, destinos) {
    const N = casas.length, g = new THREE.BufferGeometry(), a = new Float32Array(N * 4), b = new Float32Array(N * 4), c = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const h = casas[i], d = destinos[i]; a.set([h.x, h.y, h.z, (i * .61803) % 1], i * 4); b.set(d ? [d.x, d.y, d.z, d.w] : [0, 0, 0, -1], i * 4); c.set([d ? 104 : 66, 1.05, i / N * .92], i * 3); }
    g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('b', new THREE.BufferAttribute(b, 4)); g.setAttribute('c', new THREE.BufferAttribute(c, 3)); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); const p = this.lf = new THREE.Points(g, this.mF); p.frustumCulled = false; this.esc.add(p);
  }
  actualizar(dt, t) {
    this.T.value = t; const g = this.gP, A = g.attributes.a.array, C = g.attributes.c.array, S = g.attributes.s.array; this.P.forEach((q, i) => { if (i >= this.nP) return; q.k += (q.m - q.k) * (1 - Math.exp(-q.v * dt)); A.set([q.p.x, q.p.y, q.p.z, q.f], i * 4); C.set([...q.c, q.k], i * 4); S[i] = q.s; }); g.setDrawRange(0, Math.min(this.nP, this.P.length)); for (const n of ['a', 'c', 's']) g.attributes[n].needsUpdate = true;
    this.luces.forEach((l, i) => { l.k += (l.m - l.k) * (1 - Math.exp(-2.6 * dt)); const f = l.vela ? .93 + .07 * Math.sin(t * 9 + i * 3) * Math.sin(t * 5.3 + i) : 1; this.uL.value[i].set(l.p.x, l.p.y, l.p.z, l.r); this.uC.value[i].set(l.c.r, l.c.g, l.c.b).multiplyScalar(l.k * f); });
  }
  dibuja(a, cam) {
    const R = this.R, u = this.m.uniforms; if (this.rt.width !== a.width || this.rt.height !== a.height) this.rt.setSize(a.width, a.height); this.prof.value = a.depthTexture; this.res.value.set(a.width, a.height); this.plano.value.set(cam.near, cam.far); this.px.value = a.height / 900 * 46 / cam.fov * (cam.fov > 60 ? 1.25 : 1); u.t.value = a.texture; u.px.value.set(1 / a.width, 1 / a.height); u.ojo.value.copy(cam.position); u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse);
    R.setRenderTarget(this.rt); R.render(this.e, this.o); const c = R.autoClear; R.autoClear = false; R.render(this.esc, cam); R.autoClear = c; return this.rt.texture;
  }
}
