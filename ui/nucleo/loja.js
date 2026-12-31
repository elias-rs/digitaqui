import { api } from './ponte.js';
import { BASICO, EXPERT } from '../dados/sessoes.js';
import { LICOES } from '../dados/infantil.js';

// ===== Dados do perfil aberto. Só saem da memória cifrados, pelo núcleo em Rust. O visitante não grava nada =====
const novo = () => ({
  kv: {},
  prog: { basico: {}, expert: {}, infantil: {} },
  base: { basico: 0, expert: 0, infantil: 0 },
  teclas: {},
  dias: [],
  pratica: 0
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
const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const TOTAL = { basico: BASICO.length, expert: EXPERT.length, infantil: LICOES.length };
const minimo = (modo, n) => (modo === 'infantil' ? LICOES[n - 1].min || 0 : (modo === 'expert' ? EXPERT : BASICO)[n - 1][5]);
export const feita = (modo, n) => n <= D.base[modo] || !!(D.prog[modo][n] && D.prog[modo][n].ok);
export const ate = modo => {
  let n = 0;
  while (n < TOTAL[modo] && feita(modo, n + 1)) n++;
  return n;
};
export const resultado = (modo, n) => D.prog[modo][n];
export function treinou() {
  const h = hoje();
  if (D.dias[D.dias.length - 1] !== h) {
    D.dias.push(h);
    D.dias = D.dias.slice(-400);
  }
  D.pratica++;
  grava();
}
export function conclui(modo, n, { ppm, prec, est, inteiro }) {
  treinou();
  const v = D.prog[modo][n] || {},
    ok = !!inteiro && prec >= minimo(modo, n),
    bate = v.p > 0 && ppm > v.p;
  D.prog[modo][n] = { ok: v.ok || ok, e: Math.max(v.e || 0, est), p: Math.max(v.p || 0, ppm), q: Math.max(v.q || 0, prec), u: ppm };
  grava();
  return { ok, bate };
}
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
  for (const m of ['basico', 'expert', 'infantil']) for (const n in D.prog[m]) e += D.prog[m][n].e || 0;
  try {
    for (const v of Object.values(JSON.parse(D.kv['digitaqui-estrelas'] || '{}'))) e += v;
  } catch (x) {
    /* sem jogos ainda */
  }
  let q = 0;
  const d = new Date(),
    S = new Set(D.dias);
  if (!S.has(hoje(d))) d.setDate(d.getDate() - 1);
  while (S.has(hoje(d))) {
    q++;
    d.setDate(d.getDate() - 1);
  }
  return { estrelas: e, dias: q };
}
