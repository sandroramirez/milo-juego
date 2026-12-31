// Acabado de imagen: resplandor suave, viñeta, color y grano. Se apaga solo si el equipo va justo.
import * as THREE from 'three';
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Acabado {
  constructor(R, movil) {
    this.R = R; this.activo = true; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.e = new THREE.Scene(); this.e.add(this.q);
    const o = { type: THREE.HalfFloatType, depthBuffer: false }; this.a = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: movil ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4) }); this.enfoque = 3; this.desenfoque = 0; this.b = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, o));
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;' + fs, uniforms: { t: { value: null }, ...u }, depthTest: false, depthWrite: false, toneMapped: false });
    this.brillo = M('uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=0;x<2;x++)for(int y=0;y<2;y++)c+=min(texture2D(t,u+px*(vec2(x,y)*2.-1.)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.85,1.9,l),1.);}', { px: { value: new THREE.Vector2() } });
    this.borra = M('uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+d*1.385).rgb+texture2D(t,u-d*1.385).rgb)*.316;c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { d: { value: new THREE.Vector2() } });
    this.fin = new THREE.ShaderMaterial({ vertexShader: vs, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, b1: { value: null }, b2: { value: null }, k: { value: .5 }, h: { value: 0 }, destello: { value: 0 }, tarde: { value: 0 }, prof: { value: null }, cerca: { value: .03 }, lejos: { value: 30 }, enf: { value: 3 }, des: { value: 0 }, asp: { value: 1 } }, fragmentShader: `varying vec2 u;uniform sampler2D t,b1,b2;uniform float tarde,k,h,destello,asp,cerca,lejos,enf,des;uniform sampler2D prof;
      float dis(vec2 q){float z=texture2D(prof,q).r;return cerca*lejos/(lejos-z*(lejos-cerca));}
      float coc(float d){return des*clamp((d-enf*1.25)/max(d,.001),0.,1.);}
      void main(){vec3 c=texture2D(t,u).rgb;if(des>.01){float d=dis(u),r=coc(d);if(r>.02){float w=1.;float gi=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.5;for(int i=0;i<18;i++){float a=float(i)*2.399963+gi,m=sqrt((float(i)+.5)/18.);vec2 q=u+vec2(cos(a)/asp,sin(a))*m*r*.0125;float cq=coc(dis(q));float p=smoothstep(m*r*.6-.08,m*r*.6+.02,cq);vec3 s=min(texture2D(t,q).rgb,vec3(5.));p*=1.+max(0.,dot(s,vec3(.33))-1.)*1.2;c+=s*p;w+=p;}c/=w;}}c+=(texture2D(b1,u).rgb*.55+texture2D(b2,u).rgb*.65)*k;vec2 q=(u-.5)*vec2(min(asp,1.3),1.);c*=1.-.42*smoothstep(.32,.95,length(q));c*=mix(vec3(1.),mix(vec3(1.02,.70,.58),vec3(1.14,.68,.52),u.y)*.90,tarde);c=mix(c,vec3(1.6),destello);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec3 s=gl_FragColor.rgb;float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.07);s=mix(s,s*s*(3.-2.*s),.18);s+=(fract(sin(dot(gl_FragCoord.xy+h*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor.rgb=s;}` });
  }
  medida(w, h) { this.a.setSize(w, h); this.b[0].setSize(w >> 2, h >> 2); this.b[1].setSize(w >> 2, h >> 2); this.b[2].setSize(w >> 4, h >> 4); this.b[3].setSize(w >> 4, h >> 4); this.fin.uniforms.asp.value = w / h; }
  pasa(m, dest) { this.q.material = m; this.R.setRenderTarget(dest); this.R.render(this.e, this.cam); }
  dibuja(E, cam, t) {
    const R = this.R; if (!this.activo) { R.setRenderTarget(null); R.render(E, cam); return; }
    R.setRenderTarget(this.a); R.render(E, cam); const img = this.noche ? this.noche.dibuja(this.a, cam) : this.a.texture, [a, b, c, d] = this.b, B = this.borra.uniforms; if (!this.ligero) { this.brillo.uniforms.t.value = img; this.brillo.uniforms.px.value.set(1 / this.a.width, 1 / this.a.height); this.pasa(this.brillo, a);
    const bl = (f, g, r) => { B.t.value = f.texture; B.d.value.set(r / f.width, 0); this.pasa(this.borra, g); B.t.value = g.texture; B.d.value.set(0, r / g.height); this.pasa(this.borra, f); }; bl(a, b, 1); B.t.value = a.texture; B.d.value.set(1 / a.width, 0); this.pasa(this.borra, d); B.t.value = d.texture; B.d.value.set(0, 1 / d.height); this.pasa(this.borra, c); bl(c, d, 1.4);
    } const F = this.fin.uniforms; F.k.value = this.ligero ? 0 : .5; F.t.value = img; F.b1.value = a.texture; F.b2.value = c.texture; F.h.value = t % 1; F.prof.value = this.a.depthTexture; F.cerca.value = cam.near; F.lejos.value = cam.far; F.enf.value = this.enfoque; F.des.value = this.desenfoque; this.pasa(this.fin, null);
  }
}
