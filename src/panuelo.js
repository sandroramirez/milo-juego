// Pañuelos de explorador: el premio por encontrar las diez galletas.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export class Panuelos {
  constructor(escena) { this.e = escena; this.l = []; }
  tela(a, b) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b; for (let i = 0; i < 5; i++) for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(i * 26 + (k % 2) * 13 + 6, k * 26 + 12, 4.6, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
  pon(milo, hermano) {
    for (const [p, r, ax, colores] of [[milo, .0655, 1, ['#b5382c', '#fbf0da']], [hermano, .112, 1.03, ['#2f6f9f', '#fbf0da']]]) {
      if (!p || this.l.some(q => q.p === p)) continue; const m = new THREE.MeshStandardMaterial({ map: this.tela(...colores), roughness: .9, side: THREE.DoubleSide }), g = new THREE.Group();
      // aro alrededor del cuello y triángulo que cae sobre el pecho; eje del cuello = Z local
      const aro = new THREE.Mesh(new THREE.TorusGeometry(r, r * .15, 10, 48), m); aro.scale.set(ax, 1.04, 1.5); m.map.repeat.set(1, 1); const n = 14, k = 9, v = [], u = [], id = []; for (let j = 0; j <= k; j++) { const f = j / k, ab = 1.15 * (1 - f); for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n * 2 - 1) * ab, R = r * (1.14 + .62 * f + (p.c.k > 1 ? .30 : .05) * Math.sin(Math.PI * Math.min(1, f * 1.15))); v.push(Math.cos(a) * R * ax, Math.sin(a) * R * 1.04, -f * r * .95); u.push(i / n * 2 * (1 - f) + f, f * 1.6); } }
      for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; id.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); t.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); t.setIndex(id); t.computeVertexNormals(); const pico = new THREE.Mesh(t, m); aro.castShadow = pico.castShadow = true; g.add(aro, pico); this.e.add(g);
      const A = p.H.neck1.p, B = p.H.neck2.p, eje = B.clone().sub(A), base = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), eje.clone().normalize()); this.l.push({ p, g, base, c: eje.multiplyScalar(p.c.k > 1 ? .62 : .45) });
    }
  }
  actualizar() { for (const { p, g, base, c } of this.l) { const b = p.H.neck1; g.position.copy(c).applyQuaternion(b.w).add(b.wp); p.grupo.localToWorld(g.position); g.quaternion.copy(p.grupo.quaternion).multiply(b.w).multiply(base); } }
}
