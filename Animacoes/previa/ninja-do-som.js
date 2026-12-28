// Ninja do som: rosto enfaixado com um olho de fora, capa de chuva japonesa de palha (mino) nas costas e arma de som presa no braço direito, junto da mão.
// Usa o mesmo esqueleto (JUNTAS) e as mesmas medidas do Ninja-com-poncho, com as partes do corpo separadas.
import * as THREE from 'three';
import { JUNTAS, geo } from './modelo.js';
import { material2, nivel } from './ninja-v2.js';
export const CORS = {
  pele: '#ffcfa6', peleSombra: '#e2a27a', faixa: '#f1ebda', faixaSombra: '#c9bfa8', roupa: '#a196b3', roupaEsc: '#7d7191', roupaLuz: '#c3b9d2',
  tira: '#34373f', tiraEsc: '#23252c', palha: '#d9bf84', palhaSombra: '#a07c44', palhaLuz: '#f2dfaa', camuflado: '#a5acbb', mancha: '#474253',
  sandalia: '#2f3650', sandaliaEsc: '#1f2437', metal: '#b9c3d3', metalEsc: '#7c879b', fenda: '#2a2d3a', linha: '#1d1a26',
};
const G = Math.PI / 180, C = CORS, lim = x => Math.min(1, Math.max(0, x)), suave = x => (x = lim(x), x * x * (3 - 2 * x));
const LINHA = .02, matLinha = {};
const linhaDe = cor => { const c = new THREE.Color(cor).multiplyScalar(.2).lerp(new THREE.Color(C.linha), .5), k = c.getHexString(); return matLinha[k] ??= new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }); };

// ---- peças básicas (mesmo acabamento do primeiro ninja) ----
const blocos = {};
function bloco(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); const S = nivel.leve ? 1 : 4, k = [w, h, d, r, S].map(x => x.toFixed(3)).join(); if (blocos[k]) return blocos[k];
  const n = 2 * S + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, a = new THREE.Vector3(), b = new THREE.Vector3(), H = [w / 2, h / 2, d / 2];
  const mapa = (x, H) => { const i = Math.round((x + .5) * n); return i <= S ? -H + r * i / S : H - r * (n - i) / S; };
  for (let i = 0; i < p.count; i++) { a.set(mapa(p.getX(i), H[0]), mapa(p.getY(i), H[1]), mapa(p.getZ(i), H[2])); b.set(...['x', 'y', 'z'].map((e, j) => Math.max(-H[j] + r, Math.min(H[j] - r, a[e])))); a.sub(b).normalize(); q.setXYZ(i, a.x, a.y, a.z); a.multiplyScalar(r).add(b); p.setXYZ(i, a.x, a.y, a.z); }
  return blocos[k] = g;
}
function peca(pai, tipo, tam, pos, rot = [0, 0, 0], cor = C.roupa, { r = .07, brilho = .12, linha = LINHA } = {}) {
  const eb = tipo === 'bloco', m = new THREE.Mesh(eb ? bloco(...tam, r) : geo[tipo], material2(cor, brilho)); if (!eb) m.scale.set(...tam);
  m.position.set(...pos); m.rotation.set(rot[0] * G, rot[1] * G, rot[2] * G); m.castShadow = m.receiveShadow = true; pai.add(m);
  if (linha) { const t = tam.map(x => x + linha * 2), c = new THREE.Mesh(eb ? bloco(...t, r + linha) : geo[tipo], linhaDe(cor)); if (!eb) c.scale.set(...t); c.position.copy(m.position); c.rotation.copy(m.rotation); pai.add(c); }
  return m;
}
// ---- panos: superfícies lisas com o desenho todo na textura ----
// forma(u, v) dá [x, y, z]; pinta(u, v) dá a cor [r, g, b]. No Roblox cada textura é a TextureID da peça.
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mistura = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
function pintar(ctx, x0, y0, w, h, pinta) { const d = ctx.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = pinta((i + .5) / w, 1 - (j + .5) / h), k = (j * w + i) * 4; d.data[k] = c[0]; d.data[k + 1] = c[1]; d.data[k + 2] = c[2]; d.data[k + 3] = 255; } ctx.putImageData(d, x0, y0); }
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const ATLAS = 2048, VAGAS = 8, FOLHAS = { panos: [ATLAS, VAGAS], palha: [1024, 4] }, vaga = (k, [A, V] = FOLHAS.panos) => [Math.floor(k * A / V), Math.floor((k + 1) * A / V)]; // cada imagem é dividida em tiras, uma por peça
function pano(pai, forma, [A, B], fecha, { cabeca, folha = cabeca ? 'cabeca' : 'panos', k = 0, linha = LINHA, grupo, cor, brilho = .05 }) {
  const p = [], uv = [], ind = [], [y0, y1] = vaga(k, FOLHAS[folha]); for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const u = i / A, v = j / B; p.push(...forma(u, v)); uv.push(u, cabeca ? v : 1 - (y1 - 3 - v * (y1 - y0 - 6)) / (cabeca ? 1 : FOLHAS[folha][0])); if (i < A && j < B) { const n = j * (A + 1) + i, m = n + A + 1; ind.push(n, n + 1, m, n + 1, m + 1, m); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals();
  const n = g.attributes.normal, une = (x, y) => { const v = new THREE.Vector3(n.getX(x) + n.getX(y), n.getY(x) + n.getY(y), n.getZ(x) + n.getZ(y)).normalize(); n.setXYZ(x, ...v); n.setXYZ(y, ...v); };
  for (let j = 0; j <= B; j++) une(j * (A + 1), j * (A + 1) + A); if (fecha) for (let i = 0; i <= A; i++) une(i, B * (A + 1) + i);
  const t = texturas(), m = new THREE.Mesh(g, material2('#ffffff', brilho, { id: folha, map: t[folha], side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData = { grupo, folha }; pai.add(m);
  const o = g.clone(), q = o.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) + n.getX(i) * linha, q.getY(i) + n.getY(i) * linha, q.getZ(i) + n.getZ(i) * linha); pai.add(new THREE.Mesh(o, linhaDe(cor)));
}
// faixas: tiras todas da mesma largura; s = altura medida em tiras
const FX = [rgb(C.faixa), rgb('#a89a7e'), rgb('#6f6452')];
const tira = s => { const f = s - Math.floor(s); return mistura(mistura(FX[0], FX[1], .5 * suave((f - .72) / .28)), FX[2], .8 * (1 - suave((Math.min(f, 1 - f) - .025) / .03))); };

// ---- cabeça: uma peça lisa; as faixas e o olho são desenhados ----
const PERFIL = (() => { const l = [[.655, 3.98, 0]]; for (let i = 1; i <= 20; i++) { const [R, Y, q] = l.at(-1), y = 3.98 + .9 * i / 20; l.push([.655, y, q + y - Y]); }
  for (let i = 1; i <= 80; i++) { const t = i / 80 * Math.PI / 2, r = .655 * Math.cos(t) ** .72, y = 4.88 + .5 * Math.sin(t) ** .85, [R, Y, q] = l.at(-1); l.push([i === 80 ? 0 : r, y, q + Math.hypot(r - R, y - Y)]); } return l; })(), ARCO = PERFIL.at(-1)[2];
const perfil = v => { const q = v * ARCO; let i = 1; while (i < PERFIL.length - 1 && PERFIL[i][2] < q) i++; const a = PERFIL[i - 1], b = PERFIL[i], k = (q - a[2]) / (b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
const cranio = (u, v) => { const [r, y] = perfil(v), a = u * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; };
// Três voltas de faixa reta que se cruzam: a de cima sobe para a esquerda, a de baixo desce, e uma por dentro passa na têmpora.
// O olho fica no vão entre elas, então a abertura não é um furo: cada borda é a beirada de uma faixa que continua pela cabeça.
const cruza = X => -X / .655 + .29, bordaCima = X => 4.52 + .3 * cruza(X), bordaBaixo = X => 4.52 - .13 * cruza(X), bordaDentro = y => 57 + 62 * (y - 4.6); // graus
export function desenharCabeca() {
  const W = 4096, H = 2048, base = document.createElement('canvas'), c = document.createElement('canvas'); base.width = W / 2; base.height = H / 2; c.width = W; c.height = H;
  const perf = Array.from({ length: H / 2 }, (_, j) => perfil((j + .5) / (H / 2))), PE = rgb(C.pele), SO = rgb('#8a5a48'), LI = FX[2];
  pintar(base.getContext('2d'), 0, 0, W / 2, H / 2, (u, v) => { const [r, y] = perf[Math.min(H / 2 - 1, Math.floor(v * H / 2))], a = u * Math.PI * 2, X = Math.sin(a) * r;
    const cima = y - bordaCima(X), baixo = bordaBaixo(X) - y; if (cima > 0) return tira(cima / .19); if (baixo > 0) return tira(-baixo / .19);
    const g = (u - .5) * 360, d = (g < -90 ? g + 360 : g) - bordaDentro(y), sombra = suave(1 + cima / .07); // a faixa de cima faz sombra no que está embaixo
    if (d > 0) return mistura(mistura(tira(d / 16.6), FX[1], .28), LI, .4 * sombra);
    return mistura(mistura(PE, SO, .42 * sombra + .3 * suave(1 + d / 7)), SO, .22 * suave(1 - (y - bordaBaixo(X)) / .03)); });
  const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(base, 0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  const px = g => W * (.5 + g / 360), py = y => H * (1 - (y - 3.98) / ARCO), pele = new Path2D(), Xg = g => -Math.sin(g * G) * .655;
  for (let g = -16; g <= 60; g++) pele.lineTo(px(g), py(bordaCima(Xg(g)) - .012)); for (let g = 60; g >= -16; g--) pele.lineTo(px(g), py(bordaBaixo(Xg(g)) + .012)); pele.closePath();
  x.save(); x.clip(pele);
  x.translate(px(26.5), py(4.572)); x.scale(W / 360 * 110 / 1024 * 1.24, H / ARCO * 1.02 / 1024 * 1.24);
  const olho = new Path2D('M-88,-10 C-40,-34 46,-44 98,-34 C98,18 60,50 4,52 C-54,50 -84,24 -88,-10 Z');
  x.fillStyle = '#fffaf0'; x.fill(olho); x.save(); x.clip(olho); x.fillStyle = 'rgba(100,60,80,.28)'; x.fillRect(-110, -60, 230, 34);
  const g = x.createLinearGradient(0, -50, 0, 60); g.addColorStop(0, '#1d1a24'); g.addColorStop(.6, '#443d4e'); g.addColorStop(1, '#8a7f95'); x.fillStyle = g; x.beginPath(); x.ellipse(-4, 2, 42, 50, 0, 0, 7); x.fill();
  x.fillStyle = '#0e0c12'; x.beginPath(); x.ellipse(-4, 2, 17, 23, 0, 0, 7); x.fill(); x.restore();
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-20, -14, 12, 13, 0, 0, 7); x.fill();
  x.fillStyle = '#231820'; x.fill(new Path2D('M-102,-4 C-60,-42 50,-64 114,-54 C116,-42 110,-30 100,-26 C50,-34 -46,-24 -98,2 C-104,2 -105,-1 -102,-4 Z'));
  x.strokeStyle = 'rgba(70,40,40,.5)'; x.lineWidth = 7; x.stroke(new Path2D('M-50,70 C-10,82 34,78 66,58'));
  x.fillStyle = '#4a3a3c'; x.fill(new Path2D('M-118,-44 C-60,-70 40,-112 122,-110 C134,-94 128,-78 112,-74 C50,-74 -40,-36 -104,-14 C-118,-20 -124,-36 -118,-44 Z')); x.restore();
  return c;
}
const cabeca = pai => pano(pai, cranio, nivel.leve ? [40, 24] : [96, 64], false, { cabeca: true, grupo: 'Head', cor: C.faixa });

// ---- camuflado: manchas arredondadas de borda limpa ----
const ruido = i => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
function manchas(L, h0, h1, passo, sem) { // L = volta completa, em studs (repete); devolve 0..1
  const nx = Math.max(2, Math.round(L / passo)), ny = Math.ceil((h1 - h0) / passo) + 1, l = []; let n = sem * 100;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = passo * (.27 + .16 * ruido(++n)); l.push([(i + (j % 2) * .5 + .35 * (ruido(++n) - .5)) * L / nx, h0 + (j + .3 * (ruido(++n) - .5)) * passo * .95, r, ruido(++n) * 6.3]); }
  return (s, h) => { let m = 0; for (const [a, b, r, f] of l) { let d = (s - a) % L; if (d > L / 2) d -= L; if (d < -L / 2) d += L; const e = (h - b) * 1.35; if (Math.abs(d) > r * 1.6 || Math.abs(e) > r * 1.6) continue; const t = Math.atan2(e, d), R = r * (1 + .2 * Math.sin(2 * t + f) + .16 * Math.sin(3 * t - f * 2)); m = Math.max(m, 1 - suave((Math.hypot(d, e) - R) / .018 + .5)); } return m; };
}
const CA = [rgb(C.camuflado), rgb(C.mancha), rgb('#2f2b3c')];

// cachecol: três voltas largas de pano, caindo em V na frente (mesmo caimento do Ninja-com-poncho)
const VOLTAS = [
  { rx: .85, rz: .72, yT: 3.74, yL: 3.98, yF: 3.46, h: .42, hF: .56, e: .15, bico: 2.8, torto: .02, fase: 1 },
  { rx: .82, rz: .7, yT: 3.98, yL: 4.07, yF: 3.8, h: .4, hF: .5, e: .16, bico: 1.7, torto: -.05, fase: 2.4 },
  { rx: .72, rz: .67, yT: 4.12, yL: 4.18, yF: 4.05, h: .32, hF: .34, e: .15, bico: 1.4, torto: .03, fase: 4 }];
const pregaDe = (a, q, f) => Math.sin(q * 3 + a * 2 + f) * .5 + Math.sin(q * 2 - a * 3 + f * 2) * .5;
const voltaForma = ({ rx, rz, yT, yL, yF, h, hF, e, torto, bico, fase }) => (u, v) => { const a = u * Math.PI * 2, f = Math.cos(a), fr = Math.max(0, f) ** bico, tr = Math.max(0, -f) ** 1.4, y0 = yL + (yF - yL) * fr + (yT - yL) * tr + torto * Math.sin(a), H = (h + (hF - h) * fr) / 2, q = v * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), sq = Math.sign(s) * Math.abs(s) ** .8, fora = e * c * (1 + .13 * pregaDe(a, q, fase)) - .1 * H * sq;
  return [-Math.sin(a) * (rx + fora), y0 + H * sq, -f * (rz + fora) + .03]; };
const voltaPinta = ({ fase }, i) => { const m = manchas(4.7, 0, 1.4, .94, i + 8); return (u, v) => { const a = u * Math.PI * 2, q = v * Math.PI * 2, s = Math.sin(q), sombra = .62 * suave((-s - .15) / .6) + .08 * Math.max(0, -pregaDe(a, q, fase)); return mistura(mistura(mistura(CA[0], CA[1], m(u * 4.7, v * 1.4)), CA[2], Math.min(.8, sombra)), [255, 255, 255], .12 * suave((s - .1) / .6)); }; };
// calça: perna fofa, seção quase quadrada
const LP = 3.6, pernaForma = (x0, y1, y0, larg) => (u, v) => { const a = u * Math.PI * 2, c = Math.sin(a), s = Math.cos(a), q = 1 / (Math.abs(c) ** 7 + Math.abs(s) ** 7) ** (1 / 7), w = 1 - v, y = y1 + (y0 - y1) * Math.min(1, w / .92), t = (y1 - y) / (y1 - y0), k = w > .92 ? 1 - (w - .92) / .08 * .3 : 1, R = larg / 2 * q * (1 + .06 * Math.sin(t * Math.PI)) * (1 - .1 * suave((t - .82) / .18)) * k; return [x0 + c * R, y, s * R]; };
const pernaPinta = (y1, y0, sem) => { const m = manchas(LP, .6, 2.2, .74, sem); return (u, v) => { const t = Math.min(1, (1 - v) / .92); return mistura(mistura(CA[0], CA[1], m(u * LP, y1 + (y0 - y1) * t)), CA[2], .35 * suave((t - .8) / .2)); }; };
const canelaForma = x0 => pernaForma(x0, .8, .36, .93), canelaPinta = (u, v) => { const a = u * Math.PI * 2; return tira((v * .44 + .02 * Math.sin(a)) / .135 + .2); };
export function desenharPanos() { // vagas 0-2 cachecol, 3-6 calça, 7 canelas
  const c = document.createElement('canvas'); c.width = c.height = ATLAS; const x = c.getContext('2d'), P = [...VOLTAS.map(voltaPinta), pernaPinta(2.04, 1.12, 11), pernaPinta(1.36, .72, 11), pernaPinta(2.04, 1.12, 17), pernaPinta(1.36, .72, 17), canelaPinta];
  P.forEach((f, k) => { const [a, b] = vaga(k); pintar(x, 0, a, ATLAS, b - a, f); }); return c;
}
let _tex; const texturas = () => _tex ??= { cabeca: tex(desenharCabeca()), panos: tex(desenharPanos()), palha: tex(desenharPalha()) };
const cachecol = pai => VOLTAS.forEach((o, k) => pano(pai, voltaForma(o), nivel.leve ? [48, 14] : [120, 40], true, { k, grupo: 'Cachecol', cor: C.camuflado }));

// ---- capa de palha (mino): três camadas de feixes caindo retos, com a barra aparada e uma corda na gola ----
const LC = 5.2, FEIXES = 34; // volta da capa em studs e feixes por volta
const CAMADAS = [ // de baixo para cima: altura de cima e de baixo, largura e fundura em cima e embaixo
  { y1: 3.2, y0: 1.98, rx: [.92, 1.1], rz: [.2, .3], z: .74 },
  { y1: 3.82, y0: 2.68, rx: [.96, 1.14], rz: [.22, .33], z: .78 },
  { y1: 4.36, y0: 3.36, rx: [.72, 1.17], rz: [.17, .36], z: .8 }];
const feixe = (u, sem) => { const f = u * FEIXES, i = Math.floor(f) % FEIXES, k = f - Math.floor(f); return [k, ruido(i + 1 + sem * 50), i]; };
const capaForma = ({ y1, y0, rx, rz, z }, sem) => (u, v) => { const a = u * Math.PI * 2, c = Math.sin(a), s = Math.cos(a), q = 1 / (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (1 / 3), [k, acaso] = feixe(u, sem), barriga = Math.sqrt(Math.max(0, 1 - (2 * k - 1) ** 2));
  const t = 1 - Math.max(0, v - .06) / .94, dentro = v < .06 ? .62 + .38 * v / .06 : 1, cai = Math.sin(t * Math.PI / 2) ** .8, topo = suave((1 - v) / .1), R = q * dentro * (.55 + .45 * topo), borda = .018 * barriga * suave(t / .4);
  return [c * (rx[0] + (rx[1] - rx[0]) * cai) * R + c * borda, y1 + (y0 - y1) * t - (.05 * barriga + .07 * acaso) * suave((t - .55) / .45) + (v < .06 ? .05 * (1 - v / .06) : 0), z + s * (rz[0] + (rz[1] - rz[0]) * cai) * R + s * borda]; };
const PA = [rgb(C.palha), rgb(C.palhaSombra), rgb(C.palhaLuz), rgb('#6b5230')];
const capaPinta = (_, sem) => (u, v) => { const [k, acaso, i] = feixe(u, sem), t = 1 - v, fio = ruido(Math.floor(u * FEIXES * 5) % (FEIXES * 5) + 700 + sem * 200), beira = Math.min(k, 1 - k);
  let c = mistura(PA[0], fio > .5 ? PA[2] : PA[1], .3 * Math.abs(fio - .5) * 2); c = mistura(c, acaso > .5 ? PA[2] : PA[1], .16 * Math.abs(acaso - .5) * 2);
  c = mistura(c, PA[1], .75 * (1 - suave((beira - .02) / .07)) * (.35 + .65 * suave((t - .25) / .6))); c = mistura(c, PA[2], .3 * suave((t - .72) / .2)); // vão entre feixes, pontas claras
  if (sem < 2) c = mistura(c, PA[1], .7 * (1 - suave((t - .4) / .22))); // sombra da camada de cima
  return v < .055 ? mistura(c, PA[3], .75) : c; };
const cordaForma = (u, v) => { const a = u * Math.PI * 2, q = v * Math.PI * 2, c = Math.sin(a), s = Math.cos(a), e = .085 * (1 + .1 * Math.sin(u * 2 * Math.PI * 22 + q)); return [c * (.74 + e * Math.cos(q)), 4.3 + e * Math.sin(q), .8 + s * (.2 + e * Math.cos(q))]; };
const cordaPinta = (u, v) => { const f = (u * 22 + v) % 1; return mistura(PA[0], PA[1], .9 * (1 - suave((Math.min(f, 1 - f) - .04) / .16))); };
export function desenharPalha() { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'); [...CAMADAS.map(capaPinta), cordaPinta].forEach((f, k) => { const [a, b] = vaga(k, FOLHAS.palha); pintar(x, 0, a, 2048, b - a, f); }); return c; }
function capa(pai) { const o = { folha: 'palha', grupo: 'CapaDePalha', cor: C.palha, linha: .016 }; // coordenadas do personagem em pé
  CAMADAS.forEach((d, k) => pano(pai, capaForma(d, k), nivel.leve ? [FEIXES * 4, 12] : [FEIXES * 8, 36], false, { ...o, k })); pano(pai, cordaForma, nivel.leve ? [66, 6] : [176, 14], true, { ...o, k: 3 }); }

// ---- arma de som: placa de metal com fendas, presa no antebraço direito e chegando na mão ----
function armaDeSom(pai) {
  const g = new THREE.Group(); g.position.set(2.05, 2.46, 0); pai.add(g); const P = (d, ...r) => { const m = peca(d, ...r); m.userData.grupo = 'ArmaDeSom'; return m; };
  for (const y of [.3, -.16]) P(pai, 'bloco', [1.13, .13, 1.13], [1.5, 2.46 + y, 0], [0, 0, 0], C.tira, { r: .04, brilho: .3, linha: .012 });
  P(g, 'bloco', [.1, .84, .8], [0, 0, 0], [0, 0, 0], C.metalEsc, { r: .05, brilho: .5 });
  const placa = new THREE.Group(); g.add(placa); // esta parte vibra
  const Q = (...r) => { const m = peca(placa, ...r); m.userData.grupo = 'PlacaDeSom'; return m; };
  Q('bloco', [.14, .96, .92], [.1, 0, 0], [0, 0, 0], C.metal, { r: .06, brilho: .7 }); Q('bloco', [.05, .66, .66], [.165, 0, 0], [0, 0, 0], C.metalEsc, { r: .025, brilho: .4, linha: 0 });
  for (const z of [-.225, -.075, .075, .225]) Q('bloco', [.04, .54, .075], [.185, 0, z], [0, 0, 0], C.fenda, { r: .018, linha: 0, brilho: .02 });
  for (const y of [-.395, .395]) for (const z of [-.375, .375]) Q('bola', [.05, .1, .1], [.175, y, z], [0, 0, 0], C.metalEsc, { linha: 0, brilho: .8 });
  return { grupo: g, placa };
}

export function criarNinjaSom() {
  const raiz = new THREE.Group(), j = {}, W = {};
  for (const [nome, [pai, p]] of Object.entries(JUNTAS)) { const a = pai ? JUNTAS[pai][1] : [0, 0, 0], g = new THREE.Group(); g.userData.base = new THREE.Vector3(p[0] - a[0], p[1] - a[1], p[2] - a[2]); g.position.copy(g.userData.base); (pai ? j[pai] : raiz).add(g); j[nome] = g; const m = new THREE.Group(); m.position.set(-p[0], -p[1], -p[2]); g.add(m); W[nome] = m; }
  const B = (n, tam, pos, cor, o, rot) => peca(W[n], 'bloco', tam, pos, rot, cor, o), fino = { r: .02, linha: 0 };
  const solto = (n, p, nome) => { const g = new THREE.Group(), d = new THREE.Group(); g.position.set(...p); d.position.set(-p[0], -p[1], -p[2]); g.add(d); W[n].add(g); g.name = nome; return [g, d]; }; // peça que balança sozinha

  // saia do quimono e faixa da cintura
  B('Root', [2.08, .54, 1.08], [0, 2.08, 0], C.roupa, { r: .09 }); B('Root', [2.12, .1, 1.12], [0, 1.86, 0], C.roupaEsc, { r: .04 });
  B('Root', [2.12, .24, 1.12], [0, 2.4, 0], C.tira, { r: .06, brilho: .2 }); B('Root', [.36, .32, .2], [.04, 2.4, -.6], C.tira, { r: .09, brilho: .2 });
  const [cinto, cd] = solto('Root', [.04, 2.36, -.62], 'Cinto');
  for (const [x, a, h] of [[.19, 9, .86], [-.14, -7, 1.02]]) peca(cd, 'bloco', [.24, h, .07], [x, 2.34 - h / 2, -.64], [0, 0, a], C.tira, { r: .03, brilho: .2 }).userData.grupo = 'Cinto';
  // quimono com a gola cruzada
  B('Waist', [2.02, 1.52, 1.02], [0, 3.24, 0], C.roupa, { r: .1 });
  B('Waist', [.26, 1.72, .07], [.02, 3.16, -.515], C.tira, { r: .03, brilho: .2 }, [0, 0, 31]); B('Waist', [.24, .8, .05], [.36, 3.52, -.505], C.tira, { r: .02, brilho: .2 }, [0, 0, -31]);
  for (const [x, y, a, h] of [[-.62, 2.96, 24, .5], [.74, 3.0, -16, .44], [-.8, 3.2, 12, .4]]) B('Waist', [.035, h, .02], [x, y, -.512], C.roupaEsc, fino, [0, 0, a]);
  cachecol(W.Waist);
  const [mt, md] = solto('Waist', [0, 4.1, .55], 'CapaDePalha'); capa(md); cabeca(W.Neck);

  for (const [L, s] of [['Right', 1], ['Left', -1]]) {
    const o = L + 'Shoulder', c = L + 'Elbow', p = L + 'Wrist', x = s * 1.5;
    B(o, [1.02, 1.04, 1.02], [x, 3.5, 0], C.roupa, { r: .12 }); B(o, [.035, .44, .02], [x - s * .2, 3.3, -.512], C.roupaEsc, fino, [0, 0, s * 14]);
    B(c, [1.05, .82, 1.05], [x, 2.68, 0], C.roupa, { r: .1 }); B(c, [1.1, .13, 1.1], [x, 2.33, 0], C.roupaEsc, { r: .05 });
    B(p, [.92, .34, .92], [x, 2.14, 0], C.pele, { r: .12, brilho: .08 });
    const q = L + 'Hip', k = L + 'Knee', e = L + 'Ankle', y = s * .5;
    const v = s > 0 ? 3 : 5, res = nivel.leve ? [40, 8] : [80, 24];
    pano(W[q], pernaForma(y, 2.04, 1.12, .97), res, false, { k: v, cor: C.camuflado }); pano(W[k], pernaForma(y, 1.36, .72, 1), res, false, { k: v + 1, cor: C.camuflado }); pano(W[k], canelaForma(y), res, false, { k: 7, cor: C.faixa, linha: .014 });
    B(k, [1, .16, 1], [y, .4, 0], C.sandalia, { r: .05, brilho: .2 });
    B(e, [.9, .22, 1.04], [y, .19, -.06], C.pele, { r: .08, brilho: .08 }); B(e, [1, .1, 1.22], [y, .05, -.08], C.sandaliaEsc, { r: .04 }); B(e, [1, .32, .72], [y, .19, .15], C.sandalia, { r: .07, brilho: .2 }); B(e, [1, .13, .2], [y, .28, -.27], C.sandalia, { r: .05 });
    for (const d of [-.22, 0, .22]) B(e, [.022, .12, .02], [y + d, .19, -.582], C.peleSombra, fino);
  }
  return { raiz, j, arma: armaDeSom(W.RightElbow), capa: mt, cinto };
}

// pulso: quanto a placa salta | vento: quanto a capa levanta | t: balanço
export function moverSoltos(n, { pulso = 0, vento = 0, t = 0 } = {}) {
  n.arma.placa.position.x = pulso * .13; const e = 1 + .05 * Math.max(0, pulso); n.arma.placa.scale.set(1, e, e);
  const J = n.j, tras = J.Root.rotation.x % (Math.PI * 2) + J.Waist.rotation.x; // deitado para trás: a capa pende longe do corpo
  n.capa.rotation.x = -Math.min(.9, Math.max(0, Math.min(tras, 1)) * .7 + vento) - .025 * (1 + Math.sin(t * 3.2)); n.capa.rotation.z = .02 * Math.sin(t * 2.3);
  n.cinto.rotation.x = Math.min(1.5, Math.max(0, J.RightHip.rotation.x, J.LeftHip.rotation.x) * .85); // as pontas da faixa acompanham a coxa
}
