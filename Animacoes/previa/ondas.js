// Ondas sonoras da arma do Ninja do som: opções para escolher. Tudo é função do tempo t, em segundos. Medidas em studs.
// Origem na placa de som, frente = -Z. Cada batida do golpe solta uma onda. Mesma ideia do rastro.js: fitas finas viradas para a câmera.
// No Roblox equivale a Beam com a imagem de onda, ou a ParticleEmitter virado para a direção do golpe.
import * as THREE from 'three';
const lim = x => Math.min(1, Math.max(0, x)), saida = x => 1 - (1 - lim(x)) ** 2, suave = x => (x = lim(x), x * x * (3 - 2 * x)), TAU = Math.PI * 2;
const acaso = i => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1;
export const BATIDAS = [.04, .24, .44, .64]; // segundos depois de soltar o golpe, junto com a vibração da placa

// ---- imagem: um traço claro e fino no meio, com véu lilás bem leve em volta ----
export function desenharOnda() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.lineCap = 'round';
  for (const [b, l, cor] of [[13, 44, 'rgba(150,128,190,.42)'], [5, 20, 'rgba(214,202,238,.75)'], [1.5, 9, 'rgba(255,255,255,1)']]) { x.filter = `blur(${b}px)`; x.lineWidth = l; x.strokeStyle = cor; x.beginPath(); x.moveTo(-40, 64); x.lineTo(1064, 64); x.stroke(); }
  return c;
}
let mapa; const N = 56, indice = [], uv = [];
for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N) { const a = i * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
const P = new THREE.Vector3(), Q = new THREE.Vector3(), L = new THREE.Vector3(), O = new THREE.Vector3();
class Traco { // caminho(d, u, alvo): ponto em d (0 a 1) no tempo u | l: largura | forca: opacidade | n: batida
  constructor(pai, d) {
    Object.assign(this, { atraso: 0 }, d); const g = new THREE.BufferGeometry(); g.setIndex(indice);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array((N + 1) * 8).fill(1), 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    mapa ??= Object.assign(new THREE.CanvasTexture(desenharOnda()), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mapa, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.m.frustumCulled = false; pai.add(this.m);
  }
  em(t, origem, olho) {
    const u = (t - BATIDAS[this.n] - this.atraso) / this.dur; this.m.visible = u > 0 && u < 1; if (!this.m.visible) return;
    this.m.material.opacity = this.forca * suave(u / .1) * (1 - suave((u - .4) / .6));
    const { position: pos, color: cor } = this.m.geometry.attributes, larg = this.l * (.55 + .6 * u);
    for (let i = 0; i <= N; i++) {
      const s = i / N; this.caminho(s, u, P).add(origem); this.caminho(s + .01, u, Q).add(origem); Q.sub(P).normalize(); O.copy(olho).sub(P).normalize(); L.crossVectors(O, Q);
      const a = Math.sin(Math.PI * lim(s)) ** .7 * suave((L.length() - .12) / .35) || 0; L.normalize().multiplyScalar(larg / 2);
      pos.setXYZ(i * 2, P.x - L.x, P.y - L.y, P.z - L.z); pos.setXYZ(i * 2 + 1, P.x + L.x, P.y + L.y, P.z + L.z); cor.setW(i * 2, a); cor.setW(i * 2 + 1, a);
    }
    pos.needsUpdate = cor.needsUpdate = true;
  }
}
const batidas = f => BATIDAS.flatMap((_, n) => f(n, 1 - n * .12));

export const OPCOES = {
  // 1: um anel aberto por batida, partido em três arcos, que cresce indo para a frente
  aneis: { nome: '1. Anéis', itens: () => batidas((n, k) => [0, 1, 2].map(i => ({ n, dur: .72, l: .34, forca: .95 * k,
    caminho: (d, u, o) => { const g = (i + n * .37 + d * .8) / 3 * TAU + u * .35, r = (.4 + 1.75 * saida(u)) * k; return o.set(Math.cos(g) * r, Math.sin(g) * r, -.2 - 7.5 * saida(u * .85)); } }))) },
  // 2: arcos curvos, um atrás do outro, como o símbolo de som: ))))
  arcos: { nome: '2. Arcos', itens: () => batidas((n, k) => [[0, 1], [.95, .62], [-.95, .62]].map(([inc, tam]) => ({ n, dur: .7, l: .4 * (tam < 1 ? .7 : 1), forca: k * (tam < 1 ? .6 : 1), atraso: tam < 1 ? .03 : 0,
    caminho: (d, u, o) => { const g = (d - .5) * 2.1 * tam, R = (.7 + 2.9 * saida(u)) * k, x = Math.sin(g) * R; return o.set(x * Math.cos(inc), x * Math.sin(inc), -.1 - 4.6 * saida(u * .9) - Math.cos(g) * R + R * .55); } }))) },
  // 3: fios que ondulam como o desenho de um som, correndo para a frente
  vibracao: { nome: '3. Vibração', itens: () => batidas((n, k) => [0, 1, 2].map(i => { const a = i / 3 * TAU + n * .7, f = 2.6 + acaso(i + n * 3) * 1.2;
    return { n, atraso: i * .025, dur: .62, l: .3, forca: .95 * k,
      caminho: (d, u, o) => { const z = 8.2 * saida(u) * (.35 + .65 * d), ab = .16 + z * .17, on = Math.sin(d * f * TAU - u * 9) * (.1 + z * .075) * Math.sin(Math.PI * lim(d)) * k; return o.set(Math.cos(a) * ab - Math.sin(a) * on, Math.sin(a) * ab + Math.cos(a) * on, -.1 - z); } }; })) },
};
export class Ondas {
  constructor(pai, op) { this.g = new THREE.Group(); pai.add(this.g); this.itens = OPCOES[op].itens().map(d => new Traco(this.g, d)); this.em(-1); }
  // origens: posição da placa em cada batida, para a onda não voltar junto com o tranco
  em(t, origens, camera) { this.g.visible = t >= 0 && t < 1.6; if (this.g.visible) for (const i of this.itens) i.em(t, origens[i.n], camera.position); }
}
