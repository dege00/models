// Ondas sonoras da arma do Ninja do som: opções para escolher. Tudo é função do tempo t, em segundos. Medidas em studs.
// Origem na placa de som, frente = -Z. Cada batida do golpe solta uma onda. Mesma ideia do rastro.js: fitas finas viradas para a câmera.
// No Roblox equivale a Beam com a imagem de onda, ou a ParticleEmitter virado para a direção do golpe.
import * as THREE from 'three';
const lim = x => Math.min(1, Math.max(0, x)), saida = x => 1 - (1 - lim(x)) ** 2, suave = x => (x = lim(x), x * x * (3 - 2 * x)), TAU = Math.PI * 2;
const acaso = i => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1;
const vai = u => .55 * u + .45 * saida(u); // sai rápido da placa e vai perdendo força
export const BATIDAS = [.04, .24, .44, .64]; // segundos depois de soltar o golpe, junto com a vibração da placa

// ---- imagem: um traço claro e fino no meio, com véu lilás bem leve em volta ----
export function desenharOnda() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.lineCap = 'round';
  // miolo claro e grosso, borda lilás marcada como desenho e um véu fraco por fora
  for (const [b, l, cor] of [[12, 70, 'rgba(142,118,190,.35)'], [3, 58, 'rgba(142,116,194,.9)'], [2.5, 36, 'rgba(226,214,248,1)'], [2, 20, 'rgba(255,255,255,1)']]) { x.filter = `blur(${b}px)`; x.lineWidth = l; x.strokeStyle = cor; x.beginPath(); x.moveTo(-40, 64); x.lineTo(1064, 64); x.stroke(); }
  return c;
}
let mapa; const N = 56, indice = [], uv = [];
for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N) { const a = i * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
const P = new THREE.Vector3(), Q = new THREE.Vector3(), L = new THREE.Vector3(), O = new THREE.Vector3(), LADO = new THREE.Vector3();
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
    const lado = LADO.set(origem.y - olho.y, olho.x - origem.x, 0).normalize(); // de lado para a câmera, girando em volta da direção do golpe
    for (let i = 0; i <= N; i++) {
      const s = i / N; this.caminho(s, u, P, lado).add(origem); this.caminho(s + .01, u, Q, lado).add(origem); Q.sub(P).normalize(); O.copy(olho).sub(P).normalize(); L.crossVectors(O, Q);
      const ponta = Math.sin(Math.PI * lim(s)), a = suave(ponta / .3) * suave((L.length() - .1) / .3) || 0; L.normalize().multiplyScalar(larg / 2 * (.12 + .88 * ponta ** .8)); // grosso no meio, fino nas pontas
      pos.setXYZ(i * 2, P.x - L.x, P.y - L.y, P.z - L.z); pos.setXYZ(i * 2 + 1, P.x + L.x, P.y + L.y, P.z + L.z); cor.setW(i * 2, a); cor.setW(i * 2 + 1, a);
    }
    pos.needsUpdate = cor.needsUpdate = true;
  }
}
const batidas = f => BATIDAS.flatMap((_, n) => f(n, 1 - n * .12));

export const OPCOES = {
  // 1: um anel aberto por batida, partido em três arcos, que cresce indo para a frente
  aneis: { nome: '1. Anéis', itens: () => batidas((n, k) => [0, 1, 2].map(i => ({ n, dur: .72, l: .5, forca: .95 * k,
    caminho: (d, u, o) => { const g = (i + n * .37 + d * .86) / 3 * TAU + u * .4, r = (.4 + 1.6 * saida(u)) * k; return o.set(Math.cos(g) * r, Math.sin(g) * r, -.1 - 7 * vai(u)); } }))) },
  // 2: arcos curvos, um atrás do outro, como o símbolo de som: ))))
  arcos: { nome: '2. Arcos', itens: () => batidas((n, k) => [0, 1].map(i => ({ n, dur: .7 - i * .08, l: i ? .3 : .62, forca: k * (i ? .75 : 1), atraso: i * .07,
    caminho: (d, u, o, lado) => { const g = (d - .5) * (i ? 1.25 : 1.9), R = (.5 + 1.7 * saida(u)) * k; return o.copy(lado).multiplyScalar(Math.sin(g) * R).setZ(-.1 - 6.4 * vai(u) - (Math.cos(g) - .6) * R); } }))) },
  // 3: um fio que ondula como o desenho de um som, com outro mais fino junto
  vibracao: { nome: '3. Vibração', itens: () => batidas((n, k) => [0, 1].map(i => ({ n, atraso: i * .03, dur: .66, l: i ? .26 : .42, forca: k * (i ? .7 : 1),
    caminho: (d, u, o, lado) => { const fim = 7.6 * vai(u), ini = 5.2 * suave((u - .18) / .9), z = ini + (fim - ini) * d, h = Math.sin(z * 2.5 - u * 7 + (i ? 2.4 : 0)) * (.1 + .62 * saida(u)) * Math.sin(Math.PI * lim(d)) * (i ? .6 : 1) * k; return o.copy(lado).multiplyScalar(h).setZ(-.1 - z); } }))) },
};
export class Ondas {
  constructor(pai, op) { this.g = new THREE.Group(); pai.add(this.g); this.itens = OPCOES[op].itens().map(d => new Traco(this.g, d)); this.em(-1); }
  // origens: posição da placa em cada batida, para a onda não voltar junto com o tranco
  em(t, origens, camera) { this.g.visible = t >= 0 && t < 1.6; if (this.g.visible) for (const i of this.itens) i.em(t, origens[i.n], camera.position); }
}
