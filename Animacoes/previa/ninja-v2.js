// Ninja com poncho, visual novo: cabelo liso, cantos arredondados, cores mais vivas, contorno e brilho suave.
// Mesmo esqueleto e mesmas medidas do visual atual (JUNTAS), então todas as animações servem sem mudança.
import * as THREE from 'three';
import { JUNTAS, geo } from './modelo.js';
export const COR2 = {
  pele: '#ffd0a8', peleSombra: '#e8a67c', cabelo: '#6d5a52', cabeloSombra: '#4a3b37', cabeloLuz: '#a8948a', cinza: '#a4adbb', cinzaEsc: '#79839a', cinzaLuz: '#c0c8d4',
  verde: '#3a6249', verdeEsc: '#274634', verdeLuz: '#4b9767', couro: '#a96d3a', couroEsc: '#784822', preto: '#2b2e3e', pretoLuz: '#3d4157', marinho: '#2d4180', marinhoEsc: '#1f2d5c',
  faixa: '#f3ead8', faixaSombra: '#cdbfa6', metal: '#c3cede', azulado: '#3f8f9c', creme: '#f3dfa2', oliva: '#6f6b35', linha: '#1d1a26',
};
export const nivel = { leve: false }; // leve = menos triângulos, usado ao exportar o modelo
const G = Math.PI / 180, lim = x => Math.min(1, Math.max(0, x)), suave = x => (x = lim(x), x * x * (3 - 2 * x));

// ---- material: sombra em 3 tons com passagem macia, realce limpo e luz de borda ----
const rampa = (() => { const n = 128, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = i / (n - 1), v = .44 + .3 * suave((x - .3) / .1) + .26 * suave((x - .72) / .1); d.set([v * 255, v * 255, v * 255, 255], i * 4); }
  const t = new THREE.DataTexture(d, n, 1); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
const mats = {};
export function material2(cor, brilho = .12, extra = {}) {
  const k = cor + brilho + (extra.id ?? ''); if (mats[k]) return mats[k];
  const { id, ...resto } = extra, m = mats[k] = new THREE.MeshToonMaterial({ color: cor, gradientMap: rampa, ...resto });
  m.onBeforeCompile = s => { s.uniforms.brilho = { value: brilho };
    s.fragmentShader = 'uniform float brilho;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 olhar = normalize(vViewPosition), cima = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
      #if NUM_DIR_LIGHTS > 0
        vec3 meio = normalize(directionalLights[0].direction + olhar); float esp = pow(max(dot(normal, meio), 0.), 38.);
        outgoingLight += brilho * smoothstep(.25, .7, esp) * mix(vec3(1.), diffuseColor.rgb * 2., .35);
      #endif
      float borda = pow(1. - max(dot(normal, olhar), 0.), 3.) * (.35 + .65 * smoothstep(-.3, .8, dot(normal, cima)));
      outgoingLight += borda * .38 * mix(diffuseColor.rgb, vec3(.86, .93, 1.), .55);
      outgoingLight = mix(outgoingLight, 1. - exp(-(outgoingLight - .72) / .28) * .28, step(.72, outgoingLight)); // segura o branco, sem estourar
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'ninja2'; return m;
}
const matLinha = {}, linhaDe = cor => { const c = new THREE.Color(cor).multiplyScalar(.2).lerp(new THREE.Color(COR2.linha), .5), k = c.getHexString(); return matLinha[k] ??= new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }); };
const LINHA = .02;

// ---- bloco com cantos arredondados ----
const blocos = {};
function bloco(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); const S = nivel.leve ? 1 : 4, k = [w, h, d, r, S].map(x => x.toFixed(3)).join(); if (blocos[k]) return blocos[k];
  const n = 2 * S + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), H = [w / 2, h / 2, d / 2];
  const mapa = (x, H) => { const i = Math.round((x + .5) * n); return i <= S ? -H + r * i / S : H - r * (n - i) / S; };
  for (let i = 0; i < p.count; i++) { a.set(mapa(p.getX(i), H[0]), mapa(p.getY(i), H[1]), mapa(p.getZ(i), H[2])); b.set(...['x', 'y', 'z'].map((e, j) => Math.max(-H[j] + r, Math.min(H[j] - r, a[e])))); a.sub(b).normalize(); q.setXYZ(i, a.x, a.y, a.z); a.multiplyScalar(r).add(b); p.setXYZ(i, a.x, a.y, a.z); }
  return blocos[k] = g;
}
function peca(pai, tipo, tam, pos, rot = [0, 0, 0], cor = COR2.cinza, { r = .07, brilho = .12, linha = LINHA } = {}) {
  const ehBloco = tipo === 'bloco', m = new THREE.Mesh(ehBloco ? bloco(...tam, r) : geo[tipo], material2(cor, brilho)); if (!ehBloco) m.scale.set(...tam);
  m.position.set(...pos); m.rotation.set(rot[0] * G, rot[1] * G, rot[2] * G); m.castShadow = m.receiveShadow = true; pai.add(m);
  if (linha) { const t = tam.map(x => x + linha * 2), c = new THREE.Mesh(ehBloco ? bloco(...t, r + linha) : geo[tipo], linhaDe(cor)); if (!ehBloco) c.scale.set(...t); c.position.copy(m.position); c.rotation.copy(m.rotation); pai.add(c); }
  return m;
}
// malha a partir de uma grade (i em volta/largura, j ao comprido); ponto(i, j) devolve [x, y, z, tom], tom -1 sombra .. +1 luz
function grade(A, B, ponto, cor, sombra, luz, fecha) {
  if (nivel.leve) { A = A > 200 ? 96 : A > 100 ? 40 : 6; B = A === 40 ? 12 : 8; }
  const p = [], c = [], tom = [], ind = [], b = new THREE.Color(cor), s = new THREE.Color(sombra), l = new THREE.Color(luz), k = new THREE.Color();
  for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const [x, y, z, t = 0] = ponto(i / A, j / B); p.push(x, y, z); tom.push(t); k.copy(b).lerp(t < 0 ? s : l, Math.min(1, Math.abs(t))); c.push(k.r, k.g, k.b); if (i < A && j < B) { const n = j * (A + 1) + i, m = n + A + 1; ind.push(n, n + 1, m, n + 1, m + 1, m); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ind); g.computeVertexNormals(); g.userData = { tom, cores: [cor, sombra, luz] };
  const n = g.attributes.normal, une = (x, y) => { const v = new THREE.Vector3(n.getX(x) + n.getX(y), n.getY(x) + n.getY(y), n.getZ(x) + n.getZ(y)).normalize(); n.setXYZ(x, ...v); n.setXYZ(y, ...v); };
  if (fecha.includes('i')) for (let j = 0; j <= B; j++) une(j * (A + 1), j * (A + 1) + A);
  if (fecha.includes('j')) for (let i = 0; i <= A; i++) une(i, B * (A + 1) + i);
  return g;
}
function malha(pai, g, cor, brilho, linha = LINHA) { // malha + contorno (a mesma malha, inflada)
  const m = new THREE.Mesh(g, material2('#ffffff', brilho, { id: 'vc', vertexColors: true, side: THREE.DoubleSide })); m.castShadow = true; pai.add(m);
  const o = g.clone(), p = o.attributes.position, n = o.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * linha, p.getY(i) + n.getY(i) * linha, p.getZ(i) + n.getZ(i) * linha);
  pai.add(new THREE.Mesh(o, linhaDe(cor))); return m;
}

// ---- cachecol: voltas largas de pano, uma por cima da outra, caindo em V na frente ----
// volta: raios, altura atrás/lado/frente, altura e grossura do pano, inclinação lateral (assimetria)
function volta(pai, { rx, rz, yT, yL, yF, h, hF, e, torto = 0, bico = 1, fase = 0 }) {
  const g = grade(120, 40, (u, v) => {
    const a = u * Math.PI * 2, f = Math.cos(a), fr = Math.max(0, f) ** bico, tr = Math.max(0, -f) ** 1.4, y0 = yL + (yF - yL) * fr + (yT - yL) * tr + torto * Math.sin(a);
    const H = (h + (hF - h) * fr) / 2, q = v * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), sq = Math.sign(s) * Math.abs(s) ** .8;
    const prega = Math.sin(q * 3 + a * 2 + fase) * .5 + Math.sin(q * 2 - a * 3 + fase * 2) * .5, fora = e * c * (1 + .16 * prega) + .1 * (H * 2) * -sq * .5; // pregas suaves que correm na diagonal; a barra abre para fora
    return [-Math.sin(a) * (rx + fora), y0 + H * sq, -f * (rz + fora) + .03, -1 * suave((-s - .12) / .5) - .45 * Math.max(0, -prega) + .22 * suave((s - .1) / .6) * Math.max(0, c)];
  }, COR2.verde, '#1b3325', COR2.verdeLuz, 'ij'); return malha(pai, g, COR2.verde, .05);
}

// ---- cabelo liso, justo na cabeça: uma base + mechas pontudas por cima ----
// S(a, v, d): ponto na superfície da cabeça. a em graus (0 = frente, + = direita do ninja); v de 0 (topo) a 1 (testa) e daí para baixo em studs; d = afastamento.
const EQ = 4.9, TOPO = .57, RC = .672;
const S = (a, v, d = 0) => { const q = Math.min(v, 1) * Math.PI / 2, x = a * G, r = (RC + d) * Math.sin(q) ** .62, tras = .05 * suave((Math.abs(a) - 60) / 80); return [Math.sin(x) * r, v < 1 ? EQ + (TOPO + d) * Math.cos(q) : EQ - (v - 1), -Math.cos(x) * (r + tras * Math.min(1, v)) + .015]; };
const PONTAS = [[104, 4.67], [113, 4.37], [121, 4.57], [131, 4.27], [141, 4.50], [152, 4.22], [163, 4.47], [174, 4.25], [184, 4.49], [195, 4.20], [206, 4.47], [217, 4.29], [228, 4.53], [238, 4.27], [247, 4.59], [256, 4.67]]; // nuca irregular
function barraBase(a) { // altura da barra da base, por ângulo
  const g = Math.abs(a), t = a < 0 ? a + 360 : a;
  if (g < 104) return 5.13 - .3 * suave((g - 8) / 40) - .04 * suave((g - 60) / 20); // linha da testa e volta da orelha
  for (let i = 1; i < PONTAS.length; i++) if (t <= PONTAS[i][0]) { const [a0, y0] = PONTAS[i - 1], [a1, y1] = PONTAS[i], f = (t - a0) / (a1 - a0); return y0 + (y1 - y0) * f; }
  return 4.5;
}
const brilhoTopo = (a, v) => { const z = .035 * Math.abs(((a / 7) % 2 + 2) % 2 - 1); return .9 * suave((.035 + z - Math.abs(v - .62)) / .025) * suave((Math.cos((a + 48) * G) - .86) / .05); }; // reflexo recortado, só de um lado
function cabelo(pai) {
  const C = COR2, tons = [C.cabelo, C.cabeloSombra, C.cabeloLuz];
  const vDe = y => y >= EQ ? Math.acos(Math.min(1, (y - EQ) / TOPO)) / Math.PI * 2 : 1 + EQ - y;
  malha(pai, grade(360, 40, (u, w) => { const a = u * 360 - 180, v = vDe(barraBase(a)) * w, risca = Math.abs(a) < 90 ? Math.exp(-((a / 5) ** 2)) * suave((v - .1) / .2) : 0; return [...S(a, v, -.02 * risca + .012 * Math.sin(a * .26) * suave(v)), brilhoTopo(a, v) - .55 * risca - .5 * suave((v - 1.25) / .5)]; }, ...tons, 'i'), C.cabelo, .06);
  // mecha: [ângulo, v] de cada ponto do caminho, largura e grossura em studs
  const mecha = (cam, larg, esp = .05, base = .012) => { const c = new THREE.CatmullRomCurve3(cam.map(([a, v]) => new THREE.Vector3(a / 60, v, 0)));
    malha(pai, grade(12, 44, (u, t) => { const q = c.getPoint(t), a = q.x * 60, k = u * 2 - 1, raio = RC * Math.sin(Math.min(1, q.y) * Math.PI / 2) ** .62, L = larg * (.6 + .4 * suave(t / .35)) * (1 - t ** 3.2) ** .9 / 2 + .002, corpo = suave(t / .5), aa = a + k * L / Math.max(.25, raio) / G;
      return [...S(aa, q.y, base * corpo + esp * corpo * (1 - Math.abs(k) ** 2.4) * (1 - .6 * t ** 4) - .045 * (1 - corpo)), brilhoTopo(aa, q.y) - .5 * Math.abs(k) ** 6 - .25 * suave((t - .7) / .3)]; }, ...tons, ''), C.cabelo, .06, .014); };
  for (const s of [-1, 1]) { // cortina aberta no meio: a testa aparece num triângulo pequeno e as mechas descem ao lado do rosto
    mecha([[s * 58, .3], [s * 68, .75], [s * 69, 1.2], [s * 64, s > 0 ? 1.62 : 1.7]], .3, .05, .02); mecha([[s * 88, .3], [s * 86, .75], [s * 82, 1.05], [s * 77, 1.34]], .26, .04, .015); mecha([[s * 110, .3], [s * 109, .8], [s * 110, 1.1], [s * 113, 1.42]], .24, .04, .012);
    mecha([[s * 12, .2], [s * 34, .72], [s * 47, 1.08], [s * 47, s > 0 ? 1.74 : 1.66]], .34, .07, .03);
    mecha([[s * 7, .26], [s * 17, .78], [s * 30, 1.04], [s * 36, s > 0 ? 1.4 : 1.3]], .27, .06, .055);
  }
  mecha([[-3, .3], [-6, .8], [-11, 1], [-17, 1.17]], .19, .045, .07); mecha([[4, .3], [6, .78], [13, .98], [21, 1.12]], .17, .045, .07);
  for (const [a, y, l] of [[118, 4.3, .3], [138, 4.4, .3], [158, 4.2, .34], [181, 4.36, .32], [203, 4.2, .34], [223, 4.38, .3], [243, 4.29, .3]]) mecha([[a, .3], [a, .75], [a, 1.15], [a - 3, 1 + EQ - y]], l, .045, .008); // nuca em camadas
}
function orelha(pai, s) { peca(pai, 'bola', [.12, .3, .21], [s * .645, 4.6, .03], [8, 0, s * -6], COR2.pele, { brilho: .05, linha: .014 }); peca(pai, 'bola', [.04, .16, .08], [s * .695, 4.6, .01], [8, 0, s * -6], '#f0b48c', { brilho: 0, linha: 0 }); }

// ---- rosto desenhado: no Roblox é um Decal na cabeça ----
export function desenharRosto() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round';
  for (const s of [-1, 1]) { x.save(); x.translate(512 + s * 205, 500); x.scale(s, 1); // desenhado para o lado de fora = direita
    const olho = new Path2D('M-90,-20 C-50,-44 50,-56 92,-36 C92,22 62,62 2,64 C-58,64 -90,28 -90,-20 Z');
    x.fillStyle = '#fffaf4'; x.fill(olho); x.save(); x.clip(olho);
    x.fillStyle = 'rgba(120,90,110,.28)'; x.fillRect(-110, -90, 230, 44);
    const g = x.createLinearGradient(0, -70, 0, 84); g.addColorStop(0, '#2c1a14'); g.addColorStop(.55, '#6b4024'); g.addColorStop(1, '#c08144'); x.fillStyle = g; x.beginPath(); x.ellipse(-6, 4, 48, 62, 0, 0, 7); x.fill();
    x.fillStyle = '#170f12'; x.beginPath(); x.ellipse(-6, 4, 21, 31, 0, 0, 7); x.fill(); x.restore();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-6 + s * -17, -16, 13, 15, 0, 0, 7); x.fill(); x.globalAlpha = .75; x.beginPath(); x.ellipse(-6 + s * 15, 32, 7, 8, 0, 0, 7); x.fill(); x.globalAlpha = 1;
    x.fillStyle = '#231820'; x.fill(new Path2D('M-104,-12 C-60,-56 54,-76 108,-50 C110,-38 106,-30 98,-26 C50,-46 -50,-36 -100,-6 C-106,-6 -107,-9 -104,-12 Z')); // cílio
    x.strokeStyle = 'rgba(70,40,40,.55)'; x.lineWidth = 7; x.stroke(new Path2D('M-34,70 C0,78 36,72 58,54'));
    x.fillStyle = '#4d2f20'; x.fill(new Path2D('M-116,-74 C-50,-92 50,-138 122,-138 C130,-124 126,-108 114,-102 C50,-100 -40,-54 -106,-42 C-118,-48 -122,-64 -116,-74 Z')); x.restore(); } // sobrancelha
  x.strokeStyle = 'rgba(190,110,80,.75)'; x.lineWidth = 9; x.stroke(new Path2D('M498,664 C508,674 522,674 530,666'));
  x.strokeStyle = '#5b2c28'; x.lineWidth = 12; x.stroke(new Path2D('M452,772 C480,774 544,774 574,768')); return c;
}

export function criarNinja2() {
  const raiz = new THREE.Group(), j = {}, W = {}, C = COR2;
  for (const [nome, [pai, p]] of Object.entries(JUNTAS)) { const a = pai ? JUNTAS[pai][1] : [0, 0, 0], g = new THREE.Group(); g.userData.base = new THREE.Vector3(p[0] - a[0], p[1] - a[1], p[2] - a[2]); g.position.copy(g.userData.base); (pai ? j[pai] : raiz).add(g); j[nome] = g; const m = new THREE.Group(); m.position.set(-p[0], -p[1], -p[2]); g.add(m); W[nome] = m; }
  const P = (n, ...r) => peca(W[n], ...r), B = (n, tam, pos, cor, o, rot) => peca(W[n], 'bloco', tam, pos, rot, cor, o), fino = { r: .02, linha: 0 };

  // quadril, cinto e bolsas
  B('Root', [2, .44, 1], [0, 2.18, 0], C.preto);
  B('Root', [2.1, .22, 1.1], [0, 2.34, 0], C.couro, { r: .05, brilho: .3 });
  B('Root', [.46, .3, .1], [0, 2.34, -.57], C.metal, { r: .05, brilho: .9 }); B('Root', [.24, .12, .06], [0, 2.34, -.62], C.couroEsc, fino);
  for (const s of [-1, 1]) {
    B('Root', [.38, .5, .28], [s * .78, 2.02, -.64], C.couro, { r: .08, brilho: .3 }, [0, 0, s * -3]); B('Root', [.43, .2, .33], [s * .785, 2.22, -.645], C.couroEsc, { r: .07, brilho: .3 }, [0, 0, s * -3]);
    P('Root', 'bola', [.08, .08, .05], [s * .78, 2.13, -.815], [0, 0, 0], C.metal, { brilho: .9, linha: 0 });
    B('Root', [.6, .44, .28], [s * .4, 2.2, .67], C.couro, { r: .09, brilho: .3 }); B('Root', [.65, .2, .33], [s * .4, 2.36, .675], C.couroEsc, { r: .07, brilho: .3 }); P('Root', 'bola', [.08, .08, .05], [s * .4, 2.28, .85], [0, 0, 0], C.metal, { brilho: .9, linha: 0 });
  }
  // poncho: corpo, barra e bolso
  B('Waist', [2.02, 1.58, 1.02], [0, 3.2, 0], C.cinza, { r: .1 }); B('Waist', [2.1, .16, 1.1], [0, 2.53, 0], C.cinzaEsc, { r: .06 });
  B('Waist', [.92, .5, .08], [0, 2.86, -.52], C.oliva, { r: .05 }); B('Waist', [.98, .12, .12], [0, 3.09, -.525], C.cinzaEsc, { r: .04 });
  for (const s of [-1, 1]) { B('Waist', [.035, .56, .02], [s * .74, 3.2, -.512], C.cinzaEsc, fino, [0, 0, s * -20]); B('Waist', [.035, .62, .02], [s * .6, 2.98, .512], C.cinzaEsc, fino, [0, 0, s * 16]); }
  // cachecol: quatro voltas, de baixo para cima
  const V = o => volta(W.Waist, o);
  V({ rx: .84, rz: .7, yT: 3.72, yL: 4.0, yF: 3.47, h: .36, hF: .46, e: .13, bico: 3, torto: .02, fase: 1 });
  V({ rx: .82, rz: .7, yT: 3.92, yL: 4.05, yF: 3.72, h: .34, hF: .42, e: .15, bico: 1.8, torto: -.05, fase: 2.4 });
  V({ rx: .74, rz: .66, yT: 4.02, yL: 4.12, yF: 3.92, h: .32, hF: .36, e: .15, bico: 1.5, torto: .05, fase: 4 });
  V({ rx: .66, rz: .62, yT: 4.1, yL: 4.17, yF: 4.08, h: .26, hF: .26, e: .13, bico: 1.4, torto: -.02, fase: 5.2 });

  // cabeça, rosto e cabelo
  P('Neck', 'cabeca', [1.24, 1.2, 1.24], [0, 4.6, 0], [0, 0, 0], C.pele, { brilho: .08 });
  const t = new THREE.CanvasTexture(desenharRosto()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const ang = 110 * G, rosto = new THREE.Mesh(new THREE.CylinderGeometry(.626, .626, 1.02, 48, 1, true, Math.PI - ang / 2, ang), material2('#ffffff', 0, { id: 'rosto', map: t, transparent: true, depthWrite: false })); rosto.position.set(0, 4.56, 0); rosto.renderOrder = -1; W.Neck.add(rosto);
  orelha(W.Neck, 1); orelha(W.Neck, -1); cabelo(W.Neck);

  for (const [L, s] of [['Right', 1], ['Left', -1]]) {
    const o = L + 'Shoulder', c = L + 'Elbow', p = L + 'Wrist';
    B(o, [1.02, 1.02, 1.02], [s * 1.5, 3.5, 0], C.cinza, { r: .12 });
    B(c, [1.12, .3, 1.12], [s * 1.5, 2.98, 0], C.cinza, { r: .1 }); B(c, [1.16, .13, 1.16], [s * 1.5, 2.83, 0], C.cinzaEsc, { r: .05 });
    B(c, [.98, .62, .98], [s * 1.5, 2.6, 0], C.verde, { r: .07 }); B(c, [1.04, .13, 1.04], [s * 1.5, 2.36, 0], C.verdeEsc, { r: .05 });
    B(p, [.92, .34, .92], [s * 1.5, 2.14, 0], C.pele, { r: .12, brilho: .08 });
    const q = L + 'Hip', k = L + 'Knee', e = L + 'Ankle', x = s * .5;
    B(q, [.98, .94, 1], [x, 1.58, 0], C.preto, { r: .07 }); B(k, [1.04, .46, 1.04], [x, .96, 0], C.preto, { r: .09 });
    for (let i = 0; i < 3; i++) B(k, [.96, .15, .96], [x, .7 - i * .12, 0], i % 2 ? C.faixaSombra : C.faixa, { r: .05, linha: .012 }, [0, 0, i % 2 ? 2 : -2]);
    B(k, [1.02, .14, 1.02], [x, .36, 0], C.marinho, { r: .05 });
    B(e, [.9, .22, 1.04], [x, .19, -.06], C.pele, { r: .08, brilho: .08 }); B(e, [1, .1, 1.22], [x, .05, -.08], C.marinhoEsc, { r: .04 }); B(e, [1, .3, .66], [x, .18, .18], C.marinho, { r: .07 }); B(e, [1, .12, .2], [x, .28, -.24], C.marinho, { r: .05 });
    for (const d of [-.22, 0, .22]) B(e, [.022, .12, .02], [x + d, .19, -.582], C.peleSombra, fino);
  }
  for (const [y, cor] of [[1.86, C.faixa], [1.73, C.marinho], [1.6, C.faixa]]) B('RightHip', [1.04, .13, 1.06], [.5, y, 0], cor, { r: .05, linha: .012 });
  B('RightHip', [.22, .62, .44], [1.1, 1.58, 0], C.marinho, { r: .07, brilho: .3 }); B('RightHip', [.27, .24, .49], [1.1, 1.82, 0], C.marinhoEsc, { r: .06, brilho: .3 }); P('RightHip', 'bola', [.05, .08, .08], [1.24, 1.74, 0], [0, 0, 0], C.metal, { brilho: .9, linha: 0 });
  return { raiz, j };
}

// Leva um objeto de peças simples (tronco, kunai, estrela) para o mesmo estilo: material de desenho e contorno.
export function estilizar(obj, linha = .014, brilho = .1) {
  const l = []; obj.traverse(m => m.isMesh && l.push(m));
  for (const m of l) { const cor = '#' + m.material.color.getHexString(); m.material = material2(cor, brilho); const c = new THREE.Mesh(m.geometry, linhaDe(cor)); c.scale.set(m.scale.x + linha * 2, m.scale.y + linha * 2, m.scale.z + linha * 2); c.position.copy(m.position); c.quaternion.copy(m.quaternion); m.parent.add(c); }
  return obj;
}
