import { INSIGNIAS, deRaridade } from '../dados/insignias.js';
import { loja, insignias, guardaInsignia, progresso, ate, ofensiva, livre } from './loja.js';

const lista = (k, v) => {
  try {
    return JSON.parse(loja.getItem(k) || v);
  } catch (e) {
    return JSON.parse(v);
  }
};
// O que a criança já fez, para conferir as condições das insígnias
export function feitos() {
  const P = Object.values(progresso('infantil'));
  return {
    licoes: ate('infantil'),
    cheias: P.filter(x => x.ok && x.e >= 3).length,
    perfeitas: P.filter(x => x.ok && x.q >= 100).length,
    jogos: lista('digitaqui-jogos', '[]'),
    estJogos: lista('digitaqui-estrelas', '{}'),
    figs: lista('digitaqui-figurinhas', '[]').length,
    dias: ofensiva().n,
    livre: livre('infantil').ate
  };
}
// Confere tudo depois de cada atividade do Infantil. As novas esperam na fila até a tela poder mostrar
export const fila = [];
export function premia(E = {}) {
  const T = insignias(),
    S = feitos(),
    novas = INSIGNIAS.filter(i => !T[i.id] && i.se(E, S));
  novas.forEach(i => guardaInsignia(i.id, deRaridade(i.rar).pontos));
  fila.push(...novas);
  return novas;
}
