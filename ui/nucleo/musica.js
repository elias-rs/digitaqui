// Trilhas do Infantil. Nada é gravado: cada música nasce de uma melodia curta escrita aqui, tocada por
// instrumentos calculados na hora. As notas fortes caem sempre dentro do acorde, por isso tudo combina.
// O nível da criança muda o andamento, o tom e quantos instrumentos tocam juntos.
import { mesa, TAXA_SOM as TAXA } from './som.js';

const ESCALAS = {
  maior: [0, 2, 4, 5, 7, 9, 11],
  lidio: [0, 2, 4, 6, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  dorico: [0, 2, 3, 5, 7, 9, 10]
};
// a e b: melodias de dois compassos, em colcheias "tempo:degrau" (degrau 0 = tom da música; 7 = uma oitava acima)
// ac: um acorde por compasso, em degraus; est: jeito de acompanhar; voz: quem canta
const F = (bpm, raiz, modo, est, voz, ac, a, b, comp = 8) => ({ bpm, raiz, modo, est, voz, ac: [...ac].map(Number), a, b, comp });
export const FAIXAS = {
  // Minigames
  pedras: F(104, 60, 'maior', 'arpejo', 'marimba', '05340534', '0:4 2:5 3:4 4:2 8:4 10:5 12:7', '0:7 2:6 4:4 8:5 9:4 10:2 12:4'),
  esconde: F(96, 57, 'dorico', 'pizz', 'marimba', '03036434', '0:4 1:5 3:4 6:2 8:4 9:5 11:7', '0:7 3:6 4:5 8:4 11:2 12:1'),
  corrida: F(
    132,
    62,
    'maior',
    'galope',
    'sanfona',
    '04053404',
    '0:0 1:2 2:4 4:4 6:5 7:4 8:2 10:4 12:5 14:4',
    '0:7 2:7 3:6 4:5 6:4 8:5 10:4 11:2 12:0'
  ),
  banda: F(100, 60, 'mixo', 'baiao', 'sanfona', '00330404', '0:0 2:2 4:4 6:5 8:4 10:2 12:4', '0:7 2:6 4:5 6:4 8:3 10:4 12:0'),
  fotos: F(76, 57, 'lidio', 'ondas', 'flauta', '04150415', '0:4 4:6 6:7 8:4 12:2', '0:8 3:7 4:4 8:5 12:4'),
  torre: F(100, 65, 'maior', 'marcha', 'assobio', '03040314', '0:0 1:1 2:2 4:4 6:4 8:5 9:4 10:3 12:2', '0:4 2:7 4:6 5:5 6:4 8:3 10:1 12:0'),
  oficina: F(
    112,
    60,
    'lidio',
    'maquina',
    'caixinha',
    '01040514',
    '0:0 1:4 2:0 3:4 4:5 6:4 8:1 9:5 10:1 11:5 12:4',
    '0:7 1:4 2:7 3:4 4:6 6:5 8:4 9:2 10:4 12:0'
  ),
  baloes: F(92, 65, 'maior', 'valsa', 'caixinha', '04350430', '0:4 2:5 4:7 6:6 8:4', '0:9 2:8 4:7 6:4 10:5', 6),
  vitaminas: F(108, 60, 'maior', 'bossa', 'violao', '05140534', '0:4 3:5 6:4 8:2 11:4 12:5', '0:7 3:6 4:4 8:5 10:4 11:2 14:1'),
  vagalumes: F(66, 60, 'maior', 'ninar', 'caixinha', '03050350', '0:4 4:2 6:4 8:5 12:4', '0:7 4:5 8:4 10:2 12:0'),
  // Aventuras
  tatu: F(100, 62, 'mixo', 'baiao', 'sanfona', '00340034', '0:4 1:5 2:4 4:2 6:0 8:2 10:3 12:4', '0:7 2:6 3:5 4:4 8:5 10:4 12:2'),
  rio: F(80, 60, 'maior', 'ondas', 'flauta', '03050430', '0:4 3:5 4:4 8:2 10:4 12:5', '0:7 4:5 6:4 8:2 12:0'),
  jardim: F(116, 65, 'maior', 'valsa', 'flauta', '05340534', '0:4 1:5 2:4 4:7 6:6 8:5', '0:9 2:7 4:5 6:4 8:2 10:4', 6),
  mar: F(72, 59, 'lidio', 'ondas', 'pad', '01040104', '0:4 4:5 8:7 12:6', '0:8 4:7 8:4 12:2'),
  espaco: F(84, 57, 'lidio', 'arpejo', 'assobio', '04150414', '0:0 2:4 4:8 8:7 10:6 12:4', '0:9 4:8 6:7 8:4 12:4'),
  trem: F(
    124,
    60,
    'maior',
    'galope',
    'marimba',
    '00340334',
    '0:4 2:4 3:4 4:5 6:4 8:2 10:2 11:2 12:4',
    '0:7 2:7 3:6 4:5 8:4 10:3 11:2 12:0'
  ),
  gelo: F(88, 67, 'maior', 'pizz', 'caixinha', '05340530', '0:4 2:2 4:0 6:2 8:4 10:7', '0:9 2:7 4:4 8:5 10:4 12:2'),
  telhado: F(92, 57, 'dorico', 'bossa', 'violao', '03060340', '0:4 3:5 4:4 6:2 8:0 11:2 12:4', '0:7 3:6 4:4 8:3 11:2 12:0'),
  dino: F(96, 55, 'mixo', 'marcha', 'marimba', '00630063', '0:0 2:0 3:2 4:4 8:4 10:5 12:4', '0:7 2:6 4:4 8:3 10:2 12:0'),
  circo: F(
    126,
    60,
    'maior',
    'marcha',
    'sanfona',
    '04043404',
    '0:4 1:3 2:4 3:3 4:4 6:7 8:5 9:4 10:3 12:1',
    '0:7 1:6 2:7 4:4 6:2 8:4 9:3 10:1 12:0'
  ),
  semfreios: F(
    138,
    62,
    'maior',
    'galope',
    'marimba',
    '05340534',
    '0:0 1:2 2:4 3:7 4:6 6:4 8:5 9:4 10:2 12:4',
    '0:9 2:8 3:7 4:4 6:5 8:7 10:5 11:4 12:2'
  )
};

// Trilhas que soam mais cheias ficam um pouco mais baixas
const GANHO = { oficina: 0.66, fotos: 0.8, rio: 0.8, jardim: 0.86, espaco: 0.88, torre: 0.9, trem: 0.9 };

// ----- Do papel para as notas -----
const le = t => t.split(' ').map(x => x.split(':').map(Number));
export function compoe(id, forca = 0) {
  const f = FAIXAS[id],
    E = ESCALAS[f.modo],
    C = f.comp,
    tom = f.raiz + [0, 2, -2, 4, 5][Math.min(4, Math.floor(forca * 5))],
    nota = g => tom + 12 * Math.floor(g / 7) + E[((g % 7) + 7) % 7],
    ev = [],
    poe = (t, i, g, d, v) => ev.push({ t, i, m: nota(g), d, v }),
    bate = (t, i, v) => ev.push({ t, i, m: 60, d: 1, v }),
    acorde = c => [c, c + 2, c + 4],
    // O degrau do acorde mais perto do que a melodia pede
    encaixa = (g, c) => {
      let m = g,
        dm = 99;
      for (let o = -14; o <= 21; o += 7)
        for (const x of acorde(c)) {
          const d = Math.abs(x + o - g) + (x + o < g ? 0.1 : 0);
          if (d < dm) {
            dm = d;
            m = x + o;
          }
        }
      return m;
    };
  const camada = q => forca >= q,
    A = le(f.a),
    B = le(f.b),
    // Forma: A A B A, um respiro e, na volta, uma variação
    forma = [A, A, B, A, null, B, A, B, A, null],
    motivos = forma.length;
  for (let k = 0; k < motivos; k++) {
    const t0 = k * 2 * C,
      M = forma[k];
    for (let q = 0; q < 2; q++) {
      const c = k === motivos - 1 && q ? 0 : f.ac[(k * 2 + q) % f.ac.length],
        t = t0 + q * C;
      acompanha(f.est, t, c, C, poe, bate, camada, k);
    }
    if (!M) continue;
    M.forEach(([x, g], i) => {
      const c = f.ac[(k * 2 + Math.floor(x / C)) % f.ac.length],
        prox = i + 1 < M.length ? M[i + 1][0] : 2 * C,
        d = Math.min(prox - x, f.voz === 'flauta' || f.voz === 'pad' ? 6 : 4),
        forte = x % 2 === 0 || d > 1,
        h = forte ? encaixa(g, c) : g,
        // Na segunda metade, com mais nível, a melodia sobe uma oitava em alguns trechos
        o = k > 5 && camada(0.6) && f.raiz < 62 ? 7 : 0;
      poe(t0 + x, f.voz, h + o, d, x % 4 === 0 ? 0.62 : 0.5);
      if (camada(0.45) && forte && d > 1 && k > 1) poe(t0 + x, 'marimba', encaixa(h - 2.4, c), d, 0.2);
      if (camada(0.75) && d > 2) poe(t0 + x + 1, 'caixinha', encaixa(h + 4, c) + 7, 2, 0.13);
    });
  }
  // Nota de fundo colada na melodia (meio tom) sai; nota aguda demais desce uma oitava
  const canta = ev.filter(e => e.i === f.voz && e.v > 0.45),
    limpas = ev.filter(e => e.v > 0.45 || e.m === 60 || !canta.some(c => Math.abs(c.m - e.m) === 1 && c.t < e.t + e.d && e.t < c.t + c.d));
  canta.forEach(e => {
    e.canta = true;
  });
  limpas.forEach(e => {
    while (e.m > 86) e.m -= 12;
    e.v *= GANHO[id] || 1;
  });
  limpas.sort((a, b) => a.t - b.t);
  return { ev: limpas, fim: motivos * 2 * C, seg: 30 / (f.bpm * (1 + 0.13 * forca)), voz: f.voz, comp: C };
}
function acompanha(est, t, c, C, poe, bate, camada, k) {
  const b = c > 3 ? c - 14 : c - 7,
    [x, y, z] = [c, c + 2, c + 4];
  const J = {
    arpejo: () => {
      poe(t, 'baixo', b, 4, 0.5);
      poe(t + 4, 'baixo', b + 4, 4, 0.36);
      (camada(0.2) ? [x, y, z, y, x + 7, z, y, z] : [x, null, z, null, y, null, z]).forEach(
        (n, i) => n !== null && poe(t + i, 'violao', n - 0, 2, 0.2)
      );
    },
    pizz: () => {
      poe(t, 'baixo', b, 2, 0.5);
      poe(t + 5, 'baixo', b + 4, 2, 0.36);
      [2, 4, 7].forEach(i => poe(t + i, 'pizz', [y, z, x][i % 3], 1, 0.28));
      if (camada(0.2)) [1, 6].forEach(i => poe(t + i, 'pizz', z, 1, 0.16));
    },
    galope: () => {
      [0, 4].forEach(i => poe(t + i, 'baixo', i ? b + 4 : b, 2, 0.48));
      [2, 3, 6, 7].forEach(i => [y, z].forEach(n => poe(t + i, 'violao', n, 1, i % 2 ? 0.12 : 0.2)));
    },
    baiao: () => {
      poe(t, 'baixo', b, 3, 0.52);
      poe(t + 3, 'baixo', b, 2, 0.4);
      poe(t + 6, 'baixo', b + 4, 2, 0.4);
      [2, 5, 7].forEach(i => [x, z].forEach(n => poe(t + i, 'violao', n, 1, 0.18)));
      if (camada(0.2)) [0, 2, 4, 6].forEach(i => bate(t + i, 'triangulo', i % 4 ? 0.1 : 0.05));
    },
    ondas: () => {
      poe(t, 'baixo', b, C, 0.42);
      [x, y, z].forEach((n, i) => poe(t + i * 0.12, 'pad', n, C, 0.17));
      if (camada(0.2)) [2, 4, 6].forEach((i, j) => poe(t + i, 'caixinha', [z, x + 7, y + 7][j], 3, 0.12));
    },
    marcha: () => {
      [0, 4].forEach(i => poe(t + i, 'baixo', i ? b + 4 : b, 2, 0.5));
      [2, 6].forEach(i => [x, y, z].forEach(n => poe(t + i, 'pizz', n, 1, 0.2)));
    },
    maquina: () => {
      [0, 3, 6].forEach(i => poe(t + i, 'baixo', b, 1, 0.44));
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => (i % 2 || camada(0.2)) && poe(t + i, 'pizz', [x, z, y, z][i % 4], 1, 0.17));
    },
    valsa: () => {
      poe(t, 'baixo', b, 2, 0.5);
      [2, 4].forEach(i => [y, z].forEach(n => poe(t + i, 'violao', n, 2, 0.2)));
      if (camada(0.2)) poe(t + 5, 'violao', x + 7, 1, 0.13);
    },
    bossa: () => {
      poe(t, 'baixo', b, 3, 0.5);
      poe(t + 3, 'baixo', b + 4, 1, 0.3);
      poe(t + 4, 'baixo', b + 4, 3, 0.42);
      (k % 2 ? [0, 3, 6] : [1, 4, 7]).forEach(i => [x, y, z].forEach(n => poe(t + i, 'violao', n, 2, 0.16)));
    },
    ninar: () => {
      poe(t, 'baixo', b, C, 0.36);
      [0, 2, 4, 6].forEach((i, j) => poe(t + i, 'violao', [x, z, y + 7, z][j], 3, 0.17));
      if (camada(0.2)) [x, z].forEach(n => poe(t, 'pad', n, C, 0.1));
    }
  };
  J[est]();
  // Percussão de brinquedo: entra só com mais nível, sempre baixinha
  if (camada(0.35) && !['ondas', 'ninar'].includes(est)) for (let i = 1; i < C; i += 2) bate(t + i, 'chocalho', i % 4 === 3 ? 0.14 : 0.08);
  if (camada(0.55) && est !== 'ninar' && est !== 'ondas') {
    bate(t, 'bumbo', 0.34);
    if (C === 8) bate(t + 4, 'bumbo', 0.24);
  }
  if (camada(0.75) && C === 8 && !['ondas', 'ninar'].includes(est)) [2, 6].forEach(i => bate(t + i, 'estalo', 0.12));
}

// ----- Instrumentos: uma nota de cada, calculada uma vez; as outras saem mudando a velocidade -----
const T2 = Math.PI * 2;
const soma = (seg, fn) => {
  const b = new Float32Array(Math.ceil(seg * TAXA));
  for (let i = 0; i < b.length; i++) b[i] = fn(i / TAXA, i / b.length);
  return b;
};
const sai = (k, q = 8) => Math.min(1, (1 - k) * q);
const INSTR = {
  // [nota de referência, som, sustenta]
  marimba: [
    72,
    () =>
      soma(
        0.9,
        (s, k) =>
          Math.min(1, s / 0.003) *
          sai(k) *
          (Math.sin(T2 * 523.25 * s) * Math.exp(-6 * s) + 0.22 * Math.sin(T2 * 2093 * s) * Math.exp(-26 * s))
      )
  ],
  caixinha: [
    84,
    () =>
      soma(
        1.6,
        (s, k) =>
          Math.min(1, s / 0.002) *
          sai(k) *
          (0.7 * Math.sin(T2 * 1046.5 * s) * Math.exp(-3.4 * s) + 0.16 * Math.sin(T2 * 3150 * s) * Math.exp(-11 * s))
      )
  ],
  flauta: [
    72,
    () =>
      soma(2.6, (s, k) => {
        const v = T2 * 523.25 * s + 0.35 * Math.min(1, s / 0.5) * Math.sin(T2 * 4.8 * s);
        return 0.62 * Math.min(1, s / 0.06) * sai(k, 5) * (Math.sin(v) + 0.14 * Math.sin(2 * v) + 0.05 * Math.sin(3 * v));
      }),
    true
  ],
  assobio: [
    76,
    () =>
      soma(
        2.2,
        (s, k) =>
          0.55 * Math.min(1, s / 0.045) * sai(k, 5) * Math.sin(T2 * 659.25 * s + 0.4 * Math.min(1, s / 0.3) * Math.sin(T2 * 5.4 * s))
      ),
    true
  ],
  sanfona: [
    67,
    () =>
      soma(2.2, (s, k) => {
        let x = 0;
        for (let h = 1; h < 8; h++) x += (Math.sin(T2 * 392 * h * s) + 0.7 * Math.sin(T2 * 393.6 * h * s)) / (h * h * 0.8 + 0.6);
        return 0.23 * x * Math.min(1, s / 0.035) * sai(k, 5);
      }),
    true
  ],
  pad: [
    60,
    () =>
      soma(
        4.2,
        (s, k) =>
          0.34 *
          Math.min(1, s / 0.5) *
          sai(k, 3) *
          (Math.sin(T2 * 261.63 * s) + 0.8 * Math.sin(T2 * 262.5 * s) + 0.25 * Math.sin(T2 * 523.6 * s))
      ),
    true
  ],
  violao: [
    60,
    () => {
      // Corda dedilhada: um sopro que dá voltas e vai perdendo o brilho
      const n = Math.round(TAXA / 261.63),
        c = new Float32Array(n);
      let r = 777;
      for (let i = 0; i < n; i++) {
        r = (r * 16807) % 2147483647;
        c[i] = r / 1073741823.5 - 1;
      }
      for (let v = 0; v < 3; v++) for (let i = 0; i < n; i++) c[i] = (c[i] + c[(i + 1) % n]) / 2;
      let p = 0;
      return soma(1.5, (s, k) => {
        const x = c[p],
          q = (p + 1) % n;
        c[p] = 0.4975 * (x + c[q]);
        p = q;
        return x * 1.5 * sai(k) * Math.min(1, s / 0.002);
      });
    }
  ],
  pizz: [
    67,
    () => soma(0.4, (s, k) => Math.min(1, s / 0.003) * sai(k) * Math.exp(-13 * s) * (Math.sin(T2 * 392 * s) + 0.3 * Math.sin(T2 * 784 * s)))
  ],
  baixo: [
    43,
    () =>
      soma(
        1.8,
        (s, k) => 0.9 * Math.min(1, s / 0.012) * sai(k, 6) * Math.exp(-1.9 * s) * (Math.sin(T2 * 98 * s) + 0.32 * Math.sin(T2 * 196 * s))
      )
  ],
  chocalho: [60, () => ruido(0.07, 6500, 40, 0.012)],
  estalo: [60, () => ruido(0.08, 2600, 55, 0.001)],
  triangulo: [60, () => soma(0.5, (s, k) => 0.4 * sai(k) * Math.exp(-9 * s) * (Math.sin(T2 * 4100 * s) + 0.6 * Math.sin(T2 * 6150 * s)))],
  bumbo: [60, () => soma(0.28, (s, k) => sai(k) * Math.exp(-14 * s) * Math.sin(T2 * (58 * s + 2.2 * (1 - Math.exp(-28 * s)))))]
};
function ruido(seg, corte, q, at) {
  const g = Math.exp((-T2 * corte) / TAXA);
  let r = 4242,
    y = 0,
    a = 0;
  return soma(seg, (s, k) => {
    r = (r * 16807) % 2147483647;
    const x = r / 1073741823.5 - 1;
    y = g * (y + x - a);
    a = x;
    return y * Math.min(1, s / at) * Math.exp(-q * s) * sai(k);
  });
}
export const instrumento = n => INSTR[n];

// ----- Tocador -----
const cfg = { liga: true, vol: 0.5 };
const prontos = new Map();
let saida = null,
  M = null,
  tique = 0;
const amostra = (ctx, i) => {
  let b = prontos.get(i);
  if (!b) {
    const d = INSTR[i][1]();
    b = ctx.createBuffer(1, d.length, TAXA);
    b.getChannelData(0).set(d);
    prontos.set(i, b);
  }
  return b;
};
export function nota(ctx, onde, e, quando, seg) {
  const [ref, , sus] = INSTR[e.i],
    s = ctx.createBufferSource(),
    g = ctx.createGain(),
    d = e.d * seg;
  s.buffer = amostra(ctx, e.i);
  s.playbackRate.value = 2 ** ((e.m - ref) / 12);
  g.gain.setValueAtTime(e.v, quando);
  if (sus) {
    g.gain.setValueAtTime(e.v, quando + d * 0.8);
    g.gain.linearRampToValueAtTime(0.0001, quando + d * 1.02 + 0.08);
  }
  s.connect(g);
  g.connect(onde);
  s.onended = () => {
    s.disconnect();
    g.disconnect();
  };
  s.start(quando);
  if (sus) s.stop(quando + d + 0.14);
}
// Toca uma trilha. `de`: começar deste ponto, em colcheias; `semVoz`: só o acompanhamento
export function tocaMusica(id, forca = 0, { de = 0, semVoz = false, atraso = 0 } = {}) {
  if (!FAIXAS[id]) return;
  if (M && M.id === id && M.forca === forca && !de && !semVoz) return;
  solta();
  M = { id, forca, semVoz, P: compoe(id, forca), i: 0, volta: 0, de, atraso };
  comeca();
}
function comeca() {
  clearInterval(tique);
  if (!M || !cfg.liga || !cfg.vol || document.hidden) return;
  const a = mesa(true);
  if (!a) return;
  const { ctx } = a;
  saida = ctx.createGain();
  // Corta os agudos: a música fica atrás dos sons do jogo e não cansa
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = 4200;
  saida.connect(f);
  f.connect(a.saida);
  saida.filtro = f;
  saida.gain.setValueAtTime(0.0001, ctx.currentTime);
  saida.gain.linearRampToValueAtTime(cfg.vol, ctx.currentTime + 0.5);
  const P = M.P;
  M.ini = ctx.currentTime + 0.12 + M.atraso - (M.de % P.fim) * P.seg;
  M.atraso = 0;
  M.volta = 0;
  M.i = P.ev.findIndex(e => e.t >= M.de % P.fim);
  if (M.i < 0) M.i = 0;
  const anda = () => {
    if (!M || !saida) return;
    const ate = ctx.currentTime + 0.4;
    for (let g = 0; g < 80; g++) {
      if (M.i >= P.ev.length) {
        M.i = 0;
        M.volta++;
      }
      const e = P.ev[M.i],
        q = M.ini + (M.volta * P.fim + e.t) * P.seg;
      if (q > ate) break;
      // Se o computador engasgou, pula o que já passou em vez de tocar tudo junto
      if (q > ctx.currentTime - 0.03 && !(M.semVoz && e.canta)) nota(ctx, saida, e, Math.max(q, ctx.currentTime), P.seg);
      M.i++;
    }
  };
  anda();
  tique = setInterval(anda, 120);
}
function solta(seg = 0.35) {
  clearInterval(tique);
  mesa(false);
  if (saida) {
    const s = saida,
      t = s.context.currentTime;
    saida = null;
    s.gain.cancelScheduledValues(t);
    s.gain.setValueAtTime(s.gain.value, t);
    s.gain.linearRampToValueAtTime(0.0001, t + seg);
    setTimeout(
      () => {
        s.disconnect();
        s.filtro.disconnect();
      },
      seg * 1000 + 700
    );
  }
}
export function paraMusica(seg) {
  M = null;
  solta(seg);
}
export function pausaMusica(p) {
  if (p) solta(0.2);
  else if (M && !saida) comeca();
}
// Uma nota solta, tocada pela criança no jogo da banda
export function tocaNota(e, seg = 0.25) {
  if (!cfg.liga && !saida) return;
  const a = mesa(!!saida);
  if (a) nota(a.ctx, a.saida, e, a.ctx.currentTime, seg);
}
export function ajustaMusica(a) {
  const liga = a.som !== false && a.musica !== false,
    vol = ((a.volMusica ?? 50) / 100) ** 1.3 * 0.9,
    mudou = liga !== cfg.liga;
  cfg.liga = liga;
  if (vol !== cfg.vol) {
    cfg.vol = vol;
    if (saida) saida.gain.setTargetAtTime(vol, saida.context.currentTime, 0.05);
  }
  if (mudou) liga ? M && !saida && comeca() : solta(0.15);
}
document.addEventListener('visibilitychange', () => pausaMusica(document.hidden));
