// Sons do Digitaqui. Nenhum arquivo de áudio: cada som é calculado uma vez, na primeira vez em que toca,
// e fica guardado na memória. No mudo, nada é calculado nem tocado.
// São duas famílias: a do Infantil (marimba, bolhas e sinos) e a dos outros modos (madeira, feltro e notas baixas).
const TAXA = 32000;
const cfg = { som: true, vol: 0.6, teclas: true, familia: 'estudo' };
const DAS_TECLAS = new Set(['tecla', 'espaco', 'apaga', 'enter', 'acerto']);
// Escala de cinco notas: qualquer sequência soa bem
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export const degrau = n => PENTA[((n % PENTA.length) + PENTA.length) % PENTA.length];

// ----- Ferramentas de desenho do som -----
const T2 = Math.PI * 2;
const folha = seg => new Float32Array(Math.ceil(seg * TAXA));
// Nota com ataque curto e queda suave; "brilho" acrescenta o toque de marimba ou de sino
function nota(b, { f, a = f, t = 0, d = 0.2, v = 0.5, brilho = 0.2, parcial = 4, ataque = 0.003 }) {
  const i0 = Math.floor(t * TAXA),
    n = Math.floor(d * TAXA);
  let x = 0;
  for (let i = 0; i < n && i0 + i < b.length; i++) {
    const s = i / TAXA,
      k = i / n,
      fr = f * (a / f) ** k;
    x += (T2 * fr) / TAXA;
    const env = Math.min(1, s / ataque) * Math.exp(-5 * k) * Math.min(1, (1 - k) * 12);
    b[i0 + i] += v * env * (Math.sin(x) + brilho * Math.exp(-14 * k) * Math.sin(x * parcial));
  }
}
// Sopro de ruído filtrado: batida de tecla, água, estouro
function sopro(b, { t = 0, d = 0.05, v = 0.4, corte = 3000, ate = corte, queda = 6, ataque = 0.001 }) {
  const i0 = Math.floor(t * TAXA),
    n = Math.floor(d * TAXA);
  let y = 0,
    z = 0,
    r = 22222;
  for (let i = 0; i < n && i0 + i < b.length; i++) {
    const k = i / n,
      c = corte + (ate - corte) * k,
      g = 1 - Math.exp((-T2 * c) / TAXA);
    r = (r * 16807) % 2147483647;
    y += g * (r / 1073741823.5 - 1 - y);
    z += g * (y - z);
    b[i0 + i] += v * z * 2 * Math.min(1, i / TAXA / ataque) * Math.exp(-queda * k) * Math.min(1, (1 - k) * 10);
  }
}
const D5 = 587.33,
  G5 = 783.99,
  C5 = 523.25,
  E5 = 659.25,
  C6 = 1046.5;
const frase = (seg, L) => {
  const b = folha(seg);
  L.forEach(x => nota(b, x));
  return b;
};

// ----- Família do Infantil, com os sons dos minigames -----
const INFANTIL = {
  // Digitação
  tecla: () => frase(0.07, [{ f: 520, a: 760, d: 0.06, v: 0.26, brilho: 0.05 }]),
  espaco: () => frase(0.1, [{ f: 330, a: 470, d: 0.09, v: 0.3, brilho: 0.05 }]),
  apaga: () => frase(0.08, [{ f: 700, a: 400, d: 0.07, v: 0.2, brilho: 0 }]),
  enter: () =>
    frase(0.2, [
      { f: C5, a: 640, d: 0.08, v: 0.24, brilho: 0.05 },
      { f: G5, t: 0.06, d: 0.13, v: 0.22 }
    ]),
  acerto: () => frase(0.2, [{ f: C5, d: 0.19, v: 0.36 }]),
  // Erro: um "tum" baixo e curto, que avisa sem dar bronca
  erro: () =>
    frase(0.17, [
      { f: 196, a: 147, d: 0.16, v: 0.46, brilho: 0.25, parcial: 2 },
      { f: 208, a: 156, d: 0.12, v: 0.2, brilho: 0 }
    ]),
  sequencia: () =>
    frase(0.36, [
      { f: G5, d: 0.16, v: 0.24 },
      { f: C6, t: 0.08, d: 0.27, v: 0.26 }
    ]),
  // Botões e telas
  toque: () => frase(0.1, [{ f: 660, a: 990, d: 0.09, v: 0.24, brilho: 0.08, parcial: 2 }]),
  avanca: () =>
    frase(0.2, [
      { f: 440, d: 0.09, v: 0.24 },
      { f: E5, t: 0.055, d: 0.14, v: 0.26 }
    ]),
  volta: () =>
    frase(0.2, [
      { f: E5, d: 0.09, v: 0.22 },
      { f: 440, t: 0.055, d: 0.14, v: 0.24 }
    ]),
  liga: () =>
    frase(0.17, [
      { f: C5, d: 0.07, v: 0.24 },
      { f: G5, t: 0.045, d: 0.12, v: 0.26 }
    ]),
  desliga: () =>
    frase(0.17, [
      { f: G5, d: 0.07, v: 0.22 },
      { f: C5, t: 0.045, d: 0.12, v: 0.24 }
    ]),
  passo: () => frase(0.03, [{ f: 900, d: 0.028, v: 0.16, brilho: 0 }]),
  // Conclusões
  conclui: () =>
    frase(0.95, [
      { f: C5, d: 0.3, v: 0.3 },
      { f: E5, t: 0.1, d: 0.3, v: 0.3 },
      { f: G5, t: 0.2, d: 0.35, v: 0.3 },
      { f: C6, t: 0.3, d: 0.62, v: 0.34 }
    ]),
  recorde: () =>
    frase(1.4, [
      { f: C5, d: 0.2, v: 0.3 },
      { f: E5, t: 0.09, d: 0.2, v: 0.3 },
      { f: G5, t: 0.18, d: 0.2, v: 0.3 },
      { f: C6, t: 0.27, d: 0.25, v: 0.32 },
      { f: G5, t: 0.42, d: 0.2, v: 0.28 },
      { f: C6, t: 0.52, d: 0.85, v: 0.32 },
      { f: E5 * 2, t: 0.52, d: 0.85, v: 0.2 }
    ]),
  quase: () =>
    frase(0.6, [
      { f: E5, d: 0.25, v: 0.26 },
      { f: D5, t: 0.13, d: 0.25, v: 0.26 },
      { f: E5, t: 0.26, d: 0.33, v: 0.26 }
    ]),
  parou: () =>
    frase(0.5, [
      { f: G5 / 2, d: 0.25, v: 0.3 },
      { f: 329.63, t: 0.12, d: 0.36, v: 0.3 }
    ]),
  perdeu: () =>
    frase(0.95, [
      { f: 392, d: 0.3, v: 0.32 },
      { f: 349.23, t: 0.17, d: 0.3, v: 0.32 },
      { f: 293.66, t: 0.34, d: 0.58, v: 0.34 }
    ]),
  estrela: () => frase(0.5, [{ f: C6, d: 0.48, v: 0.26, brilho: 0.4, parcial: 2.76 }]),
  // Minigames
  cura: () =>
    frase(
      0.6,
      [0, 1, 2, 3, 4, 5].map(i => ({ f: C5 * 2 ** (PENTA[i] / 12), t: i * 0.05, d: 0.3, v: 0.2, brilho: 0.35 }))
    ),
  dano: () => {
    const b = folha(0.24);
    nota(b, { f: 260, a: 110, d: 0.23, v: 0.44, brilho: 0.2, parcial: 2 });
    sopro(b, { d: 0.07, v: 0.24, corte: 900 });
    return b;
  },
  pula: () => frase(0.15, [{ f: 300, a: 640, d: 0.145, v: 0.28, brilho: 0.05 }]),
  gota: () => frase(0.09, [{ f: 520, a: 980, d: 0.085, v: 0.22, brilho: 0 }]),
  agua: () => {
    const b = folha(0.6);
    sopro(b, { d: 0.58, v: 0.75, corte: 3200, ate: 500, queda: 5, ataque: 0.012 });
    nota(b, { f: 240, a: 90, d: 0.25, v: 0.3, brilho: 0 });
    nota(b, { f: 420, a: 900, t: 0.24, d: 0.08, v: 0.14, brilho: 0 });
    nota(b, { f: 520, a: 1100, t: 0.36, d: 0.07, v: 0.1, brilho: 0 });
    return b;
  },
  lanca: () => {
    const b = folha(0.16);
    sopro(b, { d: 0.155, v: 0.4, corte: 700, ate: 3000, queda: 2.5, ataque: 0.03 });
    return b;
  },
  estouro: () => {
    const b = folha(0.13);
    sopro(b, { d: 0.05, v: 0.5, corte: 6000, ate: 1200, queda: 5 });
    nota(b, { f: 720, a: 190, d: 0.12, v: 0.36, brilho: 0 });
    return b;
  },
  ploc: () => frase(0.12, [{ f: 700, a: 260, d: 0.115, v: 0.4, brilho: 0 }]),
  bate: () => {
    const b = folha(0.3);
    for (let i = 0; i < b.length; i++) {
      const s = i / TAXA,
        k = i / b.length,
        e = Math.min(1, s / 0.02) * Math.min(1, (1 - k) * 4);
      b[i] = 0.13 * e * (Math.sin(T2 * 118 * s) + 0.5 * Math.sin(T2 * 236 * s + Math.sin(T2 * 31 * s)) + 0.25 * Math.sin(T2 * 354 * s));
    }
    sopro(b, { d: 0.29, v: 0.2, corte: 1400, queda: 1.5, ataque: 0.02 });
    return b;
  },
  luz: () => frase(0.6, [{ f: C5, d: 0.58, v: 0.3, brilho: 0.35, parcial: 2.76 }])
};

// ----- Família dos outros modos: mais grave, curta e discreta, para horas de treino -----
// Nota de feltro: ataque macio, sem brilho de sino
const feltro = (f, o = {}) => ({ f, brilho: 0.12, parcial: 2, ataque: 0.012, d: 0.3, v: 0.3, ...o });
const ESTUDO = {
  tecla: () => {
    const b = folha(0.06);
    sopro(b, { d: 0.022, v: 0.5, corte: 3800, ate: 1500 });
    nota(b, { f: 230, a: 150, d: 0.055, v: 0.34, brilho: 0 });
    return b;
  },
  espaco: () => {
    const b = folha(0.09);
    sopro(b, { d: 0.03, v: 0.5, corte: 2200, ate: 900 });
    nota(b, { f: 165, a: 105, d: 0.085, v: 0.42, brilho: 0 });
    return b;
  },
  apaga: () => {
    const b = folha(0.05);
    sopro(b, { d: 0.02, v: 0.4, corte: 2600 });
    nota(b, { f: 320, a: 420, d: 0.045, v: 0.18, brilho: 0 });
    return b;
  },
  enter: () => {
    const b = folha(0.14);
    sopro(b, { d: 0.03, v: 0.5, corte: 2600, ate: 1000 });
    nota(b, { f: 190, a: 120, d: 0.09, v: 0.4, brilho: 0 });
    nota(b, { f: 390, t: 0.03, d: 0.1, v: 0.12 });
    return b;
  },
  acerto: () => frase(0.16, [feltro(440, { d: 0.15, v: 0.24 })]),
  erro: () => {
    const b = folha(0.13);
    nota(b, { f: 150, a: 112, d: 0.12, v: 0.46, brilho: 0, ataque: 0.004 });
    sopro(b, { d: 0.04, v: 0.3, corte: 700 });
    return b;
  },
  sequencia: () => frase(0.34, [feltro(392, { d: 0.18, v: 0.2 }), feltro(587.33, { t: 0.09, d: 0.24, v: 0.2 })]),
  toque: () => {
    const b = folha(0.045);
    sopro(b, { d: 0.016, v: 0.32, corte: 2400, ate: 1100 });
    nota(b, { f: 410, a: 330, d: 0.04, v: 0.16, brilho: 0 });
    return b;
  },
  avanca: () => frase(0.24, [feltro(293.66, { d: 0.12, v: 0.22 }), feltro(440, { t: 0.06, d: 0.17, v: 0.22 })]),
  volta: () => frase(0.24, [feltro(440, { d: 0.12, v: 0.2 }), feltro(293.66, { t: 0.06, d: 0.17, v: 0.22 })]),
  liga: () => frase(0.16, [feltro(370, { d: 0.07, v: 0.2 }), feltro(494, { t: 0.045, d: 0.11, v: 0.22 })]),
  desliga: () => frase(0.16, [feltro(494, { d: 0.07, v: 0.2 }), feltro(370, { t: 0.045, d: 0.11, v: 0.22 })]),
  passo: () => frase(0.025, [{ f: 640, d: 0.022, v: 0.13, brilho: 0 }]),
  // Acordes abertos, como um piano elétrico baixinho
  conclui: () =>
    frase(1.3, [
      feltro(196, { d: 1.2, v: 0.2 }),
      feltro(293.66, { t: 0.05, d: 1.1, v: 0.18 }),
      feltro(493.88, { t: 0.1, d: 1.1, v: 0.18 }),
      feltro(587.33, { t: 0.24, d: 1, v: 0.18 })
    ]),
  recorde: () =>
    frase(1.8, [
      feltro(196, { d: 0.6, v: 0.18 }),
      feltro(293.66, { t: 0.05, d: 0.6, v: 0.16 }),
      feltro(440, { t: 0.1, d: 0.6, v: 0.16 }),
      feltro(261.63, { t: 0.46, d: 1.3, v: 0.18 }),
      feltro(392, { t: 0.5, d: 1.25, v: 0.16 }),
      feltro(659.25, { t: 0.55, d: 1.2, v: 0.18 }),
      feltro(783.99, { t: 0.72, d: 1, v: 0.14 })
    ]),
  quase: () => frase(0.6, [feltro(392, { d: 0.26, v: 0.2 }), feltro(349.23, { t: 0.15, d: 0.4, v: 0.2 })]),
  parou: () => frase(0.45, [feltro(293.66, { d: 0.22, v: 0.2 }), feltro(220, { t: 0.11, d: 0.32, v: 0.22 })])
};
const receita = (nome, f = cfg.familia) => (f === 'estudo' && ESTUDO[nome]) || INFANTIL[nome];
export const NOMES = Object.keys(INFANTIL);
export const amostra = (nome, familia) => receita(nome, familia)();

// ----- Tocador -----
let ctx = null,
  saida = null,
  falhou = false,
  vozes = 0,
  descanso = 0;
const prontos = new Map(),
  ultima = {};
function liga() {
  if (ctx || falhou) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    saida = ctx.createGain();
    saida.gain.value = cfg.vol;
    saida.connect(ctx.destination);
  } catch (e) {
    // Computador sem saída de som: o programa segue normal, só que mudo
    falhou = true;
    ctx = null;
  }
  return ctx;
}
const acorda = () => {
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  // Sem sons por um tempo, o áudio dorme para não gastar processador
  clearTimeout(descanso);
  descanso = setTimeout(() => ctx && !segurado && ctx.suspend().catch(() => {}), 20000);
};
// A música usa o mesmo tocador e não deixa o áudio dormir enquanto toca
let segurado = false;
export function mesa(segura) {
  segurado = segura;
  if (!segura || !cfg.som || !liga()) return null;
  acorda();
  return { ctx, saida };
}
export const TAXA_SOM = TAXA;
// tom: quantos semitons acima do original; vol: de 0 a 1; daqui: atraso em segundos
export function toca(nome, { tom = 0, vol = 1, daqui = 0 } = {}) {
  if (!cfg.som || !cfg.vol || (!cfg.teclas && DAS_TECLAS.has(nome)) || !INFANTIL[nome]) return;
  const t = performance.now();
  if (!daqui && t - (ultima[nome] || -99) < 24) return;
  ultima[nome] = t;
  if (!liga() || vozes > 11) return;
  try {
    acorda();
    const ch = cfg.familia + nome;
    let b = prontos.get(ch);
    if (!b) {
      const d = receita(nome)();
      b = ctx.createBuffer(1, d.length, TAXA);
      b.getChannelData(0).set(d);
      prontos.set(ch, b);
    }
    const f = ctx.createBufferSource(),
      g = ctx.createGain();
    f.buffer = b;
    f.playbackRate.value = 2 ** (tom / 12);
    g.gain.value = vol;
    f.connect(g);
    g.connect(saida);
    vozes++;
    f.onended = () => {
      vozes--;
      f.disconnect();
      g.disconnect();
    };
    f.start(daqui ? ctx.currentTime + daqui : 0);
  } catch (e) {
    /* sem som, sem problema */
  }
}
// A batida varia um pouco a cada tecla, para não cansar
export const tecla = c => toca(c === ' ' ? 'espaco' : 'tecla', { tom: (Math.random() - 0.5) * 2.4, vol: 0.75 + Math.random() * 0.25 });

export function ajusta(a, doce) {
  if (doce !== undefined) cfg.familia = doce ? 'infantil' : 'estudo';
  cfg.som = a.som !== false;
  cfg.teclas = a.somTeclas !== false;
  const v = ((a.volume ?? 60) / 100) ** 1.4;
  if (v !== cfg.vol) {
    cfg.vol = v;
    if (saida) saida.gain.value = v;
  }
  if (!cfg.som && ctx && ctx.state === 'running') ctx.suspend().catch(() => {});
}

// ----- Botões, links e campos de qualquer tela -----
export function escuta() {
  document.addEventListener(
    'click',
    e => {
      const b = e.target.closest && e.target.closest('button, a[href]');
      if (!b || b.disabled || b.classList.contains('som-b')) return;
      const r = b.getAttribute('aria-label') || b.textContent.trim();
      if (b.getAttribute('role') === 'switch') toca(b.getAttribute('aria-checked') === 'true' ? 'desliga' : 'liga');
      else if (/^(Voltar|Sair|Fechar|Cancelar|Encerrar)/.test(r)) toca('volta');
      else if (b.tagName === 'A' || b.classList.contains('forte')) toca('avanca');
      else toca('toque');
    },
    true
  );
  document.addEventListener(
    'input',
    e => {
      const c = e.target;
      if (c.tagName !== 'INPUT') return;
      if (c.type === 'range') toca('passo');
      else if (/^(text|password|)$/.test(c.type)) tecla(e.data);
    },
    true
  );
}
