import { api } from './ponte.js';
import { BASICO, EXPERT } from '../dados/sessoes.js';
import { LICOES } from '../dados/infantil.js';
import { JOVEM } from '../dados/jovem.js';

// ===== Dados do perfil aberto. Só saem da memória cifrados, pelo núcleo em Rust. O visitante não grava nada =====
const novo = () => ({
  kv: {},
  prog: { basico: {}, expert: {}, infantil: {}, jovem: {} },
  base: { basico: 0, expert: 0, infantil: 0, jovem: 0 },
  teclas: {},
  dias: [],
  pratica: 0,
  // Ofensiva: dias congelados, pontos para congelar e o que já foi mostrado
  gelo: [],
  pontos: 40,
  ganho: { d: '', q: 0 },
  raio: 0,
  insignias: {},
  // Sem freios: a última lição vencida (150 = nenhuma) e o melhor resultado de cada uma
  livre: { basico: { ate: 150, r: {} }, expert: { ate: 150, r: {} }, infantil: { ate: 150, r: {} }, jovem: { ate: 150, r: {} } }
});
export const maquina = { fraco: false, layout: 'abnt2', versao: '', aparencia: null, perfis: [] };
export let perfil = { id: '', nome: '', modo: '', visitante: true };
let D = novo(),
  espera = 0;
const grava = () => {
  if (!perfil.id) return;
  clearTimeout(espera);
  espera = setTimeout(despeja, 500);
};
export const despeja = () => {
  clearTimeout(espera);
  return perfil.id ? api('salvar', { dados: D }).catch(e => console.error(e)) : Promise.resolve();
};
export function abre(p, dados) {
  perfil = { id: p.id || '', nome: p.apelido || '', modo: p.modo || 'basico', visitante: !p.id };
  D = Object.assign(novo(), dados || {});
  // Perfis criados antes da trilha do Infantil
  D.prog.infantil ||= {};
  D.base.infantil ||= 0;
  // Perfis criados antes da fase Jovem
  D.prog.jovem ||= {};
  D.base.jovem ||= 0;
  D.livre.jovem ||= { ate: 150, r: {} };
  memoria.clear();
  if (!D.kv['digitaqui-aparencia'] && maquina.aparencia) D.kv['digitaqui-aparencia'] = JSON.stringify(maquina.aparencia);
}
export async function fecha() {
  clearTimeout(espera);
  const id = perfil.id,
    dados = D;
  perfil = { id: '', nome: '', modo: '', visitante: true };
  D = novo();
  memoria.clear();
  if (id) await api('salvar', { dados }).catch(e => console.error(e));
  await api('sair');
}

// Mesma forma do localStorage, para as telas lerem e gravarem sem saber onde fica
export const loja = {
  getItem: k => D.kv[k] ?? (k === 'digitaqui-aparencia' && !perfil.modo && maquina.aparencia ? JSON.stringify(maquina.aparencia) : null),
  setItem(k, v) {
    D.kv[k] = String(v);
    if (k === 'digitaqui-aparencia' && !perfil.modo) {
      try {
        maquina.aparencia = JSON.parse(v);
      } catch (e) {
        return;
      }
      clearTimeout(this.t);
      this.t = setTimeout(() => api('aparencia', { aparencia: maquina.aparencia }).catch(() => {}), 500);
    }
    grava();
  },
  removeItem(k) {
    delete D.kv[k];
    grava();
  }
};
const memoria = new Map();
export const sessao = {
  getItem: k => memoria.get(k) ?? null,
  setItem: (k, v) => memoria.set(k, String(v)),
  removeItem: k => memoria.delete(k)
};

// ===== Progresso =====
const doisD = x => String(x).padStart(2, '0');
export const dia = d => `${d.getFullYear()}-${doisD(d.getMonth() + 1)}-${doisD(d.getDate())}`;
// Meio-dia: somar e tirar dias não tropeça no horário de verão
export const daqui = (n = 0) => {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
};
const hoje = () => dia(daqui());
const TOTAL = { basico: BASICO.length, expert: EXPERT.length, infantil: LICOES.length, jovem: JOVEM.length };
const minimo = (modo, n) =>
  modo === 'infantil' ? LICOES[n - 1].min || 0 : modo === 'jovem' ? JOVEM[n - 1][3] : (modo === 'expert' ? EXPERT : BASICO)[n - 1][5];
export const feita = (modo, n) => n <= D.base[modo] || !!(D.prog[modo][n] && D.prog[modo][n].ok);
export const ate = modo => {
  let n = 0;
  while (n < TOTAL[modo] && feita(modo, n + 1)) n++;
  return n;
};
export const resultado = (modo, n) => D.prog[modo][n];
// Pontos vêm do treino, com um teto por dia, e servem para congelar a ofensiva
export const CUSTO = 20,
  TETO = 100;
export function pontua(q, livre) {
  const h = hoje();
  if (D.ganho.d !== h) D.ganho = { d: h, q: 0 };
  if (!livre) {
    q = Math.max(0, Math.min(q, TETO - D.ganho.q));
    D.ganho.q += q;
  }
  D.pontos += q;
  grava();
  return q;
}
export function treinou(q = 3) {
  const h = hoje();
  if (D.dias[D.dias.length - 1] !== h) {
    D.dias.push(h);
    D.dias = D.dias.slice(-3000);
    // Treinou em um dia congelado: ele conta como treino e os pontos voltam
    if (D.gelo.includes(h)) {
      D.gelo = D.gelo.filter(x => x !== h);
      D.pontos += CUSTO;
    }
    D.raio = ofensiva().n;
    pontua(10);
  }
  D.pratica++;
  pontua(q);
  grava();
}
export function conclui(modo, n, { ppm, prec, est, inteiro }) {
  const v = D.prog[modo][n] || {},
    ok = !!inteiro && prec >= minimo(modo, n),
    bate = v.p > 0 && ppm > v.p;
  treinou(!ok ? 2 : (v.ok ? 4 : 12) + (est > 2 ? 4 : 0));
  D.prog[modo][n] = { ok: v.ok || ok, e: Math.max(v.e || 0, est), p: Math.max(v.p || 0, ppm), q: Math.max(v.q || 0, prec), u: ppm };
  grava();
  return { ok, bate, antes: v };
}

// ===== Ofensiva: dias seguidos de treino. Dia congelado não soma, mas também não quebra =====
export function ofensiva() {
  const S = new Set(D.dias),
    G = new Set(D.gelo),
    h = hoje();
  let n = 0,
    k = S.has(h) ? 0 : -1;
  for (; ; k--) {
    const x = dia(daqui(k));
    if (S.has(x)) n++;
    else if (!G.has(x)) break;
  }
  return { n, hoje: S.has(h), fria: G.has(h), pontos: D.pontos, ganhos: D.ganho.d === h ? D.ganho.q : 0 };
}
export const diaDe = x => (D.dias.includes(x) ? 'treino' : D.gelo.includes(x) ? 'gelo' : '');
// Dias que ainda vão ser congelados em um período: os já treinados e os já congelados não custam nada
export const periodo = (de, quantos) =>
  Array.from({ length: quantos }, (_, i) => dia(daqui(de + i))).filter(x => !D.dias.includes(x) && !D.gelo.includes(x));
export function congela(de, quantos) {
  const L = periodo(de, quantos),
    c = L.length * CUSTO;
  if (!L.length) throw new Error('Esses dias já estão guardados.');
  if (c > D.pontos) throw new Error('Faltam ' + (c - D.pontos) + ' pontos para esse período.');
  D.pontos -= c;
  D.gelo = D.gelo.concat(L).sort().slice(-1500);
  grava();
  return L.length;
}
export const congelados = () => D.gelo.filter(x => x >= hoje());
export function descongela() {
  const L = congelados();
  D.gelo = D.gelo.filter(x => !L.includes(x));
  D.pontos += L.length * CUSTO;
  grava();
  return L.length;
}
// O aumento de hoje, para a animação aparecer uma vez só
export function raioNovo(gasta) {
  const n = D.raio;
  if (gasta && n) {
    D.raio = 0;
    grava();
  }
  return n;
}

// ===== Sem freios: abre quando a trilha do modo termina =====
export const abriuLivre = modo => ate(modo) >= TOTAL[modo];
export const livre = modo => D.livre[modo];
export function concluiLivre(modo, n, { pct, pontos, palavras }) {
  const L = D.livre[modo],
    v = L.r[n] || {},
    ok = pct >= 70,
    bate = v.t > 0 && pontos > v.t;
  treinou(ok ? 14 : 5);
  L.r[n] = { p: Math.max(v.p || 0, pct), t: Math.max(v.t || 0, pontos), w: Math.max(v.w || 0, palavras) };
  // Guarda os últimos 300 resultados, para o perfil não crescer sem fim
  const k = Object.keys(L.r);
  if (k.length > 300) delete L.r[k[0]];
  if (ok && n === L.ate + 1) L.ate = n;
  grava();
  return { ok, bate };
}

// ===== Insígnias =====
export const insignias = () => D.insignias;
export function guardaInsignia(id, pontos) {
  D.insignias[id] = hoje();
  pontua(pontos, true);
}
export const progresso = modo => D.prog[modo];
export function nivela(modo, n) {
  D.base[modo] = Math.max(D.base[modo], n);
  grava();
}
export function contaTecla(c, ok) {
  const t = (D.teclas[c] ||= [0, 0]);
  t[ok ? 0 : 1]++;
  if (t[0] + t[1] > 400) {
    t[0] = Math.round(t[0] / 2);
    t[1] = Math.round(t[1] / 2);
  }
  grava();
}
export const teclasFracas = (q = 5) =>
  Object.entries(D.teclas)
    .filter(([c, t]) => c.trim() && t[1] >= 2)
    .sort((a, b) => b[1][1] / (b[1][0] + b[1][1]) - a[1][1] / (a[1][0] + a[1][1]))
    .slice(0, q)
    .map(x => x[0]);
export const piorSessao = modo => {
  const L = Object.entries(D.prog[modo])
    .filter(x => x[1].q)
    .sort((a, b) => a[1].q - b[1].q);
  return L.length ? Number(L[0][0]) : 0;
};
export const ritmo = modo => {
  const L = Object.entries(D.prog[modo])
    .map(x => [Number(x[0]), x[1].u])
    .filter(x => x[1])
    .sort((a, b) => a[0] - b[0])
    .slice(-5);
  return L.length ? Math.round(L.reduce((a, x) => a + x[1], 0) / L.length) : 0;
};
export function resumo() {
  let e = 0;
  for (const m of ['basico', 'expert', 'infantil', 'jovem']) for (const n in D.prog[m]) e += D.prog[m][n].e || 0;
  try {
    for (const v of Object.values(JSON.parse(D.kv['digitaqui-estrelas'] || '{}'))) e += v;
  } catch (x) {
    /* sem jogos ainda */
  }
  return { estrelas: e, dias: ofensiva().n };
}
