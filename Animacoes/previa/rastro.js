// Fumaça "Rastro", do pulo. Tudo é função do tempo t, em segundos, sem sorteio a cada uso. Medidas em studs, origem no pé.
// Cada traço é uma fita fina, virada para a câmera, que percorre um caminho: a ponta sai na frente e o rabo a alcança.
// No Roblox equivale a Beam ou Trail com a imagem de fumaça.
import * as THREE from 'three';
const lim = x => Math.min(1, Math.max(0, x)), saida = x => 1 - (1 - lim(x)) ** 3, suave = x => (x = lim(x), x * x * (3 - 2 * x));
const acaso = i => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1, TAU = Math.PI * 2, OURO = 2.39996;
const varias = (n, f) => Array.from({ length: n }, (_, i) => f(i, acaso(i + 3), acaso(i + 23), acaso(i + 43)));

// ---- imagem: véu fino, com poucos fios bem desfocados e transparente nas bordas ----
export function desenharVeu(k) {
  const s = k * 41 + 5, c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const y = 128 + (acaso(i + s) - .5) * 84, x0 = 90 + acaso(i * 3 + s) * 260, x1 = 934 - acaso(i * 5 + s) * 260, onda = acaso(i * 11 + s) * 6;
    x.filter = `blur(${9 + acaso(i * 17 + s) * 13}px)`; x.lineWidth = 7 + acaso(i * 13 + s) * 18; x.lineCap = 'round'; x.strokeStyle = `rgba(250,252,255,${.22 + acaso(i * 19 + s) * .25})`;
    x.beginPath(); for (let j = 0; j <= 30; j++) { const w = j / 30; x.lineTo(x0 + (x1 - x0) * w, y + Math.sin(w * 5 + onda) * 12); } x.stroke();
  }
  return c;
}
const mapas = [], mapa = k => mapas[k] ??= Object.assign(new THREE.CanvasTexture(desenharVeu(k)), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });

const N = 32, indice = [], uv = [];
for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N) { const a = i * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
const P = new THREE.Vector3(), Q = new THREE.Vector3(), L = new THREE.Vector3(), O = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0);
class Fita {
  // caminho(d, u, alvo): ponto em d (0 = começo, 1 = fim) no tempo u | l: largura | forca: opacidade máxima | ini, dur: tempos
  // rabo: quando o rabo começa a alcançar a ponta | anel: deitada no chão, só abre, não corre pelo caminho
  constructor(pai, d, i) {
    Object.assign(this, { rabo: .25 }, d); const g = new THREE.BufferGeometry(); g.setIndex(indice);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array((N + 1) * 8).fill(1), 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mapa(i % 3), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.m.frustumCulled = false; pai.add(this.m);
  }
  em(t, olho) {
    const u = (t - this.ini) / this.dur; this.m.visible = u > 0 && u < 1; if (!this.m.visible) return;
    const ponta = this.anel ? 1 : saida(u * 1.4), cauda = this.anel ? 0 : .8 * suave((u - this.rabo) / (1 - this.rabo));
    this.m.material.opacity = this.forca * suave(u / .14) * (1 - suave((u - .35) / .65));
    const { position: pos, color: cor } = this.m.geometry.attributes, larg = this.l * (.6 + .4 * saida(u * 2) + .35 * u); // some abrindo, não encolhendo
    for (let i = 0; i <= N; i++) {
      const s = i / N, d = cauda + (ponta - cauda) * s; this.caminho(d, u, P); this.caminho(d + .01, u, Q); Q.sub(P).normalize();
      let a = this.anel ? 1 : Math.sin(Math.PI * s) ** .8; // pontas apagadas, sem corte
      if (this.anel) L.crossVectors(Q, CIMA); else { O.copy(olho).sub(P).normalize(); L.crossVectors(O, Q); a *= suave((L.length() - .3) / .45); }
      L.normalize().multiplyScalar(larg / 2); a ||= 0;
      pos.setXYZ(i * 2, P.x - L.x, Math.max(.04, P.y - L.y), P.z - L.z); pos.setXYZ(i * 2 + 1, P.x + L.x, Math.max(.05, P.y + L.y), P.z + L.z);
      cor.setW(i * 2, a); cor.setW(i * 2 + 1, a);
    }
    pos.needsUpdate = cor.needsUpdate = true;
  }
}

// riscos em pé que sobem atrás do ninja
const riscos = n => varias(n, (i, a, b, c) => { const g = i * OURO, q = .4 + b * .7, y0 = .1 + a * .9, H = 2.5 + c * 1.9;
  return { ini: a * .1, dur: .68 + c * .22, l: .36 + b * .28, forca: .8 + a * .2, rabo: .2,
    caminho: (d, u, o) => { const r = q * (1 + .25 * (1 - d) ** 2 + u * .2); return o.set(Math.cos(g) * r + Math.sin(d * 4 + g + u * 1.5) * .08, y0 + H * d, Math.sin(g) * r); } }; });
// anel leve no chão, na saída
const anel = (n, r1, dur, l, forca) => varias(n, (i, a, b, c) => { const g = i / n * TAU + a * .35, arco = TAU / n * (1.8 + b * .7);
  return { anel: true, ini: b * .02, dur: dur * (.9 + c * .2), l: l * (.8 + b * .4), forca,
    caminho: (d, u, o) => { const k = g + (d - .5) * arco + u * .3, q = .4 + (r1 - .4) * saida(u * 1.1); return o.set(Math.cos(k) * q, .1 + c * .08, Math.sin(k) * q); } }; });
// sopro baixo que sai dos pés na queda
const sopro = n => varias(n, (i, a, b, c) => { const g = i / n * TAU + a * .5, R = 2 + b * 1.1;
  return { ini: a * .03, dur: .56 + b * .18, l: .42 + c * .26, forca: .85 + a * .15, rabo: .15,
    caminho: (d, u, o) => { const k = g + d * d * .4, q = .4 + R * d; return o.set(Math.cos(k) * q, .15 + (.2 + c * .25) * d ** 2, Math.sin(k) * q); } }; });

const FASES = { // chao: pulo a partir do chão | ar: segundo pulo, no ar | cai: queda no chão
  chao: () => [...riscos(10), ...anel(6, 1.7, .5, .6, .5)],
  ar: () => [...riscos(8), ...anel(6, 1.4, .42, .5, .45)],
  cai: () => sopro(13),
};
export class Rastro {
  constructor(pai, fase) { this.g = new THREE.Group(); pai.add(this.g); this.itens = FASES[fase]().map((d, i) => new Fita(this.g, d, i)); this.em(-1); }
  em(t, pos, camera) { this.g.visible = t >= 0 && t < 1.1; if (!this.g.visible) return; this.g.position.copy(pos); const olho = camera.position.clone().sub(pos); for (const i of this.itens) i.em(t, olho); }
}
