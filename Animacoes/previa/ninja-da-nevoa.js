// Ninja da névoa com máscara: máscara branca, cabelo loiro espetado e comprido, regata escura, cachecol branco e malha listrada.
// Usa o mesmo esqueleto (JUNTAS) e as mesmas medidas dos outros ninjas, com as partes do corpo separadas.
import * as THREE from 'three';
import { JUNTAS, geo } from './modelo.js';
import { material2, nivel } from './ninja-v2.js';
export const CORS = {
  cabelo: '#beb27b', cabeloSombra: '#80734a', cabeloLuz: '#e6deb2', mascara: '#f6f4ee', triangulo: '#2f6b63', risco: '#7d2234', olho: '#1f1d25', pele: '#ffcfa6', peleSombra: '#e2a27a',
  pano: '#efede6', panoSombra: '#b9b8bb', regata: '#383a41', regataEsc: '#25262c', calca: '#51433a', calcaEsc: '#392e29', malha: '#8f92a2', listra: '#4a4a59', tira: '#33353d', linha: '#1d1a26',
};
const G = Math.PI / 180, C = CORS, lim = x => Math.min(1, Math.max(0, x)), suave = x => (x = lim(x), x * x * (3 - 2 * x)), V = (x, y, z) => new THREE.Vector3(x, y, z);
const LINHA = .02, matLinha = {};
const linhaDe = cor => { const c = new THREE.Color(cor).multiplyScalar(.2).lerp(new THREE.Color(C.linha), .5), k = c.getHexString(); return matLinha[k] ??= new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide }); };

// ---- bloco de cantos arredondados (mesmo acabamento dos outros ninjas) ----
const blocos = {};
function bloco(w, h, d, r) {
  r = Math.min(r, w / 2, h / 2, d / 2); const S = nivel.leve ? 1 : 4, k = [w, h, d, r, S].map(x => x.toFixed(3)).join(); if (blocos[k]) return blocos[k];
  const n = 2 * S + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, a = V(), b = V(), H = [w / 2, h / 2, d / 2];
  const mapa = (x, H) => { const i = Math.round((x + .5) * n); return i <= S ? -H + r * i / S : H - r * (n - i) / S; };
  for (let i = 0; i < p.count; i++) { a.set(mapa(p.getX(i), H[0]), mapa(p.getY(i), H[1]), mapa(p.getZ(i), H[2])); b.set(...['x', 'y', 'z'].map((e, j) => Math.max(-H[j] + r, Math.min(H[j] - r, a[e])))); a.sub(b).normalize(); q.setXYZ(i, a.x, a.y, a.z); a.multiplyScalar(r).add(b); p.setXYZ(i, a.x, a.y, a.z); }
  return blocos[k] = g;
}
function peca(pai, tipo, tam, pos, rot = [0, 0, 0], cor = C.regata, { r = .07, brilho = .12, linha = LINHA, geom, mat, folha } = {}) {
  const eb = tipo === 'bloco', m = new THREE.Mesh(geom ?? (eb ? bloco(...tam, r) : geo[tipo]), mat ?? material2(cor, brilho)); if (!eb) m.scale.set(...tam); if (folha) m.userData.folha = folha;
  m.position.set(...pos); m.rotation.set(rot[0] * G, rot[1] * G, rot[2] * G); m.castShadow = m.receiveShadow = true; pai.add(m);
  if (linha) { const t = tam.map(x => x + linha * 2), c = new THREE.Mesh(eb ? bloco(...t, r + linha) : geo[tipo], linhaDe(cor)); if (!eb) c.scale.set(...t); c.position.copy(m.position); c.rotation.copy(m.rotation); pai.add(c); }
  return m;
}
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const tela = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; return [c, x]; };

// ---- roupa pintada: cada face do bloco tem o seu desenho em roupa.png (listras, cavas e abas são só textura) ----
// o desenho usa studs: h = para a direita de quem olha a face, y = altura no personagem em pé
const DENS = 220, FOLHA = 2048, ORDEM = ['dir', 'esq', 'cima', 'baixo', 'costas', 'frente']; // ordem das faces do BoxGeometry
const EIXO = { frente: [-1, 0], costas: [1, 0], dir: [0, -1], esq: [0, 1], cima: [1, 0], baixo: [1, 0] };
const traco = (x, d, cor, l) => { x.strokeStyle = cor; x.lineWidth = l; x.stroke(new Path2D(d)); };
function listras(x, L, y0, y1, fase) { // riscos verticais, iguais em todas as faces, com uma leve ondulação
  const n = 6, p = L / n; x.strokeStyle = C.listra; x.lineWidth = .02;
  for (let i = 0; i < n; i++) { const h = -L / 2 + p * (i + .5), o = .012 * Math.sin(i * 2.4 + fase); x.beginPath(); x.moveTo(h, y0 - .1); x.bezierCurveTo(h + o, y0 + (y1 - y0) * .35, h - o, y0 + (y1 - y0) * .65, h, y1 + .1); x.stroke(); }
}
const sombraY = (x, y0, y1, cor) => { const g = x.createLinearGradient(0, y0, 0, y1), c = new THREE.Color(cor), s = `${c.r * 0 | 0}`; g.addColorStop(0, cor); g.addColorStop(1, cor.slice(0, 7) + '00'); x.fillStyle = g; x.fillRect(-2, Math.min(y0, y1), 4, Math.abs(y1 - y0)); };
const CAVA = 'M.76,4.1 C.78,3.66 .84,3.36 1.06,3.2 L1.2,3.2 L1.2,4.1 Z';
const aba = (x, s) => { x.save(); x.scale(s, 1); // aba da cintura, com os dois botões (passa da regata para a barra)
  const a = new Path2D('M1.1,2.72 L.56,2.8 C.5,2.8 .47,2.77 .47,2.72 L.48,2.5 C.48,2.46 .52,2.46 .52,2.42 C.52,2.39 .48,2.38 .48,2.34 L.48,2.24 C.48,2.2 .5,2.18 .54,2.17 L1.1,2.02 Z');
  x.fillStyle = '#41434b'; x.fill(a); x.strokeStyle = '#17171c'; x.lineWidth = .025; x.stroke(a); traco(x, 'M.54,2.47 L1.1,2.4', '#17171c', .02);
  for (const y of [2.665, 2.325]) { traco(x, `M.66,${y} L.86,${y + .03} M.65,${y - .05} L.8,${y - .08}`, '#25262c', .022); x.fillStyle = '#17171c'; x.beginPath(); x.arc(.585, y, .052, 0, 7); x.fill(); x.fillStyle = '#7b7e8b'; x.beginPath(); x.arc(.585, y, .036, 0, 7); x.fill(); x.fillStyle = '#b4b7c4'; x.beginPath(); x.arc(.575, y + .012, .013, 0, 7); x.fill(); }
  x.restore(); };
const PINTURAS = {
  regata: { tam: [2.02, 1.58, 1.02], y: 3.21, r: .1, cor: C.regata, f(x, face) {
    x.fillStyle = C.regata; x.fillRect(-2, 1, 4, 4); const lado = face === 'dir' || face === 'esq';
    if (lado) { x.fillStyle = C.pele; x.fillRect(-2, 3.2, 4, 2); traco(x, 'M-1,3.2 L1,3.2', C.regataEsc, .04); return; }
    if (face === 'cima') { x.fillStyle = C.pele; for (const s of [-1, 1]) x.fillRect(s > 0 ? .76 : -2, -2, 1.24, 8); return; }
    for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.fillStyle = C.pele; x.fill(new Path2D(CAVA)); traco(x, 'M.76,4.1 C.78,3.66 .84,3.36 1.06,3.2', '#17171c', .035); traco(x, 'M.68,4.1 C.7,3.6 .78,3.28 1.06,3.1', C.regataEsc, .018); x.restore(); }
    x.fillStyle = C.regataEsc; x.fill(new Path2D(face === 'frente' ? 'M-.44,2.7 C-.3,2.62 -.2,2.58 -.02,2.57 C-.2,2.53 -.34,2.55 -.44,2.6 Z M.44,2.68 C.32,2.62 .24,2.6 .12,2.59 C.26,2.56 .36,2.57 .44,2.6 Z' : 'M.5,2.92 C.3,2.78 .1,2.72 -.14,2.72 C.1,2.67 .34,2.7 .5,2.92 Z M-.8,2.75 C-.6,2.62 -.45,2.6 -.3,2.6 C-.5,2.54 -.7,2.57 -.8,2.75 Z'));
    if (face === 'frente') { aba(x, 1); aba(x, -1); } } },
  barra: { tam: [2, .5, 1], y: 2.19, r: .06, cor: C.regata, f(x, face) { x.fillStyle = C.regata; x.fillRect(-2, 1, 4, 4); if (face === 'frente') { x.save(); aba(x, 1); aba(x, -1); x.restore(); x.fillStyle = C.regataEsc; x.fill(new Path2D('M-.42,2.33 C-.28,2.28 -.1,2.24 .04,2.23 C-.14,2.2 -.32,2.22 -.42,2.26 Z')); } } },
  braco: { tam: [1.03, .74, 1.03], y: 2.67, r: .08, cor: C.malha, f(x, face) { x.fillStyle = C.malha; x.fillRect(-2, 1, 4, 4); if (face !== 'cima' && face !== 'baixo') { listras(x, 1.03, 2.3, 3.04, 0); } } },
  mao: { tam: [1.05, .32, 1.05], y: 2.17, r: .09, cor: C.malha, f(x, face) { // luva listrada com a palma e os dedos de fora, do lado do corpo (desenho do lado direito)
    x.fillStyle = C.malha; x.fillRect(-2, 1, 4, 4); if (face === 'baixo') { x.fillStyle = C.pele; x.fillRect(-2, -4, 4, 9); return; } if (face === 'cima') return; listras(x, 1.05, 2, 2.34, 0);
    if (face === 'esq') { x.fillStyle = C.pele; x.fillRect(-2, 1, 4, 1.26); traco(x, 'M-1,2.26 L1,2.26', '#26262f', .028); }
    if (face === 'frente' || face === 'costas') { x.save(); if (face === 'costas') x.scale(-1, 1); const d = 'M.6,2.26 L.44,2.26 C.28,2.26 .19,2.16 .18,1.9'; x.fillStyle = C.pele; x.fill(new Path2D(d + ' L.6,1.9 Z')); traco(x, d, '#26262f', .028); x.restore(); } } },
  coxa: { tam: [.98, 1, .98], y: 1.56, r: .1, cor: C.calca, f(x, face) { x.fillStyle = C.calca; x.fillRect(-2, 0, 4, 4); if (face === 'frente' || face === 'costas') { x.save(); x.scale(face === 'frente' ? 1 : -1, 1); x.fillStyle = C.calcaEsc; x.fill(new Path2D('M.5,1.82 C.44,1.62 .34,1.5 .2,1.42 C.34,1.44 .42,1.48 .5,1.56 Z M.5,1.42 C.46,1.3 .4,1.2 .32,1.14 C.42,1.16 .46,1.2 .5,1.26 Z')); x.restore(); } } },
  joelho: { tam: [1.05, .5, 1.05], y: 1.08, r: .12, cor: C.calca, f(x, face) { x.fillStyle = C.calca; x.fillRect(-2, 0, 4, 4); if (face === 'cima' || face === 'baixo') return; x.fillStyle = C.calcaEsc; x.fill(new Path2D('M-.56,1.2 C-.48,1.12 -.42,1.08 -.34,1.06 C-.44,1.05 -.5,1.06 -.56,1.1 Z M-.4,.9 C-.2,.97 .2,.97 .4,.9 L.4,.8 L-.4,.8 Z')); } },
  canela: { tam: [.96, .68, .96], y: .6, r: .06, cor: C.malha, f(x, face) { x.fillStyle = C.malha; x.fillRect(-2, -1, 4, 4); if (face === 'cima' || face === 'baixo') return; listras(x, .96, .26, .94, 1); sombraY(x, .84, .7, '#4a4a59'); } },
  pe: { tam: [.98, .34, .66], y: .23, r: .06, cor: C.malha, f(x, face) { x.fillStyle = C.malha; x.fillRect(-2, -1, 4, 4); if (face === 'cima' || face === 'baixo') return; listras(x, face === 'frente' || face === 'costas' ? .98 : .66, .06, .4, 1); } },
};
const vagas = (() => { // arruma as faces na folha, da mais alta para a mais baixa
  const l = []; for (const [id, { tam: [w, h, d] }] of Object.entries(PINTURAS)) for (const face of ORDEM) { const L = face === 'dir' || face === 'esq' ? d : w, A = face === 'cima' || face === 'baixo' ? d : h; l.push({ id, face, w: Math.ceil(L * DENS) + 12, h: Math.ceil(A * DENS) + 12 }); }
  l.sort((a, b) => b.h - a.h || b.w - a.w); let x = 0, y = 0, alt = 0; const o = {}; for (const v of l) { if (x + v.w > FOLHA) { x = 0; y += alt; alt = 0; } if (!alt) alt = v.h; v.x = x; v.y = y; x += v.w; (o[v.id] ??= {})[v.face] = v; } if (y + alt > FOLHA) console.error('roupa.png não coube', y + alt); return o; })();
export function desenharRoupa() {
  const [c, x] = tela(FOLHA); x.fillStyle = C.malha; x.fillRect(0, 0, FOLHA, FOLHA);
  for (const [id, { y, f }] of Object.entries(PINTURAS)) for (const face of ORDEM) { const v = vagas[id][face], plano = face === 'cima' || face === 'baixo'; x.save(); x.beginPath(); x.rect(v.x, v.y, v.w, v.h); x.clip(); x.translate(v.x + v.w / 2, v.y + v.h / 2); x.scale(DENS, -DENS); if (!plano) x.translate(0, -y); f(x, face); x.restore(); }
  return c;
}
function pintado(pai, id, x0, z0 = 0, espelho = false, o = {}) {
  const { tam, y, r, cor } = PINTURAS[id], g = bloco(...tam, r).clone(), p = g.attributes.position, uv = g.attributes.uv, n = p.count / 6;
  for (let i = 0; i < p.count; i++) { let face = ORDEM[Math.floor(i / n)], x = p.getX(i); if (espelho) { x = -x; face = { dir: 'esq', esq: 'dir' }[face] ?? face; } const v = vagas[id][face], [a, b] = EIXO[face], plano = face === 'cima' || face === 'baixo', h = a * x + b * p.getZ(i), k = plano ? p.getZ(i) : p.getY(i); uv.setXY(i, (v.x + v.w / 2 + h * DENS) / FOLHA, 1 - (v.y + v.h / 2 - k * DENS) / FOLHA); }
  return peca(pai, 'bloco', tam, [x0, y, z0], [0, 0, 0], cor, { r, geom: g, mat: material2('#ffffff', .1, { id: 'roupaM', map: texturas().roupa }), folha: 'roupa', ...o });
}

// ---- malhas lisas ----
function superficie(A, B, forma, inverte) { // grade (u, v) -> [x, y, z, tom]
  const p = [], uv = [], tom = [], ind = []; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const q = forma(i / A, j / B); p.push(q[0], q[1], q[2]); tom.push(q[3] ?? 0); uv.push(q[4] ?? i / A, q[5] ?? j / B); if (i < A && j < B) { const n = j * (A + 1) + i, m = n + A + 1; inverte ? ind.push(n, m, n + 1, n + 1, m, m + 1) : ind.push(n, n + 1, m, n + 1, m + 1, m); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ind); g.computeVertexNormals(); g.userData = { tom }; return g;
}
function une(g, A, B, comV) { const n = g.attributes.normal, f = (x, y) => { const v = V(n.getX(x) + n.getX(y), n.getY(x) + n.getY(y), n.getZ(x) + n.getZ(y)).normalize(); n.setXYZ(x, ...v); n.setXYZ(y, ...v); }; for (let j = 0; j <= B; j++) f(j * (A + 1), j * (A + 1) + A); if (comV) for (let i = 0; i <= A; i++) f(i, B * (A + 1) + i); return g; }
const inflar = (g, k) => { const o = g.clone(), p = o.attributes.position, n = o.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k); return o; };

// ---- máscara: casca oval lisa por cima do rosto; olhos, triângulo e riscos são desenhados ----
// px() lê a posição direto na imagem de referência ampliada 5x: centro x = 513, ombro em y = 925
const MX = .555, MY1 = 5.17, MY0 = 4.115, MYC = 4.74, contorno = a => { const c = Math.cos(a), s = Math.sin(a); return s > 0 ? [MX * c, MYC + (MY1 - MYC) * s] : [MX * Math.sign(c) * Math.abs(c) ** .92, MYC + (MYC - MY0) * s]; };
const zMascara = (x, y) => -Math.sqrt(Math.max(.02, .7 ** 2 - x * x)) - .045 + .07 * lim((4.5 - y) / .4) ** 2 + .09 * lim((y - 4.84) / .3) ** 1.6;
export function desenharMascara() {
  const [c, x] = tela(1024); x.fillStyle = C.mascara; x.fillRect(0, 0, 1024, 1024); const g = x.createRadialGradient(512, 450, 330, 512, 480, 560); g.addColorStop(0, 'rgba(150,150,170,0)'); g.addColorStop(1, 'rgba(120,120,145,.55)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  const e = 1024 / 1.2, D = d => new Path2D(d); x.save(); x.setTransform(e / 425, 0, 0, e / 480, 512 - 513 * e / 425, 1024 - (4 + 925 / 480 - MY0 + .03) * e); // daqui para baixo, as contas são em pontos da imagem ampliada
  for (const s of [1, -1]) { x.save(); x.translate(513, 0); x.scale(s, 1); x.fillStyle = C.olho; x.fill(D('M-173,533 C-124,524 -80,540 -59,585 C-98,597 -148,592 -173,533 Z')); x.restore(); }
  x.save(); x.beginPath(); x.moveTo(513, 716); x.lineTo(596, 846); x.lineTo(596, 900); x.lineTo(430, 900); x.lineTo(430, 846); x.closePath(); x.fillStyle = C.triangulo; x.fill(); x.clip(); x.fillStyle = 'rgba(15,40,42,.32)'; x.fill(D('M420,836 C470,796 556,796 606,836 L606,910 L420,910 Z')); x.restore();
  x.strokeStyle = 'rgba(25,40,42,.6)'; x.lineWidth = 3.5; x.stroke(D('M430,846 L513,716 L596,846'));
  x.fillStyle = C.risco; x.fill(D('M614,652 C630,626 670,636 696,619 C716,606 730,592 742,570 C738,600 722,618 700,630 C672,644 634,634 614,652 Z')); x.fill(D('M684,611 C702,602 716,588 728,560 C727,590 712,609 684,611 Z'));
  x.restore(); return c;
}
function mascara(pai) {
  const A = nivel.leve ? 36 : 96, B = nivel.leve ? 10 : 30; // centro -> borda, e a borda dobra para dentro
  const g = superficie(A, B, (u, v) => { const [cx, cy] = contorno(u * Math.PI * 2), k = Math.min(1, v / .9), x = cx * k, y = MYC + (cy - MYC) * k, b = lim((v - .9) / .1); return [x * (1 - .02 * b), y, zMascara(x, y) - .02 * (1 - k ** 6) + b * .1, 0, .5 - x / 1.2, (y - (MY0 - .03)) / 1.2]; }, false);
  if (V(g.attributes.normal.getX(A * 3), g.attributes.normal.getY(A * 3), g.attributes.normal.getZ(A * 3)).z > 0) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]; g.computeVertexNormals(); } une(g, A, B);
  const m = new THREE.Mesh(g, material2('#ffffff', .22, { id: 'mascaraM', map: texturas().mascara, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.userData = { grupo: 'Mascara', folha: 'mascara' }; pai.add(m); pai.add(new THREE.Mesh(inflar(g, .022), linhaDe(C.mascara)));
}

// ---- cachecol: voltas de pano com as dobras pintadas, uma volta solta na frente e a ponta pendurada ----
const VOLTAS = [ // de baixo para cima
  { solta: true, rx: .8, zf: .61, zt: .5, yT: 4.0, yL: 4.05, yF: 3.53, h: .15, hF: .24, e: .07, bico: 1.05 },
  { rx: .72, zf: .7, zt: .52, yT: 4.03, yL: 4.1, yF: 3.86, h: .2, hF: .22, e: .08, bico: 1.2 },
  { rx: .68, zf: .655, zt: .52, yT: 4.1, yL: 4.17, yF: 4.0, h: .19, hF: .2, e: .075, bico: 1.2 }];
const voltaForma = ({ rx, zf, zt, yT, yL, yF, h, hF, e, bico, solta }) => (u, v) => { const a = u * Math.PI * 2, f = Math.cos(a), pf = solta && f > 0 ? f ** .4 : f, fr = solta && f > 0 ? 1 - lim(Math.abs(Math.sin(a)) / .74) ** 2.1 : Math.max(0, f) ** bico, // a volta solta contorna o peito e só então sobe no ombro
    tr = Math.max(0, -f) ** 1.4, y0 = yL + (yF - yL) * fr + (yT - yL) * tr, H = (h + (hF - h) * fr) / 2, q = v * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), sq = Math.sign(s) * Math.abs(s) ** .7, fora = e * Math.sign(c) * Math.abs(c) ** .8 - .1 * H * sq; return [-Math.sin(a) * (rx + fora), y0 + H * sq, -pf * ((f > 0 ? zf : zt) + fora) + .02, 0]; };
export function desenharCachecol() { // três tiras (uma por volta) e a ponta
  const [c, x] = tela(1024); x.fillStyle = C.pano; x.fillRect(0, 0, 1024, 1024);
  VOLTAS.forEach((o, k) => { const y = k * 256; x.save(); x.beginPath(); x.rect(0, y, 1024, 256); x.clip(); // v = 0 e 1 são o meio de fora; .25 é a beirada de cima e .75 a de baixo
    const Y = v => y + 256 * (1 - v), g = x.createLinearGradient(0, Y(1), 0, Y(.72)); g.addColorStop(0, 'rgba(150,150,166,0)'); g.addColorStop(1, 'rgba(120,120,140,.75)'); x.fillStyle = g; x.fillRect(0, Y(1), 1024, Y(.72) - Y(1)); x.fillStyle = C.panoSombra; x.fillRect(0, Y(.72), 1024, Y(.28) - Y(.72));
    // dobras: poucas linhas longas, que nascem na beirada e somem no pano
    x.strokeStyle = '#5f5e6c'; x.lineWidth = 6; const D = [[[-.12, .9, .1, .97], [.02, .13, .2, .06]], [[-.16, .05, .06, .14], [.03, .92, .17, .86]], [[-.05, .1, .16, .04]]][k];
    for (const [a, v0, b, v1] of D) for (const d of [0, 1]) { x.beginPath(); x.moveTo((a + d) * 1024, Y(v0)); x.quadraticCurveTo(((a + b) / 2 + d) * 1024, Y((v0 + v1) / 2 + .025), (b + d) * 1024, Y(v1)); x.stroke(); }
    x.strokeStyle = '#4e4d5a'; x.lineWidth = 9; for (const v of [.15, .84]) { x.beginPath(); x.moveTo(-9, Y(v)); x.lineTo(1040, Y(v)); x.stroke(); } // beirada do pano
    x.restore(); });
  const g = x.createLinearGradient(0, 768, 0, 850); g.addColorStop(0, 'rgba(110,110,130,.7)'); g.addColorStop(1, 'rgba(110,110,130,0)'); x.fillStyle = g; x.fillRect(0, 768, 1024, 90); x.strokeStyle = '#a3a2ad'; x.lineWidth = 9; x.beginPath(); x.moveTo(400, 780); x.quadraticCurveTo(440, 860, 410, 930); x.stroke();
  return c;
}
let _tex; const texturas = () => _tex ??= { roupa: tex(desenharRoupa()), mascara: tex(desenharMascara()), cachecol: tex(desenharCachecol()) };
const matPano = () => material2('#ffffff', .05, { id: 'cachecolM', map: texturas().cachecol, side: THREE.DoubleSide });
function cachecol(pai) {
  const [A, B] = nivel.leve ? [44, 10] : [120, 32];
  VOLTAS.forEach((o, k) => { const f = voltaForma(o), g = une(superficie(A, B, (u, v) => [...f(u, v), u, 1 - (k * 256 + 2 + (1 - v) * 252) / 1024]), A, B, true); const m = new THREE.Mesh(g, matPano()); m.castShadow = m.receiveShadow = true; m.userData = { grupo: 'Cachecol', folha: 'cachecol' }; pai.add(m); pai.add(new THREE.Mesh(inflar(g, .016), linhaDe(C.pano))); });
}
function pontaCachecol(pai) { // [.17 x .62], pendurada do lado direito do ninja
  const g = bloco(.18, .66, .055, .02).clone(), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, .5 - p.getX(i) / .2, .245 * lim((p.getY(i) + .33) / .66) + .003);
  peca(pai, 'bloco', [.18, .66, .055], [.5, 3.43, -.6], [0, 0, 1.5], C.pano, { r: .02, geom: g, mat: matPano(), folha: 'cachecol', linha: .014 }).userData.grupo = 'PontaCachecol';
}

// ---- cabelo: um volume liso por baixo e mechas pontudas em fileiras, cada uma com quina no meio ----
const matCabelo = () => material2('#ffffff', .07, { id: 'vcM', vertexColors: true, side: THREE.DoubleSide }), TONS = [C.cabelo, C.cabeloSombra, C.cabeloLuz].map(c => new THREE.Color(c));
function pintarTom(g) { const cor = [], q = new THREE.Color(); for (const t of g.userData.tom) { q.copy(TONS[0]).lerp(t < 0 ? TONS[1] : TONS[2], Math.min(1, Math.abs(t))); cor.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.userData.cores = [C.cabelo, C.cabeloSombra, C.cabeloLuz]; return g; }
function fio(pai, g, o) { const m = new THREE.Mesh(pintarTom(g), matCabelo()); m.castShadow = m.receiveShadow = true; m.userData.grupo = 'Cabelo'; pai.add(m); if (o) pai.add(new THREE.Mesh(o, linhaDe(C.cabelo))); }
// mecha: raiz, meio e ponta; larg e alt em studs; olha = para que lado fica a frente dela; tras = grossura do lado de dentro
function mecha(pai, P0, P1, P2, larg, alt = larg * .34, { olha, tras = .35, raiz = .6 } = {}) {
  const c = new THREE.QuadraticBezierCurve3(P0, P1, P2), [A, B] = nivel.leve ? [8, 7] : [24, 26], corpo = extra => {
    const g = superficie(A, B, (u, t0) => { const t = 1 - (1 - t0) ** 1.35, p = c.getPoint(t), T = c.getTangent(Math.min(t, .985)), n = (olha ?? V(p.x, .25, p.z)).clone().normalize(), b = V().crossVectors(T, n).normalize(); n.crossVectors(b, T).normalize();
      const perfil = (raiz + (1 - raiz) * suave(t / .38)) * (1 - t ** 1.55) ** .92, x = extra * (1 - .85 * t ** 10), w = larg / 2 * perfil + x, h = alt * perfil + x, cima = u < .5, k = cima ? 4 * u - 1 : 3 - 4 * u; // k vai de um lado ao outro
      const e = Math.abs(k), n0 = cima ? h * (1 - e ** 1.45) : -(h * tras + x * .6) * (1 - e * e); p.addScaledVector(b, k * w).addScaledVector(n, n0).addScaledVector(T, extra * 2.6 * t ** 8);
      const veio = .5 * Math.max(0, 1 - Math.abs(e - .45) / .13) * suave((t - .12) / .2) * suave((.8 - t) / .3); // dois riscos finos, para dar leitura de fio
      const tom = cima ? .5 * suave(1 - e / .3) * suave((t - .15) / .25) * suave((.95 - t) / .4) - .45 * suave((e - .72) / .28) - .7 * (1 - suave(t / .34)) - .6 * veio : -.8; return [p.x, p.y, p.z, tom]; });
    return une(g, A, B); };
  const g = corpo(0); fio(pai, g, corpo(.017));
}
const topo = y => y > 4.9 ? 4.9 + (y - 4.9) * .86 : y; // altura do volume de cima
const pol = (a, y, r) => V(Math.sin(a * G) * r, topo(y), -Math.cos(a * G) * r + .03), mix = (a, b, k) => a + (b - a) * k;
// fileira em volta da cabeça: raiz (altura, raio), meio e ponta
const anel = (pai, angs, [yR, rR], [yM, rM], [yP, rP], larg, giro = 0, varia = .05) => angs.forEach((a, i) => { const s = Math.sign(a > 180 ? a - 360 : a) || 1, d = varia * ((i * 7 % 5) / 2 - 1), g = giro * s; mecha(pai, pol(a, yR, rR), pol(a + g * .4, yM + d * .4, rM), pol(a + g, yP + d, rP + d * .4), larg); });
// ponto lido na imagem de referência (frente, 5x), encostado na curva da cabeça; R = raio na altura dos olhos
const alto = y => y > 4.9 ? 4.9 + (y - 4.9) * 1.5 : y; // volume extra para cima
const px = (x, y, R) => { const X = -(x - 513) / 425, Y = alto(4 + (925 - y) / 480), q = R * Math.sqrt(Math.max(.05, 1 - lim((Y - 4.9) / (R * 1.27)) ** 2)); return V(X, Y, -Math.sqrt(Math.max(.02, q * q - X * X))); };
const franja = (pai, [a, b, c], larg, R0 = .74, R1 = .87) => mecha(pai, px(...a, R0), px(...b, R1), px(...c, R1), larg, larg * .26);
function baseCabelo(pai) { // volume cheio, colado na cabeça: testa curta, desce pelos lados e pela nuca, e a barra fecha encostada na pele
  const A = nivel.leve ? 48 : 140, B = nivel.leve ? 13 : 36, barra = a => mix(5.24, 4.16, suave((Math.abs(a) - 38) / 34));
  const g = superficie(A, B, (u, v) => { const a = u * 360 - 180, t = Math.min(1, v / .55), q = t * Math.PI / 2, y1 = barra(a), w = lim((v - .55) / .33), f = lim((v - .88) / .12), g = Math.abs(a);
    const y = v < .55 ? 4.98 + .88 * Math.cos(q) : mix(4.98, Math.min(4.98, y1), w) + .03 * f, cheio = mix(.67, .96, suave((g - 34) / 44)) + .04 * suave((g - 110) / 50), r = mix(cheio * Math.sin(q) ** .72, .58, f * f) - .05 * suave(w) * (g > 60 ? 1 : 0);
    return [Math.sin(a * G) * r, y, -Math.cos(a * G) * r + .03, -.3 * suave((v - .3) / .4) - .4 * f]; });
  une(g, A, B); fio(pai, g, inflar(g, .016));
}
function baseNuca(pai) { // o comprido é um volume só: abre para os lados atrás dos ombros e fecha embaixo, encostado nas costas
  const [A, B] = nivel.leve ? [32, 12] : [84, 34], g = superficie(A, B, (u, v) => { const a = u * Math.PI * 2, y = mix(5.1, 3.44, v), c = Math.sin(a), s = Math.cos(a), k = v > .86 ? Math.sqrt(Math.max(0, 1 - ((v - .86) / .14) ** 2)) : 1, L = mix(.8, .93, suave(v / .5)) - .16 * suave((v - .55) / .45); return [Math.sign(c) * Math.abs(c) ** .8 * L * k, y, mix(.44, .69, suave(v / .5)) + s * mix(.46, .17, suave(v / .5)) * k, -.35 - .2 * v]; }); une(g, A, B); fio(pai, g, inflar(g, .014));
}
function cabelo(cab, nuca, mechas) { // topo alto e cheio, mechas largas no rosto e comprimento aberto para os lados
  baseCabelo(cab); baseNuca(nuca);
  // comprimento: pontas embaixo, depois as laterais, atrás dos braços
  const N = (X, Y, l, z = .78) => mecha(nuca, V(X * .72, Y + 1.0, .64), V(X * 1.04, Y + .5, .98), V(X, Y, z), l, .14, { olha: V(X * .45, .1, 1) });
  for (const s of [1, -1]) { N(s * .85, 3.4, .56); N(s * .57, 3.3, .6); N(s * .29, 3.24, .6); } N(0, 3.22, .6);
  for (const s of [1, -1]) { N(s * .72, 3.78, .66, .95); N(s * .25, 3.7, .68, .96); }
  for (const s of [1, -1]) for (const [X, Y, y0] of [[1.02, 3.62, 4.2], [1.1, 3.92, 4.5]]) mecha(nuca, V(s * .7, y0, .7), V(s * .98, mix(y0, Y, .42), .88), V(s * X, Y, .84), .46, .14, { olha: V(s * .5, .25, 1), tras: .6 });
  // atrás: poucas mechas, largas e deitadas
  anel(cab, [130, 180, 230], [5.0, .76], [4.74, 1.06], [4.08, 1.12], .92, 2, 0);
  anel(cab, [106, 154, 206, 254], [5.42, .7], [5.24, 1.06], [4.44, 1.2], .9, 3, .02);
  anel(cab, [130, 180, 230], [5.86, .36], [5.86, .96], [5.06, 1.2], .92, 3, .02);
  // lados, abrindo
  anel(cab, [80, 104, 256, 280], [4.92, .78], [4.68, 1.04], [4.2, 1.32], .6, 5, .01);
  anel(cab, [68, 94, 266, 292], [5.25, .74], [5.14, 1.03], [4.66, 1.34], .62, 5, .01);
  anel(cab, [80, 108, 252, 280], [5.6, .58], [5.56, 1.0], [5.08, 1.34], .62, 4, .01);
  anel(cab, [66, 94, 266, 294], [5.88, .3], [5.94, .84], [5.52, 1.26], .64, 2, .01);
  // franja: repartida um pouco de lado, com uma mecha larga caindo entre os olhos
  const F = (...r) => franja(cab, ...r);
  F([[450, 235], [262, 400], [256, 640]], .52, .7, .86); F([[585, 235], [766, 400], [778, 640]], .52, .7, .86);
  F([[500, 240], [335, 350], [300, 590]], .62, .6, .88); F([[575, 240], [722, 340], [748, 560]], .6, .6, .88);
  F([[530, 240], [420, 335], [392, 522]], .46, .6, .89); F([[562, 238], [508, 350], [470, 572]], .62, .6, .93);
  for (const s of [1, -1]) mecha(cab, pol(40 * s, 5.86, .2), pol(52 * s, 5.8, .8), pol(60 * s, 5.16, 1.1), .62); // têmpora
  // mechas compridas da frente, por cima do cachecol
  for (const [k, lado] of [[1, mechas[0]], [-1, mechas[1]]]) { const X = x => k > 0 ? x : 1026 - x, L = (l, w, R0, R1) => franja(lado, l.map(([x, y]) => [X(x), y]), w, R0, R1);
    L([[205, 540], [160, 740], [118, 905]], .42, .74, .92); L([[232, 520], [196, 780], [196, 1010]], .44, .73, .9); L([[262, 520], [300, 720], [328, 930]], .34, .72, .84); L([[232, 500], [258, 800], [k > 0 ? 300 : 306, 1072]], .5, .73, .9); L([[245, 500], [278, 640], [312, 760]], .32, .73, .83); }
  // topo: pontas curtas e largas em leque, nascendo de dentro do volume
  const T = (x, y, z, l = .66, mx = .5, my = .05) => mecha(cab, V(x * .1, 5.4, z * .1 + .02), V(x * mx, topo(mix(6.02, y, .45) + my), z * mx), V(x, topo(y), z), l, l * .36, { olha: V(x * -.2, 1, z * -.2), tras: .85, raiz: .95 });
  for (const s of [1, -1]) { T(s * 1.08, 5.98, .08); T(s * .7, 6.3, .02); T(s * .48, 6.14, .72, .7); T(s * .25, 6.45, .06, .68, .4, 0); } // simétricas, num arco só
}

export function criarNinjaNevoa() {
  const raiz = new THREE.Group(), j = {}, W = {};
  for (const [nome, [pai, p]] of Object.entries(JUNTAS)) { const a = pai ? JUNTAS[pai][1] : [0, 0, 0], g = new THREE.Group(); g.userData.base = V(p[0] - a[0], p[1] - a[1], p[2] - a[2]); g.position.copy(g.userData.base); (pai ? j[pai] : raiz).add(g); j[nome] = g; const m = new THREE.Group(); m.position.set(-p[0], -p[1], -p[2]); g.add(m); W[nome] = m; }
  const B = (n, tam, pos, cor, o, rot) => peca(W[n], 'bloco', tam, pos, rot, cor, o), fino = { r: .02, linha: 0 };
  const solto = (n, p, nome) => { const g = new THREE.Group(), d = new THREE.Group(); g.position.set(...p); d.position.set(-p[0], -p[1], -p[2]); g.add(d); W[n].add(g); g.name = nome; return [g, d]; }; // peça que balança sozinha

  pintado(W.Root, 'barra', 0); pintado(W.Waist, 'regata', 0); cachecol(W.Waist);
  const [pt, pd] = solto('Waist', [.5, 3.72, -.56], 'PontaCachecol'); pontaCachecol(pd);
  peca(W.Neck, 'cabeca', [1.28, 1.24, 1.28], [0, 4.62, 0], [0, 0, 0], C.pele, { brilho: .05 }); mascara(W.Neck);
  const [nuca, nd] = solto('Neck', [0, 4.7, .4], 'Nuca'), [md, mdd] = solto('Neck', [.6, 4.7, -.5], 'MechaDireita'), [me, med] = solto('Neck', [-.6, 4.7, -.5], 'MechaEsquerda'); cabelo(W.Neck, nd, [mdd, med]);

  for (const [L, s] of [['Right', 1], ['Left', -1]]) {
    const x = s * 1.5, y = s * .5, k = L + 'Knee', e = L + 'Ankle', esp = s < 0;
    B(L + 'Shoulder', [1.02, 1.14, 1.02], [x, 3.45, 0], C.pele, { r: .1, brilho: .06 });
    pintado(W[L + 'Elbow'], 'braco', x, 0, esp); B(L + 'Elbow', [1.07, .13, 1.07], [x, 2.98, 0], C.tira, { r: .05 }); pintado(W[L + 'Wrist'], 'mao', x, 0, esp);
    pintado(W[L + 'Hip'], 'coxa', y, 0, esp); pintado(W[k], 'canela', y, 0, esp); pintado(W[k], 'joelho', y, 0, esp);
    // pé: malha até o calcanhar, tira preta e cinco dedos de fora
    pintado(W[e], 'pe', y, .17, esp); B(e, [1.02, .11, 1.24], [y, .055, -.09], C.tira, { r: .045 }); B(e, [.9, .14, .5], [y, .16, -.36], C.pele, { r: .06, brilho: .05, linha: 0 });
    for (let d = 0; d < 5; d++) B(e, [.18, .18, .3], [y - s * .36 + s * d * .18, .19, -.5 + .012 * d], C.pele, { r: .085, brilho: .08, linha: .01 });
    B(e, [1.02, .12, .26], [y, .35, -.36], C.tira, { r: .05 }); for (const c of [-1, 1]) B(e, [.07, .28, .2], [y + c * .475, .2, -.3], C.tira, { r: .03, linha: .01 }, [-24, 0, 0]);
  }
  nuca.traverse(m => { if (m.userData.grupo) m.userData.grupo = 'CabeloNuca'; }); for (const m of [md, me]) m.traverse(o => { if (o.userData.grupo) o.userData.grupo = 'CabeloFrente'; });
  return { raiz, j, nuca, mechas: [md, me], ponta: pt };
}

// cabelo comprido e ponta do cachecol: pendem com o corpo em vez de entrar nas costas. vento: quanto levantam | t: balanço
export function moverSoltos(n, { vento = 0, t = 0 } = {}) {
  const J = n.j, P = J.Neck.rotation, tras = J.Root.rotation.x % (Math.PI * 2) + J.Waist.rotation.x, b = .02 * (1 + Math.sin(t * 3.2));
  n.nuca.rotation.set(-Math.max(-.2, Math.min(.72, P.x * .9 + Math.max(0, Math.min(tras, .9)) * .6 + vento)) - b, -P.y * .7, .015 * Math.sin(t * 2.3));
  n.mechas.forEach((m, i) => m.rotation.set(Math.max(-.12, Math.min(.2, -P.x * .3)) + b * .4, -P.y * .3, .012 * Math.sin(t * 2.7 + i)));
  n.ponta.rotation.x = Math.min(1.2, Math.max(0, -tras) * .9 + vento * .5) + b;
}
