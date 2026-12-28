// Queda do tronco: física simples de um bloco no plano (x, y, giro), calculada uma vez.
// No Roblox a própria física faz isso: basta soltar o tronco com esta velocidade inicial.
export const TRONCO = { largura: 1.74, altura: 3.6, y0: 3.0, giro0: -22, vx: .9, vy: 8, vgiro: -12, gravidade: 34 };
const passo = 1 / 600;
export function simular(c = TRONCO, segundos = 4) {
  const L = c.largura / 2, H = c.altura / 2, I = (c.largura ** 2 + c.altura ** 2) / 12, quadros = [], batidas = [];
  let x = 0, y = c.y0, a = c.giro0 * Math.PI / 180, vx = c.vx, vy = c.vy, w = c.vgiro * Math.PI / 180, ultima = -1;
  for (let i = 0; i < segundos / passo; i++) {
    if (i % 5 === 0) quadros.push([x, y, a]);
    vy -= c.gravidade * passo; x += vx * passo; y += vy * passo; a += w * passo;
    let fundo = 0;
    for (const [px, py] of [[-L, -H], [L, -H], [L, H], [-L, H]]) {
      const rx = px * Math.cos(a) - py * Math.sin(a), ry = px * Math.sin(a) + py * Math.cos(a), p = y + ry;
      if (p >= 0) continue; fundo = Math.max(fundo, -p);
      const vn = vy + w * rx, vt = vx - w * ry; if (vn >= 0) continue;
      const j = -(1 + (vn < -1.5 ? .28 : 0)) * vn / (1 + rx * rx / I); vy += j; w += rx * j / I;
      const f = Math.max(-.55 * j, Math.min(.55 * j, -vt / (1 + ry * ry / I))); vx += f; w -= ry * f / I;
      if (vn < -3 && i * passo - ultima > .2) { ultima = i * passo; batidas.push({ t: ultima, x: x + rx, forca: -vn }); }
    }
    y += fundo * .6;
  }
  return { batidas, em(t) { const k = Math.max(0, Math.min(quadros.length - 1.001, t / (passo * 5))), i = Math.floor(k), u = k - i, A = quadros[i], B = quadros[i + 1]; return A.map((q, n) => q + (B[n] - q) * u); } };
}
