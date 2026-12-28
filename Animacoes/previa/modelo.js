// Ninja com poncho (R15 de blocos) e tronco, só com formas que existem no Roblox.
// Medidas em studs. O personagem olha para -Z e o chão é y = 0.
import * as THREE from 'three';

export const COR = {
  pele: '#f0cbae', cabelo: '#665852', cabeloLuz: '#7d6e67', cinza: '#94989f', dobra: '#7c8088', verde: '#3c5140', verdeEsc: '#2d3d31',
  oliva: '#4d4735', marrom: '#7d6752', marromEsc: '#5f4d3d', marinho: '#2b3047', marinhoEsc: '#20243a', preto: '#27272a', pretoLuz: '#323236',
  faixa: '#dcd9cf', metal: '#8d97a5', azulado: '#456a72', creme: '#e6d6a6', olho: '#3a3431', branco: '#f7f5f2', sombraPele: '#d9ac8f',
  casca: '#7a4e2f', cascaEsc: '#5f3a21', cascaLuz: '#8d5d39', cerne: '#dcb47c', anel: '#b98a52', corda: '#c2a16c', musgo: '#5d7434',
  aco: '#5b616b', acoLuz: '#7a818c', cabo: '#c9ae7e',
};

export const geo = {
  caixa: new THREE.BoxGeometry(1, 1, 1),
  bola: new THREE.SphereGeometry(0.5, 28, 20),
  cil: new THREE.CylinderGeometry(0.5, 0.5, 1, 32),
  pir: new THREE.ConeGeometry(0.7071, 1, 4).rotateY(Math.PI / 4),
  cunha: (() => { // igual ao WedgePart: alta em +Z, zero em -Z
    const s = new THREE.Shape([new THREE.Vector2(-.5, -.5), new THREE.Vector2(.5, -.5), new THREE.Vector2(.5, .5)]);
    const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
    g.translate(0, 0, -.5).rotateY(-Math.PI / 2);
    return g;
  })(),
  cabeca: (() => { // cilindro de bordas arredondadas, como a cabeça clássica
    const p = [[0, -.5], [.38, -.5], [.46, -.47], [.5, -.38], [.5, .38], [.46, .47], [.38, .5], [0, .5]].map(a => new THREE.Vector2(...a));
    return new THREE.LatheGeometry(p, 40);
  })(),
};
const mats = {};
const material = c => mats[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: .85, flatShading: false });
const G = Math.PI / 180;

export function forma(pai, tipo, tam, pos, rot = [0, 0, 0], cor = COR.cinza) {
  const m = new THREE.Mesh(geo[tipo], material(cor));
  m.scale.set(...tam); m.position.set(...pos); m.rotation.set(rot[0] * G, rot[1] * G, rot[2] * G);
  m.castShadow = m.receiveShadow = true;
  pai.add(m);
  return m;
}
// Triângulo isósceles apontando para baixo (duas cunhas): dobras, pontas de tecido e de cabelo.
function ponta(pai, larg, alt, esp, x, yTopo, z, giroY, cor, incl = 0) {
  const g = new THREE.Group();
  g.position.set(x, yTopo, z); g.rotation.set(0, giroY * G, incl * G); pai.add(g);
  for (const s of [-1, 1]) {
    const m = forma(g, 'cunha', [esp, alt, larg / 2], [s * larg / 4, -alt / 2, 0], [0, 0, 0], cor);
    m.rotation.set(Math.PI, s * Math.PI / 2, 0, 'YXZ');
  }
  return g;
}

export const JUNTAS = { // nome: [pai, pivô]
  Root: [null, [0, 2.2, 0]], Waist: ['Root', [0, 2.4, 0]], Neck: ['Waist', [0, 4, 0]],
  RightShoulder: ['Waist', [1, 3.65, 0]], RightElbow: ['RightShoulder', [1.5, 3, 0]], RightWrist: ['RightElbow', [1.5, 2.3, 0]],
  LeftShoulder: ['Waist', [-1, 3.65, 0]], LeftElbow: ['LeftShoulder', [-1.5, 3, 0]], LeftWrist: ['LeftElbow', [-1.5, 2.3, 0]],
  RightHip: ['Root', [.5, 2, 0]], RightKnee: ['RightHip', [.5, 1.15, 0]], RightAnkle: ['RightKnee', [.5, .3, 0]],
  LeftHip: ['Root', [-.5, 2, 0]], LeftKnee: ['LeftHip', [-.5, 1.15, 0]], LeftAnkle: ['LeftKnee', [-.5, .3, 0]],
};

export function criarNinja() {
  const raiz = new THREE.Group(), j = {}, mundo = {};
  for (const [nome, [pai, p]] of Object.entries(JUNTAS)) {
    const a = pai ? JUNTAS[pai][1] : [0, 0, 0], g = new THREE.Group();
    g.userData.base = new THREE.Vector3(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
    g.position.copy(g.userData.base);
    (pai ? j[pai] : raiz).add(g); j[nome] = g;
    // subgrupo que aceita coordenadas do personagem em pé
    const m = new THREE.Group(); m.position.set(-p[0], -p[1], -p[2]); g.add(m); mundo[nome] = m;
  }
  const P = (n, ...r) => forma(mundo[n], ...r);

  // Quadril, cinto e bolsas
  P('Root', 'caixa', [2, .4, 1], [0, 2.2, 0], [0, 0, 0], COR.preto);
  P('Root', 'caixa', [2.08, .2, 1.08], [0, 2.33, 0], [0, 0, 0], COR.marrom);
  P('Root', 'caixa', [.42, .24, .08], [0, 2.33, -.56], [0, 0, 0], COR.metal);
  P('Root', 'caixa', [.2, .1, .1], [0, 2.33, -.57], [0, 0, 0], COR.dobra);
  for (const s of [-1, 1]) {
    P('Root', 'caixa', [.34, .5, .26], [s * .82, 2.08, -.63], [0, 0, s * -4], COR.marrom);
    P('Root', 'caixa', [.26, .3, .22], [s * .8, 1.75, -.62], [0, 0, s * -4], COR.marromEsc);
    P('Root', 'cil', [.2, .3, .2], [s * .82, 2.4, -.63], [0, 0, 0], COR.azulado);
    P('Root', 'cil', [.15, .06, .15], [s * .82, 2.57, -.63], [0, 0, 0], COR.creme);
    P('Root', 'caixa', [.5, .42, .26], [s * .45, 2.24, .66], [0, 0, 0], COR.marrom);
    P('Root', 'caixa', [.54, .2, .3], [s * .45, 2.38, .67], [0, 0, 0], COR.marromEsc);
    P('Root', 'bola', [.07, .07, .05], [s * .45, 2.31, .83], [0, 0, 0], COR.metal);
  }

  // Tronco: poncho, bolso e gola
  P('Waist', 'caixa', [2, 1.6, 1], [0, 3.2, 0], [0, 0, 0], COR.cinza);
  P('Waist', 'caixa', [.82, .56, .05], [0, 2.72, -.51], [0, 0, 0], COR.oliva);
  for (const s of [-1, 1]) {
    const m = P('Waist', 'cunha', [.05, .56, .22], [s * .52, 2.72, -.51], [0, 0, 0], COR.oliva);
    m.rotation.set(0, s * -Math.PI / 2, 0);
    P('Waist', 'caixa', [.025, .62, .02], [s * .72, 3.3, -.505], [0, 0, s * -28], COR.dobra);
    P('Waist', 'caixa', [.025, .5, .02], [s * .55, 2.95, .505], [0, 0, s * 35], COR.dobra);
  }
  P('Waist', 'bola', [1.75, .62, 1.42], [0, 4.0, .02], [0, 0, 0], COR.verde);
  P('Waist', 'bola', [2.0, .46, 1.62], [0, 3.86, .02], [-7, 0, 0], COR.verdeEsc);
  P('Waist', 'bola', [1.5, .75, .6], [0, 3.86, .52], [0, 0, 0], COR.verde);
  ponta(mundo.Waist, 1.4, .62, .3, 0, 3.92, -.5, 0, COR.verde);
  ponta(mundo.Waist, 1.5, .8, .18, 0, 3.86, .58, 0, COR.verde);

  // Cabeça, rosto e cabelo (sem bandana)
  P('Neck', 'cabeca', [1.24, 1.2, 1.24], [0, 4.6, 0], [0, 0, 0], COR.pele);
  const R = .62, face = (tipo, tam, x, y, cor, incl = 0, d = 0) => {
    const a = -Math.asin(x / R), m = P('Neck', tipo, tam, [-Math.sin(a) * (R + d), y, -Math.cos(a) * (R + d)], [0, 0, 0], cor);
    m.rotation.set(0, a, incl * G, 'YXZ'); return m;
  };
  for (const s of [-1, 1]) {
    face('caixa', [.23, .11, .02], s * .235, 4.6, COR.branco, 0, -.002);
    face('caixa', [.1, .11, .02], s * .225, 4.6, COR.olho, 0, .006);
    face('caixa', [.032, .035, .02], s * .225 + .02, 4.63, COR.branco, 0, .012);
    face('caixa', [.27, .035, .03], s * .24, 4.665, COR.preto, s * 5, .004);
    face('caixa', [.27, .035, .03], s * .25, 4.775, COR.cabelo, s * 10, .004);
    P('Neck', 'bola', [.12, .26, .2], [s * .63, 4.58, .06], [0, 0, 0], COR.pele);
  }
  face('caixa', [.05, .02, .02], 0, 4.44, COR.sombraPele, 0, .004);
  face('caixa', [.24, .022, .02], 0, 4.31, COR.olho, 0, 0);
  P('Neck', 'bola', [1.46, 1.02, 1.46], [0, 4.98, .04], [0, 0, 0], COR.cabelo);
  P('Neck', 'cabeca', [1.38, .82, 1.1], [0, 4.76, .17], [0, 0, 0], COR.cabelo);
  // franja e mechas
  for (const [x, l, a, i] of [[-.46, .34, .38, -8], [-.24, .32, .3, -4], [0, .34, .34, 3], [.24, .32, .28, 4], [.46, .34, .4, 8]])
    ponta(mundo.Neck, l, a, .1, x, 5.04, -Math.sqrt(.45 - x * x) - .005, Math.asin(x / .68) * -57, COR.cabelo, i);
  for (const s of [-1, 1]) {
    ponta(mundo.Neck, .3, 1.0, .14, s * .635, 5.0, -.26, s * -68, COR.cabelo, 0);
    ponta(mundo.Neck, .34, .86, .13, s * .69, 4.96, .12, 90, COR.cabelo);
    ponta(mundo.Neck, .36, .8, .13, s * .6, 4.72, .42, s * 60, COR.cabelo);
  }
  for (const x of [-.4, -.13, .14, .4]) ponta(mundo.Neck, .34, .52, .14, x, 4.5, .64 - x * x * .35, x * 45, COR.cabelo, x * 14);

  // Braços
  for (const [L, s] of [['Right', 1], ['Left', -1]]) {
    const o = L + 'Shoulder', c = L + 'Elbow', p = L + 'Wrist';
    P(o, 'caixa', [1, 1, 1], [s * 1.5, 3.5, 0], [0, 0, 0], COR.cinza);
    P(o, 'caixa', [.02, .5, .02], [s * 1.3, 3.3, -.505], [0, 0, s * 12], COR.dobra);
    P(c, 'caixa', [.98, .7, .98], [s * 1.5, 2.65, 0], [0, 0, 0], COR.verde);
    P(c, 'caixa', [1.02, .05, 1.02], [s * 1.5, 2.4, 0], [0, 0, 0], COR.verdeEsc);
    P(c, 'caixa', [1.04, .3, 1.04], [s * 1.5, 2.92, 0], [0, 0, 0], COR.cinza);
    P(c, 'caixa', [1.12, .2, 1.12], [s * 1.5, 2.7, 0], [0, 0, 0], COR.cinza);
    for (const x of [-.28, .22]) P(c, 'caixa', [.02, .34, .02], [s * 1.5 + x, 2.8, -.565], [0, 0, x * 40], COR.dobra);
    P(p, 'caixa', [.94, .3, .94], [s * 1.5, 2.15, 0], [0, 0, 0], COR.pele);
  }

  // Pernas: faixas e bolsa na coxa direita, faixas nas canelas e sandálias
  for (const [L, s] of [['Right', 1], ['Left', -1]]) {
    const q = L + 'Hip', k = L + 'Knee', t = L + 'Ankle', x = s * .5;
    P(q, 'caixa', [.98, .9, 1], [x, 1.58, 0], [0, 0, 0], COR.preto);
    P(k, 'caixa', [.98, .85, .98], [x, .725, 0], [0, 0, 0], COR.faixa);
    P(k, 'caixa', [1.04, .46, 1.04], [x, .95, 0], [0, 0, 0], COR.preto);
    for (const [y, i] of [[.66, 3], [.55, -3]]) P(k, 'caixa', [1, .018, 1], [x, y, 0], [0, 0, i], COR.dobra);
    P(k, 'caixa', [1.02, .15, 1.02], [x, .4, 0], [0, 0, 0], COR.marinho);
    P(t, 'caixa', [.92, .22, 1.06], [x, .19, -.06], [0, 0, 0], COR.pele);
    P(t, 'caixa', [1, .08, 1.2], [x, .04, -.08], [0, 0, 0], COR.marinhoEsc);
    P(t, 'caixa', [1, .3, .66], [x, .17, .18], [0, 0, 0], COR.marinho);
    P(t, 'caixa', [1, .1, .16], [x, .27, -.24], [0, 0, 0], COR.marinho);
    for (const d of [-.26, -.08, .1, .28]) P(t, 'caixa', [.015, .16, .02], [x + d, .2, -.592], [0, 0, 0], COR.sombraPele);
  }
  for (const [y, c, a] of [[1.86, COR.faixa, .13], [1.72, COR.marinho, .13], [1.58, COR.faixa, .13]])
    P('RightHip', 'caixa', [1.03, a, 1.05], [.5, y, 0], [0, 0, 0], c);
  P('RightHip', 'caixa', [.2, .62, .42], [1.1, 1.6, 0], [0, 0, 0], COR.marinho);
  P('RightHip', 'caixa', [.24, .24, .46], [1.1, 1.82, 0], [0, 0, 0], COR.marinhoEsc);
  P('RightHip', 'bola', [.05, .07, .07], [1.225, 1.74, 0], [0, 0, 0], COR.metal);
  return { raiz, j };
}

const _v = new THREE.Vector3();
export function aplicarPose(n, pose, noChao) {
  for (const nome in n.j) {
    const g = n.j[nome], p = pose[nome] ?? [0, 0, 0];
    g.rotation.set(p[0] * G, p[1] * G, p[2] * G); // mesma ordem de CFrame.Angles
    g.position.copy(g.userData.base);
    if (nome === 'Root') g.position.add(_v.set(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0));
  }
  if (noChao) { // encosta o pé mais baixo no chão
    n.j.Root.updateMatrixWorld(true);
    const base = n.raiz.getWorldPosition(new THREE.Vector3()).y;
    let min = 9;
    for (const L of ['Right', 'Left']) for (const x of [-.5, .5]) for (const z of [-.68, .5])
      min = Math.min(min, _v.set(x, -.3, z).applyMatrix4(n.j[L + 'Ankle'].matrixWorld).y);
    n.j.Root.position.y -= min - base;
  }
}

// Kunai com a ponta na origem, cabo para +Z
export function criarKunai() {
  const g = new THREE.Group();
  forma(g, 'pir', [.3, .62, .14], [0, 0, .31], [-90, 0, 0], COR.aco);
  forma(g, 'pir', [.3, .22, .14], [0, 0, .73], [90, 0, 0], COR.acoLuz);
  forma(g, 'cil', [.1, .46, .1], [0, 0, 1.0], [90, 0, 0], COR.cabo);
  for (const z of [.86, .98, 1.1]) forma(g, 'cil', [.115, .025, .115], [0, 0, z], [84, 0, 0], COR.marrom);
  anel(g, .13, .05, 10, [0, 0, 1.34], COR.aco);
  return g;
}
function anel(pai, r, esp, n, pos, cor) { // argola no plano XZ
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, m = forma(pai, 'cil', [esp, 2 * r * Math.sin(Math.PI / n) + esp * .4, esp], [pos[0] + Math.cos(a) * r, pos[1], pos[2] + Math.sin(a) * r], [0, 0, 0], cor);
    m.rotation.set(Math.PI / 2, 0, a);
  }
}
export function criarEstrela() { // plano XY
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const a = i * 90, r = a * G;
    forma(g, 'pir', [.26, .36, .08], [-Math.sin(r) * .26, Math.cos(r) * .26, 0], [0, 0, a], i % 2 ? COR.aco : COR.acoLuz);
  }
  forma(g, 'cil', [.24, .1, .24], [0, 0, 0], [90, 0, 0], COR.aco);
  forma(g, 'cil', [.12, .12, .12], [0, 0, 0], [90, 0, 0], COR.cascaEsc);
  return g;
}

export function criarTronco() { // base em y = 0, altura 3.6
  const g = new THREE.Group(), H = 3.6, r = .78;
  forma(g, 'cil', [r * 2, H - .06, r * 2], [0, H / 2 - .03, 0], [0, 0, 0], COR.casca);
  const N = 18, ruido = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i < N; i++) { // placas da casca, com alturas desiguais
    const a = i / N * 360, q = ruido(i + 1), alt = H + q * .14, l = .2 + ruido(i + 40) * .1;
    const m = forma(g, 'caixa', [l, alt, .12], [Math.sin(a * G) * r, alt / 2, Math.cos(a * G) * r], [0, a, 0], [COR.casca, COR.cascaLuz, COR.cascaEsc][Math.floor(q * 3)]);
    if (i % 3 === 0) { m.scale.y = H * .55; m.position.y = H * .5; }
  }
  forma(g, 'cil', [1.46, .04, 1.46], [0, H, 0], [0, 0, 0], COR.cerne);
  [1.18, .84, .5, .2].forEach((d, i) => {
    forma(g, 'cil', [d, .04, d], [0, H + .004 + i * .008, 0], [0, 0, 0], COR.anel);
    forma(g, 'cil', [d - .06, .04, d - .06], [0, H + .008 + i * .008, 0], [0, 0, 0], COR.cerne);
  });
  for (const a of [25, 110, 205, 290]) forma(g, 'caixa', [.05, .05, .34], [Math.sin(a * G) * .56, H + .02, Math.cos(a * G) * .56], [0, a, 0], COR.cascaEsc);
  for (const s of [-1, 1]) { // corda cruzada
    const c = new THREE.Group(); c.position.y = 2.72; c.rotation.set(s * 5 * G, 0, s * 4 * G); g.add(c);
    anel(c, .87, .09, 24, [0, s * .05, 0], COR.corda);
  }
  for (const [a, y, t] of [[150, .5, .34], [195, 1.0, .26], [70, .8, .3], [215, 2.0, .24], [330, .6, .36]])
    for (const d of [0, 1, 2]) forma(g, 'bola', [t * (1 - d * .2), t * (1.5 - d * .3), .06], [Math.sin((a + d * 9) * G) * .83, y + d * .16, Math.cos((a + d * 9) * G) * .83], [0, a + d * 9, 0], COR.musgo);
  return g;
}
// Crava uma arma no tronco: ângulo em volta, altura, inclinação
export function cravar(tronco, arma, ang, y, incl = 0, fundo = .6) {
  const e = new THREE.Group(); e.position.y = y; e.rotation.y = ang * G;
  arma.position.z = fundo; arma.rotation.x = incl * G;
  e.add(arma); tronco.add(e); return e;
}
