// Animações em ângulos (graus) por junta do R15. Root aceita também deslocamento: [x, y, z, dx, dy, dz].
// quadros: [tempo em segundos, pose]. Braço/perna: +x = para a frente. Tronco: -x = inclina para a frente. Joelho: -x = dobra.
const espelhar = p => Object.fromEntries(Object.entries(p).map(([k, [x, y, z, a = 0, b = 0, c = 0]]) =>
  [k.startsWith('Right') ? k.replace('Right', 'Left') : k.replace('Left', 'Right'), [x, -y, -z, -a, b, c]]));
const mais = (...p) => Object.assign({}, ...p);

const parado = { Waist: [0, 0, 0], RightShoulder: [4, 0, 4], LeftShoulder: [4, 0, -4], RightElbow: [8, 0, 0], LeftElbow: [8, 0, 0], RightHip: [0, 0, 4], LeftHip: [0, 0, -4] };
const respira = mais(parado, { Waist: [-2.5, 0, 0], Neck: [2, 0, 0], RightShoulder: [2, 0, 8], LeftShoulder: [2, 0, -8], RightElbow: [13, 0, 0], LeftElbow: [13, 0, 0] });

// Corrida: tronco baixo, braços esticados para trás
const c = { Waist: [-26, 0, 0], Neck: [36, 0, 0], RightShoulder: [-60, 0, 9], LeftShoulder: [-60, 0, -9], RightElbow: [3, 0, 0], LeftElbow: [3, 0, 0], RightWrist: [-12, 0, 0], LeftWrist: [-12, 0, 0] };
const c0 = mais(c, { Root: [-14, -7, 0, 0, -.12, 0], Waist: [-26, 12, 0], Neck: [36, -5, 0], RightHip: [72, 0, 0], RightKnee: [-34, 0, 0], RightAnkle: [8, 0, 0], LeftHip: [-28, 0, 0], LeftKnee: [-48, 0, 0], LeftAnkle: [-30, 0, 0] });
const c1 = mais(c, { Root: [-16, 0, 0, 0, .1, 0], RightHip: [20, 0, 0], RightKnee: [-18, 0, 0], LeftHip: [34, 0, 0], LeftKnee: [-108, 0, 0], LeftAnkle: [-15, 0, 0], RightShoulder: [-64, 0, 11], LeftShoulder: [-64, 0, -11] });

const guarda = { Root: [0, -28, 0], Waist: [-10, 0, 0], Neck: [8, 26, 0], RightShoulder: [38, 0, -4], RightElbow: [98, 0, 0], LeftShoulder: [58, 0, 14], LeftElbow: [78, 0, 0], RightHip: [-16, 0, 8], RightKnee: [-28, 0, 0], RightAnkle: [40, 0, 0], LeftHip: [36, 0, -8], LeftKnee: [-40, 0, 0], LeftAnkle: [6, 0, 0] };
const encolhido = { Waist: [-42, 0, 0], Neck: [-24, 0, 0], RightShoulder: [62, 0, -12], LeftShoulder: [62, 0, 12], RightElbow: [80, 0, 0], LeftElbow: [80, 0, 0], RightHip: [112, 0, 0], LeftHip: [112, 0, 0], RightKnee: [-125, 0, 0], LeftKnee: [-125, 0, 0] };
const agachado = { Root: [-8, 0, 0], Waist: [-26, 0, 0], Neck: [26, 0, 0], RightShoulder: [-35, 0, 22], LeftShoulder: [-35, 0, -22], RightElbow: [18, 0, 0], LeftElbow: [18, 0, 0], RightHip: [78, 0, 8], LeftHip: [78, 0, -8], RightKnee: [-112, 0, 0], LeftKnee: [-112, 0, 0], RightAnkle: [42, 0, 0], LeftAnkle: [42, 0, 0] };
const subindo = { Root: [-6, 0, 0], Waist: [-10, 0, 0], Neck: [12, 0, 0], RightShoulder: [-48, 0, 24], LeftShoulder: [-48, 0, -24], RightElbow: [10, 0, 0], LeftElbow: [10, 0, 0], RightHip: [84, 0, 0], RightKnee: [-104, 0, 0], RightAnkle: [-20, 0, 0], LeftHip: [-14, 0, 0], LeftKnee: [-30, 0, 0], LeftAnkle: [-35, 0, 0] };
const caindo = { Root: [-4, 0, 0], Waist: [-12, 0, 0], Neck: [-6, 0, 0], RightShoulder: [20, 0, 72], LeftShoulder: [20, 0, -72], RightElbow: [24, 0, 0], LeftElbow: [24, 0, 0], RightHip: [34, 0, 6], RightKnee: [-52, 0, 0], LeftHip: [12, 0, -6], LeftKnee: [-34, 0, 0], RightAnkle: [-14, 0, 0], LeftAnkle: [-22, 0, 0] };
const giro = (p, x, dy = 0) => mais(p, { Root: [x, 0, 0, 0, dy, 0] });
const selo = mais(agachado, { RightShoulder: [58, 0, -42], LeftShoulder: [58, 0, 42], RightElbow: [66, 0, 0], LeftElbow: [66, 0, 0], Waist: [-14, 0, 0], Neck: [14, 0, 0], RightHip: [92, 0, 10], RightKnee: [-108, 0, 0], RightAnkle: [24, 0, 0], LeftHip: [22, 0, -6], LeftKnee: [-100, 0, 0], LeftAnkle: [-30, 0, 0] });

const g1a = mais(guarda, { Root: [0, -42, 0], Waist: [-6, -16, 0], Neck: [6, 52, 0], RightShoulder: [-28, 0, 6], RightElbow: [112, 0, 0] });
const g1b = mais(guarda, { Root: [-8, 22, 0, 0, 0, -.45], Waist: [-14, 30, 0], Neck: [16, -46, 0], RightShoulder: [104, 0, 40], RightElbow: [4, 0, 0], LeftShoulder: [14, 0, -8], LeftElbow: [112, 0, 0], RightHip: [-30, 0, 8], RightKnee: [-14, 0, 0], RightAnkle: [44, 0, 0], LeftHip: [54, 0, -6], LeftKnee: [-52, 0, 0] });
const g2b = espelhar(g1b);
const g3a = mais(guarda, { Root: [-6, 20, 0], RightHip: [58, 0, 14], RightKnee: [-112, 0, 0], LeftHip: [14, 0, 0], LeftKnee: [-26, 0, 0], LeftAnkle: [12, 0, 0] });
const g3b = { Root: [24, 34, 0, 0, 0, -.3], Waist: [6, 14, 0], Neck: [-22, -44, 0], RightShoulder: [-34, 0, 30], RightElbow: [30, 0, 0], LeftShoulder: [54, 0, 6], LeftElbow: [96, 0, 0], RightHip: [84, 0, 32], RightKnee: [-4, 0, 0], RightAnkle: [-10, 0, 0], LeftHip: [-26, 0, 0], LeftKnee: [-12, 0, 0], LeftAnkle: [14, 0, 0] };
const g4a = mais(encolhido, { Root: [-14, -60, 0, 0, .1, 0], Waist: [-20, -26, 0], Neck: [20, 60, 0], RightHip: [80, 0, 0], LeftHip: [60, 0, 0], RightKnee: [-90, 0, 0], LeftKnee: [-90, 0, 0] });
const g4 = (y, dy, ext) => ({ Root: [8, y, 0, 0, dy, -.2], Waist: [-4, 18, 0], Neck: [0, 0, 0], RightShoulder: [-10, 0, 62], LeftShoulder: [-10, 0, -62], RightElbow: [20, 0, 0], LeftElbow: [20, 0, 0], RightHip: [ext ? 92 : 60, 0, ext ? 18 : 0], RightKnee: [ext ? -3 : -95, 0, 0], RightAnkle: [ext ? 0 : -20, 0, 0], LeftHip: [30, 0, 0], LeftKnee: [-88, 0, 0], LeftAnkle: [-25, 0, 0] });

export const CLIPES = {
  parado: { nome: 'Parado', dur: 2.6, laco: true, chao: true, quadros: [[0, parado], [1.3, respira], [2.6, parado]] },
  corrida: { nome: 'Corrida', dur: .46, laco: true, quadros: [[0, c0], [.115, c1], [.23, espelhar(c0)], [.345, espelhar(c1)], [.46, c0]] },
  // "y" é a altura do pulo; no jogo quem move o personagem é a física
  pulo: { nome: 'Pulo', dur: 1.45, quadros: [[0, parado], [.14, agachado, 'chao'], [.26, subindo], [.55, subindo], [.78, caindo], [.92, caindo], [1.02, agachado, 'chao'], [1.4, parado]], y: t => arco(t, .16, .94, 3.4) },
  puloDuplo: { nome: 'Pulo duplo', dur: 1.95, quadros: [[0, parado], [.14, agachado, 'chao'], [.26, subindo], [.5, subindo], [.6, giro(encolhido, -60)], [.82, giro(encolhido, -230)], [.98, giro(encolhido, -320)], [1.1, giro(caindo, -364)], [1.4, giro(caindo, -364)], [1.5, giro(agachado, -368), 'chao'], [1.9, giro(parado, -360)]],
    y: t => t < .52 ? arco(t, .16, .94, 3.2) : arco(t, .52, 1.42, 2.6, arco(.52, .16, .94, 3.2), 0) },
  esquiva: { nome: 'Esquiva', dur: .85, quadros: [[0, guarda, 'chao'], [.08, giro(agachado, -40, -.5)], [.17, giro(encolhido, -130, -.95)], [.29, giro(encolhido, -265, -1.0)], [.4, giro(agachado, -352), 'chao'], [.55, giro(agachado, -366), 'chao'], [.85, giro(guarda, -360), 'chao']].map((q, i, a) => (i === a.length - 1 && (q[1] = mais(guarda, { Root: [-360, -28, 0] })), q)), z: t => -7 * suave(limite((t - .04) / .4)),
    alto: t => 2.06 * (t < .185 ? suave(limite((t - .01) / .175)) : 1 - suave(limite((t - .185) / .145))) }, // sobe no meio do giro, para a cabeça não entrar no chão
  combate: { nome: 'Combate', dur: 2.75, golpes: [.41, .75, 1.13, 1.68], quadros: [[0, guarda, 'chao'], [.25, guarda, 'chao'], [.33, g1a, 'chao'], [.41, g1b, 'chao'], [.5, g1b, 'chao'], [.66, mais(espelhar(g1a), { Root: [0, 34, 0] }), 'chao'], [.75, g2b, 'chao'], [.85, g2b, 'chao'], [1.02, g3a, 'chao'], [1.13, g3b, 'chao'], [1.25, g3b, 'chao'], [1.42, g4a], [1.54, g4(90, .75, false)], [1.62, g4(230, .95, true)], [1.7, g4(345, .9, true)], [1.8, g4(400, .6, true)], [1.96, mais(agachado, { Root: [-8, 360, 0] }), 'chao'], [2.2, mais(agachado, { Root: [-8, 345, 0] }), 'chao'], [2.55, mais(guarda, { Root: [0, 332, 0] }), 'chao'], [2.75, mais(guarda, { Root: [0, 332, 0] }), 'chao']] },
  selo: { nome: 'Selo', dur: .8, quadros: [[0, caindo], [.16, selo, 'chao'], [.8, selo, 'chao']] },
  guarda: { nome: 'Guarda', dur: 1, laco: true, chao: true, quadros: [[0, guarda], [.5, mais(guarda, { Waist: [-13, 0, 0] })], [1, guarda]] },
};
export const limite = x => Math.min(1, Math.max(0, x));
export const suave = x => x * x * (3 - 2 * x);
function arco(t, a, b, alt, ya = 0, yb = 0) { // parábola entre a e b
  if (t <= a) return ya; if (t >= b) return yb;
  const u = (t - a) / (b - a);
  return ya + (yb - ya) * u + 4 * alt * u * (1 - u);
}

// Pose no instante t: { pose, chao (0..1), y, z }
export function amostrar(clipe, t) {
  t = clipe.laco ? t % clipe.dur : Math.min(t, clipe.dur);
  const q = clipe.quadros; let i = 0;
  while (i < q.length - 2 && t >= q[i + 1][0]) i++;
  const a = q[i], b = q[i + 1], u = suave(limite((t - a[0]) / (b[0] - a[0]))), pose = {};
  for (const n of new Set([...Object.keys(a[1]), ...Object.keys(b[1])])) {
    const x = a[1][n] ?? [], y = b[1][n] ?? [];
    pose[n] = [0, 1, 2, 3, 4, 5].map(k => (x[k] ?? 0) + ((y[k] ?? 0) - (x[k] ?? 0)) * u);
  }
  if (clipe.alto) pose.Root[4] += clipe.alto(t);
  const alt = clipe.y ? clipe.y(t) : 0;
  return { pose, chao: clipe.chao || (alt <= 0 && a[2] === 'chao' && b[2] === 'chao') || (alt <= 0 && !!clipe.y), y: alt, z: clipe.z ? clipe.z(t) : 0 };
}
