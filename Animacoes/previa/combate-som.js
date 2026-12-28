// Combate do Ninja do som. Mesmo formato do animacoes.js: ângulos (graus) por junta do R15.
// A arma do braço direito tem trilha própria: pulso (a placa salta e vibra) e vento (a capa levanta).
import { limite, suave } from './animacoes.js';
const mais = (...p) => Object.assign({}, ...p), S = x => suave(limite(x));
const guarda = { Root: [-2, -22, 0], Waist: [-9, 0, 0], Neck: [8, 20, 0], RightShoulder: [34, 0, 16], RightElbow: [84, 0, 0], RightWrist: [24, 0, 0], LeftShoulder: [62, 0, -10], LeftElbow: [52, 0, 0], LeftWrist: [30, 0, 0], RightHip: [-18, 0, 14], RightKnee: [-34, 0, 0], RightAnkle: [48, 0, 0], LeftHip: [44, 0, -12], LeftKnee: [-54, 0, 0], LeftAnkle: [12, 0, 0] };
const base = { RightHip: [18, 0, 20], RightKnee: [-46, 0, 0], RightAnkle: [28, 0, -18], LeftHip: [18, 0, -20], LeftKnee: [-46, 0, 0], LeftAnkle: [28, 0, 18] }; // pés abertos
const palmaA = mais(guarda, { Root: [0, -46, 0], Waist: [-4, -20, 0], Neck: [4, 58, 0], RightShoulder: [-20, 0, 22], RightElbow: [100, 0, 0] });
const palmaB = mais(guarda, { Root: [-9, 20, 0], Waist: [-15, 28, 0], Neck: [18, -42, 0], RightShoulder: [108, 0, 24], RightElbow: [3, 0, 0], RightWrist: [62, 0, 0], LeftShoulder: [6, 0, -26], LeftElbow: [92, 0, 0], RightHip: [-32, 0, 8], RightKnee: [-14, 0, 0], RightAnkle: [46, 0, 0], LeftHip: [56, 0, -8], LeftKnee: [-54, 0, 0], LeftAnkle: [14, 0, 0] });
const cotoveloA = mais(guarda, { Root: [-3, 38, 0], Waist: [-8, 18, 0], Neck: [6, -50, 0], LeftShoulder: [40, 0, -34], LeftElbow: [128, 0, 0], RightShoulder: [30, 0, 10], RightElbow: [96, 0, 0] });
const cotoveloB = mais(guarda, { Root: [-9, -40, 0], Waist: [-14, -26, 0], Neck: [14, 58, 0], LeftShoulder: [98, 0, 14], LeftElbow: [136, 0, 0], RightShoulder: [-16, 0, 20], RightElbow: [80, 0, 0], RightHip: [50, 0, 10], RightKnee: [-52, 0, 0], RightAnkle: [12, 0, 0], LeftHip: [-28, 0, -8], LeftKnee: [-16, 0, 0], LeftAnkle: [42, 0, 0] });
// arma na frente do corpo: antebraço cruzado, com a placa virada para o adversário
const armaBraco = { RightShoulder: [34, 78, 6], RightElbow: [92, 0, 0], RightWrist: [0, 0, 0] };
const cruza = mais(base, armaBraco, { Root: [-2, 14, 0], Waist: [-6, 14, 0], Neck: [4, -24, 0], LeftShoulder: [70, 0, -52], LeftElbow: [36, 0, 0] });
const bate = mais(base, armaBraco, { Root: [-4, 4, 0], Waist: [-10, -6, 0], Neck: [6, 0, 0], RightShoulder: [26, 78, 6], LeftShoulder: [66, 0, 26], LeftElbow: [74, 0, 0] });
const carrega = mais(guarda, { Root: [2, -44, 0], Waist: [6, -34, 0], Neck: [-2, 72, 0], RightShoulder: [-34, 0, 34], RightElbow: [78, 0, 0], RightWrist: [0, 0, 0], LeftShoulder: [74, 0, -4], LeftElbow: [22, 0, 0], RightHip: [2, 0, 16], RightKnee: [-62, 0, 0], RightAnkle: [54, 0, 0] });
// placa reta para a frente, para a onda sair dela na direção do golpe
const estouro = mais(armaBraco, { Root: [-7, 8, 0, 0, 0, -.25], Waist: [-10, 8, 0], Neck: [12, -14, 0], RightShoulder: [35, 70, -10], RightElbow: [92, 0, 0], LeftShoulder: [64, 0, 34], LeftElbow: [58, 0, 0], RightHip: [-28, 0, 14], RightKnee: [-14, 0, 0], RightAnkle: [46, 0, 0], LeftHip: [52, 0, -14], LeftKnee: [-60, 0, 0], LeftAnkle: [15, 0, 0] });
const segura = mais(estouro, { Root: [-11, 8, 0, 0, 0, -.1], Waist: [-13, 8, 0], Neck: [18, -14, 0], RightShoulder: [33, 70, -10] });
const respiro = mais(guarda, { Root: [-3, -8, 0], Waist: [-16, 0, 0], Neck: [12, 6, 0], RightShoulder: [22, 0, 20], RightElbow: [40, 0, 0], LeftShoulder: [24, 0, -14], LeftElbow: [44, 0, 0] });

export const T = { bate: 1.3, puxa: 1.42, solta: 2.04, fim: 2.84 };
const c = 'chao';
export const CLIPE_SOM = { nome: 'Combate com a arma de som', dur: 3.9, golpes: [.46, .88, T.solta], quadros: [[0, guarda, c], [.22, guarda, c], [.35, palmaA, c], [.46, palmaB, c], [.56, palmaB, c], [.74, cotoveloA, c], [.88, cotoveloB, c], [.98, cotoveloB, c], [1.18, cruza, c], [T.bate, bate, c], [T.puxa, bate, c], [1.76, carrega, c], [1.92, carrega, c], [T.solta, estouro, c], [T.fim, segura, c], [3.12, respiro, c], [3.3, respiro, c], [3.65, guarda, c], [3.9, guarda, c]],
  z: t => -.7 * S((t - .35) / .11) - .5 * S((t - .74) / .14) - .5 * S((t - 1.94) / .1) + 1.7 * (1 - (1 - limite((t - T.solta - .02) / .7)) ** 3) }; // avança nos golpes e desliza para trás no coice
export function trilhaArma(t) {
  const b = t - T.bate, toque = b >= 0 && b < .4 ? Math.exp(-b * 9) * Math.abs(Math.cos(b * 60)) : 0; // a pancada acorda a placa
  const carga = t > T.puxa && t < T.solta ? (.22 + .2 * Math.sin(t * 150)) * S((t - T.puxa) / .5) : 0;
  const d = t - T.solta, som = d >= 0 && t < T.fim ? Math.abs(Math.sin(d / .2 * Math.PI + .9)) * (1 - .45 * d / .8) * S(d / .03) : 0; // quatro batidas
  return { pulso: Math.max(toque * .6, carga, som), vento: d > 0 ? .5 * S(d / .1) * (1 - S((t - T.fim + .1) / .4)) : 0, treme: som, t };
}
// tremor do coice, somado à pose
export const tremer = (pose, k, t) => { if (!k) return pose; const p = { ...pose }, s = Math.sin(t * 95) * k; for (const [n, a] of [['Waist', 1.6], ['Neck', -1.6], ['RightShoulder', 2.4], ['LeftShoulder', 2.4]]) { p[n] = [...p[n]]; p[n][0] += s * a; } return p; };
