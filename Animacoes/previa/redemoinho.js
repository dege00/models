// Fumaça "Redemoinho". Tudo é função do tempo t (0 a DURACAO, em segundos), sem sorteio a cada uso.
// Cada faixa é uma fita curva que gira em volta do eixo Y com uma pincelada de fumaça (imagem com transparência).
// Origem = chão, no centro do personagem. Medidas em studs.
import * as THREE from 'three';
export const DURACAO = 1.5, INSTANTE_TROCA = .16; // aos 0,16 s o corpo está todo coberto: é a hora de trocar o ninja pelo tronco
const lim = x => Math.min(1, Math.max(0, x)), saida = x => 1 - (1 - lim(x)) ** 3, suave = x => (x = lim(x), x * x * (3 - 2 * x));
const acaso = i => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1, TAU = Math.PI * 2, OURO = 2.39996;

// ---- imagem: pincelada de fumaça, transparente nas quatro bordas ----
function fio(x, x0, x1, y0, y1, onda, larg) {
  const n = 40, cima = [], baixo = [];
  for (let i = 0; i <= n; i++) {
    const w = i / n, px = x0 + (x1 - x0) * w, py = y0 + (y1 - y0) * w + Math.sin(w * 5 + onda) * 10, l = larg * Math.sin(Math.PI * w ** .85) || 0;
    cima.push([px, py - l]); baixo.unshift([px, py + l]);
  }
  x.beginPath(); [...cima, ...baixo].forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath();
}
export function desenharPincelada(k) {
  const s = k * 37 + 3, c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 64; i++) {
    const q = acaso(i + s), y = 128 + (q - .5) * 128, tom = 172 + 80 * lim(1.1 - q + acaso(i * 7 + s) * .25) | 0;
    fio(x, 40 + acaso(i * 3 + s) * 300, 984 - acaso(i * 5 + s) * 300, 128 + (y - 128) * .7, y, acaso(i * 11 + s) * 6, 5 + acaso(i * 13 + s) * 19);
    x.filter = `blur(${2 + acaso(i * 17 + s) * 8}px)`; x.fillStyle = `rgba(${tom},${tom + 2},${Math.min(255, tom + 6)},${.26 + acaso(i * 19 + s) * .36})`; x.fill();
  }
  return c;
}
const mapas = [], mapa = k => mapas[k] ??= Object.assign(new THREE.CanvasTexture(desenharPincelada(k)), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });

// ---- fita ----
const N = 40, indice = [], uv = [];
for (let i = 0; i <= N; i++) { uv.push(i / N, 0, i / N, 1); if (i < N) { const a = i * 2; indice.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
class Faixa {
  // ang: ângulo inicial | arco: quanto a faixa cobre | y, sobe | q, abre: raio e quanto cresce | incl: inclinação do anel
  // solto: quanto a ponta se afasta do giro, em espiral | tom: claro ou escuro
  // deita: 0 = em pé como parede, 1 = deitada no chão | l: largura | ini, vai, fica, some: tempos
  constructor(pai, d, i) {
    Object.assign(this, d); const g = new THREE.BufferGeometry(); g.setIndex(indice);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array((N + 1) * 8), 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: mapa(i % 4), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.m.frustumCulled = false; pai.add(this.m);
  }
  em(t, olho) {
    const u = t - this.ini, fim = this.fica + this.some; this.m.visible = u > 0 && u < fim; if (!this.m.visible) return;
    const w = u / fim, estica = saida(u / this.vai), some = suave((u - this.fica) / this.some);
    this.m.material.opacity = lim(u / .05) * (1 - some) * (this.forca ?? 1);
    // gira rápido no começo e vai perdendo força; o comprimento diminui só um pouco, para não virar pedacinhos
    const giro = this.ang + 5.2 * (1 - Math.exp(-1.9 * u)), arco = this.arco * (.25 + .75 * estica) * (1 - .25 * some);
    const larg = this.l * (.6 + .4 * estica) * (1 + .5 * some), pos = this.m.geometry.attributes.position, cor = this.m.geometry.attributes.color, tom = this.tom ?? 1;
    for (let i = 0; i <= N; i++) {
      const s = i / N, a = giro - arco * (1 - s), abre = this.abre * suave(w * 1.15) * (.55 + .45 * (1 - s));
      const q = this.q * (.88 + .12 * estica) + abre + (this.solto ?? 0) * s * s * estica + Math.sin(a * 2 + this.ang * 3) * .07, y = Math.max(.12, this.y + this.sobe * (w * .8 + s * .2) + Math.sin(a + this.ang) * this.incl);
      const c = Math.cos(a), n = Math.sin(a), h = larg / 2, dr = h * this.deita, dy = h * Math.sqrt(1 - this.deita ** 2);
      pos.setXYZ(i * 2, c * (q - dr), Math.max(.05, y - dy), n * (q - dr)); pos.setXYZ(i * 2 + 1, c * (q + dr), Math.max(.06, y + dy), n * (q + dr));
      // de perfil a faixa clareia até sumir, para o contorno não ficar com corte seco
      const perfil = olho ? .12 + .88 * suave(Math.abs(c * olho.x + n * olho.z) / (.5 * (1 - this.deita) + .02)) : 1;
      cor.setXYZW(i * 2, tom * .93, tom * .94, tom * .97, perfil); cor.setXYZW(i * 2 + 1, tom, tom, tom, perfil);
    }
    pos.needsUpdate = cor.needsUpdate = true;
  }
}
class Risco { // risco reto que sai do centro e vira para a câmera (golpes)
  constructor(pai, d, i) { Object.assign(this, d); this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: mapa(i % 4), transparent: true, depthWrite: false, side: THREE.DoubleSide })); pai.add(this.m); }
  em(t, olho) {
    const u = t / this.dur; this.m.visible = u > 0 && u < 1; if (!this.m.visible) return;
    const e = saida(u * 1.6), X = this.dir, Y = olho.clone().cross(X).normalize(), Z = X.clone().cross(Y);
    this.m.position.copy(X).multiplyScalar(.25 + this.al * e * .75); this.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    this.m.scale.set(this.al * (.35 + .65 * e), this.l * (1 - .4 * u), 1); this.m.material.opacity = 1 - suave((u - .35) / .65);
  }
}

const varias = (n, f) => Array.from({ length: n }, (_, i) => f(i, acaso(i + 1), acaso(i + 21), acaso(i + 41)));
const chao = (n, q, abre) => varias(n, (i, a, b, c) => ({ ang: i / n * TAU + a * .5, arco: 1.1 + a * .7, y: .14 + b * .1, sobe: .15, q: q * (.75 + c * .35), solto: q * (.35 + b * .5), abre: abre * (.6 + a * .6), incl: 0, deita: .84, l: .7 + b * .8, tom: .9 + c * .1, ini: b * .04, vai: .18, fica: .2, some: .65 + c * .35 }));
// "cobre" e "tronco" andam juntos na troca: o primeiro esconde o corpo por um instante, o segundo é a pouca fumaça que fica no tronco
const curta = d => ({ ...d, abre: d.abre * .5, solto: 0, vai: .1, fica: .15, some: .13 + acaso(d.ang) * .09 });
const TIPOS = {
  cobre: () => TIPOS.troca().slice(0, 60).map(curta),
  tronco: () => varias(13, (i, a, b, c) => ({ ang: i * OURO, arco: 1.5 + a * 1.2, y: .35 + i / 12 * 2.9, sobe: .2 + b * .5, q: 1.3 + c * .25, solto: .15 + b * .65, abre: .35 + c * .6, incl: .1 + a * .25, deita: .3 + c * .3, l: .35 + c * .55, tom: .88 + b * .12, ini: .1 + b * .1, vai: .22, fica: .32, some: .4 + a * .35 })),
  troca: () => [
    // corpo: faixas largas em 8 alturas, 4 por altura, que juntas fecham a volta e escondem o corpo
    ...varias(32, (i, a, b, c) => { const k = Math.floor(i / 4), h = k / 7; return { ang: (i % 4) / 4 * TAU + k * 1.1 + a * .3, arco: 2.6 + b * .7, y: .5 + h * 4.5 + (b - .5) * .3, sobe: .4 + h * .7, q: 2.35 + Math.sin(h * Math.PI) * .4 + (c - .5) * .45, solto: a * .3, abre: .8 + a * 1.2, incl: .08 + c * .28, deita: .22 + b * .2, l: 1.45 + b * .55, tom: .84 + a * .16, ini: a * .02, vai: .11, fica: .17 + (1 - h) * .12, some: .42 + c * .32 }; }),
    // forro: por dentro, meia altura deslocado, para não sobrar fresta entre as faixas
    ...varias(28, (i, a, b, c) => { const k = Math.floor(i / 4), h = k / 6; return { ang: (i % 4) / 4 * TAU + k * 1.7 + 1 + a * .3, arco: 2.8, y: .55 + h * 4.2, sobe: .5 + h * .5, q: 1.95 + Math.sin(h * Math.PI) * .3, abre: .9 + a * .6, incl: .06, deita: .12, l: 1.8, tom: .86 + a * .1, ini: 0, vai: .1, fica: .24, some: .3 + c * .2 }; }),
    // pontas soltas: saem em espiral, cada uma com inclinação e tamanho próprios
    ...varias(26, (i, a, b, c) => ({ ang: i * OURO, arco: 1.5 + a * 1.4, y: .5 + i / 26 * 5, sobe: .5 + b * 1.3, q: 2.3 + c * .5, solto: .5 + b * 1.3, abre: .9 + c * 1.3, incl: .15 + a * .6, deita: .35 + c * .35, l: .4 + c * c * 1.1, tom: .88 + b * .12, ini: .02 + b * .12, vai: .26, fica: .26, some: .6 + a * .35 })),
    ...chao(10, 2.5, 1.5),
  ],
  poeira: () => [...chao(8, 1.3, 1.5), ...varias(6, (i, a, b, c) => ({ ang: i / 6 * TAU + a, arco: 1 + a * .8, y: .3 + b * .4, sobe: .5 + c * .5, q: 1, solto: .5 + b * .7, abre: .9 + c, incl: .15, deita: .5, l: .5 + a * .5, tom: .92, ini: b * .04, vai: .16, fica: .1, some: .45 + c * .2 }))],
};

export class Redemoinho {
  constructor(pai, tipo = 'troca') {
    this.g = new THREE.Group(); pai.add(this.g); this.tipo = tipo;
    this.itens = tipo === 'golpe'
      ? varias(16, (i, a, b) => { const y = 1 - (i + .5) / 8, h = Math.sqrt(1 - y * y), g = i * OURO; return new Risco(this.g, { dir: new THREE.Vector3(Math.cos(g) * h, y, Math.sin(g) * h), al: .7 + a * a * 1.7, l: .13 + b * .13, dur: .24 + b * .1 }, i); })
      : TIPOS[tipo]().map((d, i) => new Faixa(this.g, d, i));
    this.em(-1);
  }
  em(t, pos, escala = 1, camera, giro) { // giro: inclinação do objeto que a fumaça envolve
    this.g.visible = t >= 0 && t < DURACAO; if (!this.g.visible) return;
    this.g.position.copy(pos); Array.isArray(escala) ? this.g.scale.set(...escala) : this.g.scale.setScalar(escala);
    const olho = camera?.position.clone().sub(pos).normalize();
    if (giro) { this.g.quaternion.copy(giro); olho?.applyQuaternion(giro.clone().invert()); } for (const i of this.itens) i.em(t, olho);
  }
}
