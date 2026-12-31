// Insígnias do Infantil. Cada uma: id, nome, como se ganha, raridade, desenho e a condição.
// A condição recebe E (o que acabou de acontecer) e S (tudo o que a criança já fez).
import { MUNDOS } from './infantil.js';
import { AV } from './aventuras.js';
import { JOGOS } from './jogos.js';

export const RARIDADES = [
  { id: 'comum', nome: 'Comum', nomes: 'Comuns', pontos: 5 },
  { id: 'rara', nome: 'Rara', nomes: 'Raras', pontos: 10 },
  { id: 'epica', nome: 'Épica', nomes: 'Épicas', pontos: 20 },
  { id: 'lendaria', nome: 'Lendária', nomes: 'Lendárias', pontos: 40 },
  { id: 'mitica', nome: 'Mítica', nomes: 'Míticas', pontos: 80 }
];
const I = (id, nome, como, rar, arte, se) => ({ id, nome, como, rar, arte, se });
const maos = n => I('l' + n[0], n[1], n[2], n[3], n[4], (E, S) => S.licoes >= n[0]);

export const INSIGNIAS = [
  // Trilha
  maos([1, 'Primeiro passo', 'Termine a sua primeira lição', 'comum', 'pe']),
  maos([5, 'Mão na massa', 'Termine 5 lições', 'comum', 'mao']),
  ...MUNDOS.map((m, i) =>
    I(
      'm' + (i + 1),
      m.nome,
      'Termine todas as lições do mundo ' + (i + 1),
      ['comum', 'rara', 'rara', 'epica', 'epica'][i],
      ['casa', 'monte', 'concha', 'livro', 'cidade'][i],
      (E, S) => S.licoes >= (i + 1) * 10
    )
  ),
  I('trilha', 'Trilha completa', 'Termine as 50 lições', 'lendaria', 'bandeira', (E, S) => S.licoes >= 50),
  I('e1', 'Três estrelas', 'Ganhe 3 estrelas em uma lição', 'comum', 'estrela', (E, S) => S.cheias >= 1),
  I('e10', 'Constelação', 'Ganhe 3 estrelas em 10 lições', 'rara', 'estrelas', (E, S) => S.cheias >= 10),
  I('e25', 'Galáxia', 'Ganhe 3 estrelas em 25 lições', 'epica', 'planeta', (E, S) => S.cheias >= 25),
  I('e50', 'Céu completo', 'Ganhe 3 estrelas nas 50 lições', 'mitica', 'cometa', (E, S) => S.cheias >= 50),
  // Superar o desafio do programa
  I('denovo', 'Não desisto', 'Passe em uma lição que não tinha dado certo antes', 'comum', 'broto', E => E.virou),
  I('melhor', 'Melhor que ontem', 'Bata o seu próprio recorde', 'comum', 'seta', E => E.recorde),
  I('p100', 'Sem nenhum erro', 'Termine uma lição com 100% de precisão', 'rara', 'alvo', (E, S) => S.perfeitas >= 1),
  I('p10', 'Dedos de ouro', 'Termine 10 lições com 100% de precisão', 'epica', 'mao', (E, S) => S.perfeitas >= 10),
  I('p30', 'Precisão de relojoeiro', 'Termine 30 lições com 100% de precisão', 'lendaria', 'relogio', (E, S) => S.perfeitas >= 30),
  I('v2', 'Raio nos dedos', 'Digite no dobro da velocidade da meta', 'rara', 'raio', E => E.vezes >= 2),
  I('v3', 'Foguete', 'Digite no triplo da velocidade da meta', 'epica', 'foguete', E => E.vezes >= 3),
  I('v40', 'Mais rápido que o vento', 'Chegue a 40 palavras por minuto', 'lendaria', 'vento', E => E.ppm >= 40 && E.prec >= 90),
  I('s30', 'Embalo', 'Faça 30 acertos seguidos', 'comum', 'elos', E => E.seguidos >= 30),
  I('s80', 'Ninguém segura', 'Faça 80 acertos seguidos', 'rara', 'elos', E => E.seguidos >= 80),
  I('s150', 'Corrente de aço', 'Faça 150 acertos seguidos', 'epica', 'elos', E => E.seguidos >= 150),
  I('s300', 'Infinito', 'Faça 300 acertos seguidos', 'mitica', 'infinito', E => E.seguidos >= 300),
  // Minigames
  ...JOGOS.map(j => I('j-' + j.id, j.insignia, 'Chegue ao fim de ' + j.nome, 'comum', j.arte, (E, S) => S.jogos.includes(j.id))),
  ...JOGOS.map(j => I('g-' + j.id, j.mestre, 'Ganhe 5 estrelas em ' + j.nome, 'rara', j.arte, (E, S) => (S.estJogos[j.id] || 0) >= 5)),
  I('jtodos', 'Parque inteiro', 'Chegue ao fim de todos os minigames', 'epica', 'controle', (E, S) =>
    JOGOS.every(j => S.jogos.includes(j.id))
  ),
  I(
    'vida',
    'Coração inteiro',
    'Vença um minigame sem perder vida, do mundo 3 em diante',
    'epica',
    'coracao',
    E => E.inteira && E.nivel > 20
  ),
  I('jmestre', 'Rei do parque', 'Ganhe 5 estrelas em todos os minigames', 'lendaria', 'coroa', (E, S) =>
    JOGOS.every(j => (S.estJogos[j.id] || 0) >= 5)
  ),
  // Aventuras
  I('f1', 'Novo amigo', 'Termine uma aventura', 'comum', 'pata', (E, S) => S.figs >= 1),
  I('f5', 'Turma boa', 'Junte 5 figurinhas', 'rara', 'pata', (E, S) => S.figs >= 5),
  I('ftodas', 'Álbum completo', 'Junte as ' + AV.length + ' figurinhas', 'epica', 'album', (E, S) => S.figs >= AV.length),
  // Ofensiva
  I('o3', 'Três dias acesos', 'Treine 3 dias seguidos', 'comum', 'fogo', (E, S) => S.dias >= 3),
  I('o7', 'Semana inteira', 'Treine 7 dias seguidos', 'rara', 'fogo', (E, S) => S.dias >= 7),
  I('o30', 'Mês de raio', 'Treine 30 dias seguidos', 'epica', 'raio', (E, S) => S.dias >= 30),
  I('o100', 'Cem dias', 'Treine 100 dias seguidos', 'lendaria', 'sol', (E, S) => S.dias >= 100),
  I('o200', 'Ano letivo', 'Treine 200 dias seguidos', 'mitica', 'sol', (E, S) => S.dias >= 200),
  // Sem freios
  I('x151', 'Sem freios', 'Vença a lição 151', 'epica', 'velocimetro', (E, S) => S.livre >= 151),
  I('x90', 'Nada escapa', 'Acerte 90% em uma lição Sem freios', 'lendaria', 'ima', E => E.livre && E.pct >= 90),
  I('x175', 'Asas nos pés', 'Vença a lição 175', 'lendaria', 'asa', (E, S) => S.livre >= 175),
  I('x200', 'Lenda do teclado', 'Vença a lição 200', 'mitica', 'dragao', (E, S) => S.livre >= 200)
];
export const deRaridade = id => RARIDADES.find(r => r.id === id);
