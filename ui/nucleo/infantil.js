import { MUNDOS, LICOES } from '../dados/infantil.js';
import { AV } from '../dados/aventuras.js';
import { PALAVRAS } from '../dados/palavras.js';
import { loja, sessao, perfil, ate } from './loja.js';

// ===== Trilha do Infantil: informações, textos sem repetição e nível dos minigames =====
export const TOTAL = LICOES.length;
export const infoInfantil = n => {
  const l = LICOES[n - 1],
    m = Math.floor((n - 1) / 10);
  return {
    n,
    foco: l.titulo,
    nivel: 'Mundo ' + (m + 1),
    unidade: MUNDOS[m].nome,
    mundo: m,
    sub: MUNDOS[m].nome,
    novas: l.novas || '',
    jogo: l.jogo || '',
    meta: l.meta || 5,
    min: l.min || 75
  };
};
// Letras que a criança já conhece ao chegar em uma lição (com as novas dela)
export const letrasInfantil = n =>
  LICOES.slice(0, n)
    .map(l => l.novas || '')
    .join('');

const embaralha = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const um = a => a[Math.floor(Math.random() * a.length)];

// Divide um texto comprido em etapas curtas: a criança vê uma de cada vez, e cada uma tem o seu cenário
export function etapas(t) {
  const sai = [];
  let a = '';
  for (const p of t.split(' ')) {
    if (a && (a.length + p.length + 1 > 36 || (a.length > 15 && /[.!?]$/.test(a)))) {
      sai.push(a);
      a = '';
    }
    a += (a ? ' ' : '') + p;
  }
  if (sai.length && a.length < 9 && sai[sai.length - 1].length < 34) sai[sai.length - 1] += ' ' + a;
  else sai.push(a);
  return sai;
}

// Lembra o que já apareceu: um texto só volta depois que todos os outros da lista passaram
function ineditos(chave, lista, quantos) {
  let V = {};
  try {
    V = JSON.parse(loja.getItem('digitaqui-lidas') || '{}');
  } catch (e) {}
  let vistos = (V[chave] || []).filter(i => i < lista.length);
  const sai = [];
  while (sai.length < Math.min(quantos, lista.length)) {
    let livres = lista.map((_, i) => i).filter(i => !vistos.includes(i) && !sai.includes(i));
    if (!livres.length) {
      vistos = [];
      livres = lista.map((_, i) => i).filter(i => !sai.includes(i));
    }
    const i = um(livres);
    sai.push(i);
    vistos.push(i);
  }
  V[chave] = vistos;
  loja.setItem('digitaqui-lidas', JSON.stringify(V));
  return sai.map(i => lista[i]);
}
const comLetras = (letras, foco) => {
  const L = new Set(letras),
    F = new Set(foco);
  return PALAVRAS.filter(p => p.length > 1 && [...p].every(c => L.has(c)) && (!foco || [...p].some(c => F.has(c))));
};
// Primeiras lições: grupinhos de letras, sempre em outra ordem
const grupinhos = (letras, foco, q) =>
  Array.from({ length: q }, () => {
    const a = um([...(foco || letras)]),
      b = um([...letras].filter(c => c !== a));
    return um([a + a + b, a + b + a, b + a, a + b, a + a, b + a + b]);
  });
const adapta = (t, layout) => (layout === 'us' || layout === 'usint' ? t.replace(/ç/g, ';') : t);

export function textoInfantil(n, { layout = 'abnt2' } = {}) {
  const l = LICOES[n - 1],
    letras = letrasInfantil(n);
  if (l.frases) {
    const so = !l.frases.some(f => f.includes(' ')),
      q = so ? (n < 11 ? 8 : 10) : n >= 49 ? 1 : n < 20 ? 3 : 4,
      T = ineditos('i' + n, l.frases, q);
    // Trava-línguas compridos já bastam em dupla
    const sai = [];
    let t = 0;
    for (const f of T)
      if (!t || t + f.length < (n < 20 ? 62 : 118)) {
        sai.push(f);
        t += f.length + 1;
      }
    return so ? etapas(adapta(sai.join(' '), layout)) : sai.flatMap(f => etapas(adapta(f, layout)));
  }
  const P = comLetras(letras, l.novas || '').filter(p => p.length < (n < 26 ? 8 : 11));
  if (n < 6 || P.length < 5) {
    // Ç fica fora dos grupinhos: a tecla muda de um teclado para outro
    const L = letras.replace('ç', ''),
      g = grupinhos(L, (l.novas || '').replace('ç', ''), 12);
    return etapas(
      adapta(
        g
          .concat(ineditos('i' + n, P, 3))
          .slice(0, n < 4 ? 12 : 14)
          .join(' '),
        layout
      )
    );
  }
  const g = l.novas ? grupinhos(letras.replace('ç', ''), l.novas.replace('ç', ''), 3) : [];
  return etapas(g.concat(ineditos('i' + n, P, n < 20 ? 8 : 10)).join(' '));
}

// Quanto uma sessão do Básico vale na trilha do Infantil
export const doBasico = b => (b <= 30 ? b : b < 50 ? 30 + Math.floor((b - 30) / 2) : Math.min(TOTAL, 40 + Math.floor((b - 50) / 5)));

// O nível da criança: a próxima lição da trilha dela, ou o equivalente no Básico, o que for maior
export function nivelInfantil() {
  return Math.max(1, Math.min(TOTAL, Math.max(ate('infantil') + 1, doBasico(ate('basico')))));
}
export function textoAventura(id, nivel = nivelInfantil()) {
  const F = (AV.find(a => a.id === id) || AV[0]).frases;
  if (nivel < 26) {
    // Ainda aprendendo as letras: a mesma aventura, só com palavras que ela já consegue escrever
    const L = letrasInfantil(nivel),
      P = comLetras(L.replace('ç', ''));
    return etapas((P.length < 8 ? grupinhos(L.replace('ç', ''), '', 9) : ineditos('p' + Math.floor(nivel / 3), P, 7)).join(' '));
  }
  const T = ineditos('a' + id, F, nivel < 34 ? 2 : 3);
  return nivel < 42 ? T : T.map(f => f[0].toUpperCase() + f.slice(1) + '.');
}

// Dificuldade dos minigames: as letras e as palavras que a criança já conhece
export function nivelDoJogo(licao) {
  const n = licao || nivelInfantil(),
    letras = letrasInfantil(n).replace('ç', ''),
    P = comLetras(letras).filter(p => p.length > 2);
  return { n, forca: (n - 1) / (TOTAL - 1), letras, palavras: P };
}

// ===== Modo padrão: em perfil infantil, tudo abre no Infantil até alguém trocar nas configurações =====
// (perfis de Básico e Expert nunca mudam de padrão: para eles, o Infantil é só uma visita)
export const infantilPadrao = ap => perfil.modo === 'infantil' && ((ap && ap.infantil) ?? true);

export const telaInfantil = n => LICOES[n - 1].jogo || (LICOES[n - 1].novas ? 'TeclaNova' : 'Licao');
// Prepara uma lição e devolve a tela onde ela acontece
export function preparaInfantil(n) {
  const i = infoInfantil(n);
  sessao.setItem('digitaqui-sessao', JSON.stringify({ modo: 'infantil', n, tipo: 'licao' }));
  sessao.setItem('digitaqui-jogo', i.jogo ? n : '');
  return telaInfantil(n);
}
