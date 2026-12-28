// Fumaça "Faixas": traço de desenho, com contorno fino e sombra em um tom só, em fitas longas e curvas que giram em volta do ninja.
// Tudo é função do tempo t, em segundos, sem sorteio a cada uso. Medidas em studs, origem no chão, no centro do personagem.
import * as THREE from 'three';
const lim = x => Math.min(1, Math.max(0, x)), saida = x => 1 - (1 - lim(x)) ** 3, suave = x => (x = lim(x), x * x * (3 - 2 * x));
const acaso = i => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1, TAU = Math.PI * 2;
const varias = (n, f) => Array.from({ length: n }, (_, i) => f(i, acaso(i + 7), acaso(i + 27), acaso(i + 47)));

// ---- imagem: silhueta comprida com contorno, corpo claro e sombra embaixo ----
// forma: 'fio' (fino nas duas pontas) | 'nuvem' (uma ponta vira nuvem alongada) | 'cheia' (larga em quase todo o comprimento)
const LARG = 2048, ALT = 224;
export function desenharFaixa(forma, k = 0) {
  const s = k * 29 + forma.length * 7, c = document.createElement('canvas'); c.width = LARG; c.height = ALT; const x = c.getContext('2d');
  const meio = w => ALT / 2 + 5 + Math.sin(w * 6 + acaso(s) * 6) * 9;
  const meia = w => forma === 'cheia' ? 88 * Math.sin(Math.PI * lim(w)) ** .62 : forma === 'fio' ? 58 * Math.sin(Math.PI * lim(w) ** .8) ** 1.15 : 46 * lim(w * 1.05) ** .8 * (w > .93 ? Math.sqrt(lim((1 - w) / .07)) : 1);
  const caminhos = [], corpo = new Path2D();
  for (let i = 0; i <= 120; i++) { const w = i / 120; corpo.lineTo(24 + w * (LARG - 48), meio(w) - (meia(w) || 0)); }
  for (let i = 120; i >= 0; i--) { const w = i / 120; corpo.lineTo(24 + w * (LARG - 48), meio(w) + (meia(w) || 0) * .9); }
  corpo.closePath(); caminhos.push(corpo);
  if (forma === 'nuvem') for (let i = 0; i < 9; i++) { // gomos alongados, na metade da frente
    const w = .5 + i * .057, r = (22 + acaso(i + s) * 26) * (.6 + i * .05), p = new Path2D(); p.ellipse(24 + w * (LARG - 48), meio(w) - 24 + (i % 3 === 2 ? 46 : 0), r * 1.35, r, -.06, 0, TAU); caminhos.push(p);
  }
  x.lineJoin = 'round'; x.strokeStyle = '#9aa0b4'; x.lineWidth = 9; caminhos.forEach(p => x.stroke(p));
  x.fillStyle = '#cdd1e0'; caminhos.forEach(p => x.fill(p));
  x.globalCompositeOperation = 'source-atop'; x.save(); x.translate(-10, -26); x.fillStyle = '#f3f5fa'; caminhos.forEach(p => x.fill(p)); x.restore(); // luz por cima, sombra sobra embaixo
  if (forma === 'cheia') { // linhas de movimento, para a cobertura ler como fumaça girando
    x.lineCap = 'round'; for (let i = 0; i < 7; i++) { const w0 = .1 + acaso(i * 3 + s) * .5, w1 = w0 + .15 + acaso(i * 5 + s) * .25, dy = -55 + i * 19; x.lineWidth = 5 + acaso(i + s) * 13; x.strokeStyle = i % 2 ? '#cdd1e0' : '#dfe3ee'; x.beginPath(); for (let j = 0; j <= 20; j++) { const w = w0 + (w1 - w0) * j / 20; x.lineTo(24 + w * (LARG - 48), meio(w) + dy + Math.sin(j / 20 * 3) * 10); } x.stroke(); }
  }
  x.globalCompositeOperation = 'destination-over'; x.strokeStyle = '#9aa0b4'; x.lineWidth = 9; caminhos.forEach(p => x.stroke(p));
  return c;
}
const mapas = {}, mapa = (f, k) => mapas[f + k] ??= Object.assign(new THREE.CanvasTexture(desenharFaixa(f, k)), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });

const N = 72, indice = [], uv = [];
for (let i = 0; i <= N; i++) { uv.push(i / N, 1, i / N, 0); if (i < N) { const a = i * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
const P = new THREE.Vector3(), Q = new THREE.Vector3(), L = new THREE.Vector3(), O = new THREE.Vector3();
class Traco {
  // caminho(d, t, alvo) | l: largura | ini, vai (cresce), fica, some: tempos | forca: opacidade
  constructor(pai, d, i) {
    Object.assign(this, { forca: .94, forma: 'fio' }, d); const g = new THREE.BufferGeometry(); g.setIndex(indice);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mapa(this.forma, i % 2), transparent: true, alphaTest: .1, side: THREE.DoubleSide }));
    this.m.frustumCulled = false;
    pai.add(this.m);
  }
  em(t, olho) {
    const v = t - this.ini, fim = this.corre ? this.corre.acaba : this.fica + this.some; this.m.visible = v > 0 && v < fim; if (!this.m.visible) return;
    let w = suave((v - this.fica) / this.some), ponta = .06 + .94 * saida(v / this.vai), cauda = .55 * w; // some afinando: o rabo alcança a ponta
    if (this.corre) { // corre pelo caminho: enrola no tronco até "seg", segue até o fim em "chega"; o rabo larga em "larga" e chega em "acaba"
      const { cobre, solta, chega, larga, acaba, seg } = this.corre, passo = (x, a, b) => suave((x - a) / (b - a));
      ponta = Math.max(.02, seg * saida(v / cobre) + (1 - seg) * passo(v, solta, chega)); cauda = Math.min(ponta - .015, passo(v, larga, acaba)); w = lim((v - larga) / (acaba - larga)) * .8;
    }
    this.m.material.opacity = this.forca * (1 - suave((w - (this.solta ?? .7)) / (1 - (this.solta ?? .7)))); this.m.material.alphaTest = Math.max(.01, .35 * this.m.material.opacity);
    const pos = this.m.geometry.attributes.position, larg = this.l * (this.corre ? 1 : .5 + .5 * saida(v / this.vai)) * (this.corre ? 1 - .35 * w : 1 - .88 * w);
    for (let i = 0; i <= N; i++) {
      const d = cauda + (ponta - cauda) * i / N; this.caminho(d, v, P); this.caminho(d + .006, v, Q); Q.sub(P).normalize();
      O.copy(olho).sub(P).normalize(); L.crossVectors(O, Q); const vista = L.length(); L.normalize().multiplyScalar(larg / 2 * (.22 + .78 * suave(vista * 1.25))); // na curva a fita afina, como no desenho
      pos.setXYZ(i * 2, P.x - L.x, Math.max(.05, P.y - L.y), P.z - L.z); pos.setXYZ(i * 2 + 1, P.x + L.x, Math.max(.06, P.y + L.y), P.z + L.z);
    }
    pos.needsUpdate = true;
  }
}
// volta em torno do corpo: ang inicial | arco | y | sobe ao longo da fita | q: raio | incl: inclinação do anel | lado: para onde inclina
const volta = o => ({ ...o, caminho: (d, v, a) => { const k = o.ang + (o.gira ?? 2.6) * (1 - Math.exp(-2.2 * v)) + o.arco * (d - 1), q = o.q * (.72 + .28 * saida(v / .3)) + (o.abre ?? .7) * v * .6 + Math.sin(d * 5 + o.ang) * .12;
  return a.set(Math.cos(k) * q, Math.max(.2, o.y + o.sobe * d + Math.sin(k - o.lado) * q * o.incl + v * .25), Math.sin(k) * q); } });
const TIPOS = {
  // fumaça do instante da troca: poucas fitas largas, com brechas entre elas, que somem logo
  brecha: () => varias(11, (i, a, b, c) => { const h = i / 10; return volta({ forma: 'cheia', ang: i * 2.39996 + 2.6, arco: 3.2 + b, y: .45 + h * 4.6, sobe: .15 + a * .4, q: 2.3 + Math.sin(h * Math.PI) * .35 + a * .2, incl: .08 + c * .1, lado: 1 + h * 1.5 + b, gira: 5, abre: 1.4, l: .75 + c * .45, ini: 0, vai: .09, fica: .16, some: .16 + b * .12, forca: .92, solta: .35 }); }),
  // fitas longas que ficam em volta do ninja, com o vão entre elas aberto para ele aparecer
  faixas: () => varias(7, (i, a, b, c) => { const h = i / 6, nuvem = i % 3 !== 0; return volta({ forma: nuvem ? 'nuvem' : 'fio', ang: i * 2.39996 + a * .4, arco: 3.1 + b * 1.4, y: h < .5 ? .8 + h * 3.4 : 4.7 + (h - .5) * 2.2, sobe: (a - .4) * .7, q: 2.6 + c * .8, incl: .08 + b * .13, lado: i * 1.9, l: nuvem ? .65 + c * .35 : .4 + c * .3, ini: .04 + a * .1, vai: .3, forca: .88, fica: .75 + b * .2, some: .55 + a * .3 }); })
    .concat([volta({ forma: 'nuvem', ang: 5.2, arco: 5.2, y: .42, sobe: .1, q: 3, incl: 0, lado: 0, l: 1.05, ini: .03, vai: .28, fica: .8, some: .6 })]),
  // sopro baixo quando o tronco bate no chão
  batida: () => varias(5, (i, a, b) => volta({ forma: i % 2 ? 'nuvem' : 'fio', ang: i / 5 * TAU + a, arco: 1.5 + b * .6, y: .25 + a * .2, sobe: .1, q: 1.5 + b * .4, incl: 0, lado: 0, gira: .9, abre: 2.2, l: .4 + b * .2, ini: a * .04, vai: .16, fica: .16, some: .35 + b * .15 })),
};
export class Faixas {
  constructor(pai, tipo) { this.g = new THREE.Group(); pai.add(this.g); this.itens = (Array.isArray(tipo) ? tipo : TIPOS[tipo]()).map((d, i) => new Traco(this.g, d, i)); this.em(-1); }
  em(t, pos, camera, escala) { this.g.visible = t >= 0 && t < 3; if (!this.g.visible) return; this.g.position.copy(pos); const olho = camera.position.clone().sub(pos); if (escala) { this.g.scale.set(...escala); olho.divide(this.g.scale); } for (const i of this.itens) i.em(t, olho); }
}
// fluxo do teletransporte: a fumaça nasce enrolada no tronco, desenrola por cima, faz o arco e se enrola no ninja, sem parar no meio.
// a, b: centro do tronco e do ninja, no chão. A saída e a chegada ficam atrás (z positivo), no sentido do giro, para a curva ser contínua.
export const fluxo = (a, b) => varias(5, (i, p, q, c) => {
  const h = i / 4, pts = [], voltas = 1.55 - h * .75, r0 = 2.6 + q * .3, f = i * TAU / 5, dy = Math.sin(f) * .5, dz = Math.cos(f) * .4;
  for (let j = 0; j < 22; j++) { const w = j / 21, k = Math.PI / 2 - (1 - w) * voltas * TAU, r = r0 + (1.05 - r0) * suave((w - .55) / .45); pts.push(new THREE.Vector3(a.x + Math.cos(k) * r, .45 + h * 3.7 + (5.3 - .45 - h * 3.7) * w ** 1.7 + dy * w, a.z + Math.sin(k) * r + dz * w)); }
  const m = (w, y, z) => new THREE.Vector3(a.x + (b.x - a.x) * w, y + dy, z + dz); pts.push(m(.28, 6.1, 1.3), m(.52, 6.45, 1.7), m(.76, 6.2, 2.3));
  const r1 = 2.4 + c * .5, fimY = i % 2 ? .8 + q * 1.1 : 4.9 + q * .5; // metade passa acima da cabeça e metade desce por trás, para não tapar o rosto
  for (let j = 0; j < 16; j++) { const w = j / 15, k = Math.PI / 2 + w * TAU * (.8 + p * .3); pts.push(new THREE.Vector3(b.x + Math.cos(k) * r1, 5.5 + (fimY - 5.5) * saida(w * 1.9) + dy * (1 - w), b.z + Math.sin(k) * r1)); }
  const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); curva.arcLengthDivisions = 400; const n = 260, tab = curva.getSpacedPoints(n), total = curva.getLength(), sai = (1 - h) * .1;
  return { forma: i % 4 === 2 ? 'cheia' : 'fio', l: .5 + c * .35, ini: 0, forca: .82, solta: .62, corre: { cobre: .1, solta: .1 + sai * .6, chega: .5 + sai, larga: .17 + sai, acaba: .98 + sai, seg: Math.min(.4, 8.5 / total) },
    caminho: (d, v, o) => { const x = lim(d) * n, j = Math.min(n - 1, Math.floor(x)); return o.lerpVectors(tab[j], tab[j + 1], x - j); } };
});
