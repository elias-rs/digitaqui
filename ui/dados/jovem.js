// Fase Jovem: 50 sessões com assuntos do Ensino Médio. Cada linha: foco, texto, meta de palavras por minuto, precisão mínima e tempo em segundos (0 = sem tempo)
export const UNIDADES_J = [
  ['Conversas', 'Mensagens com maiúscula, vírgula e acento'],
  ['Escola e Enem', 'Resumo, tese, argumento e conclusão'],
  ['Esporte e jogos', 'Placar, números e narração'],
  ['Música e cultura', 'Nomes, aspas e ritmo constante'],
  ['Tecnologia', 'Endereços, comandos e código']
];
export const JOVEM = [
  // Conversas
  ['Combinar a saída', 'Oi, Júlia! Você vai ao cinema no sábado? A sessão começa às quatro.', 18, 88, 0],
  ['Responder o grupo', 'Gente, eu levo o suco. Quem leva o pão e a fruta?', 19, 88, 0],
  ['Pedir ajuda', 'Professora, não entendi a questão três. A senhora pode explicar de novo?', 20, 88, 0],
  ['Recado sem abreviar', 'Você também recebeu a mensagem? Porque a minha não chegou.', 20, 89, 0],
  ['Pedir desculpa', 'Desculpe o atraso. O ônibus quebrou no caminho, mas já estou chegando.', 21, 89, 0],
  ['Convite de aniversário', 'Minha festa será no dia 14, às 18h, na casa da minha avó. Você vem?', 21, 89, 0],
  ['Vender a bicicleta', 'Vendo bicicleta aro 26, freio novo, pouco uso. Aceito proposta até sexta.', 22, 89, 0],
  ['E-mail para a escola', 'Bom dia. Solicito a segunda via do meu histórico escolar. Obrigado, Davi Rocha.', 22, 90, 0],
  ['Dizer não com educação', 'Agradeço o convite, mas neste fim de semana preciso estudar. Fica para a próxima!', 23, 90, 0],
  ['Desafio: conversa rápida', 'Cheguei! Estou perto da entrada, de camisa azul. Onde vocês estão? Já comprei os ingressos.', 24, 90, 60],
  // Escola e Enem
  ['Ideia principal', 'O texto defende que ler em voz alta ajuda a perceber erros que o olho deixa passar.', 23, 90, 0],
  ['Resumo de Biologia', 'A fotossíntese transforma luz, água e gás carbônico em açúcar e oxigênio.', 24, 90, 0],
  ['Resumo de História', 'A Revolta dos Malês aconteceu em Salvador, em 1835, e foi organizada por africanos muçulmanos.', 24, 90, 0],
  ['Resumo de Geografia', 'O semiárido brasileiro tem chuvas irregulares, e as cisternas guardam água para os meses secos.', 25, 90, 0],
  ['Escrever a tese', 'O desperdício de alimentos persiste por causa das perdas no transporte e da falta de informação.', 25, 91, 0],
  ['Usar conectivos', 'Além disso, a cidade cresceu sem planejamento. Portanto, o trânsito piorou, embora haja mais ônibus.', 26, 91, 0],
  ['Citar a fonte', 'Segundo a autora, aprender exige tempo e repetição (Souza, 2024, p. 15).', 26, 91, 0],
  ['Proposta de solução', 'O município deve criar oficinas nas escolas, por meio de parcerias, a fim de reduzir o desperdício.', 27, 91, 0],
  ['Conclusão do relatório', 'Os dados mostram que a massa aumentou 12% depois de três dias; a hipótese foi confirmada.', 27, 91, 0],
  ['Desafio: parágrafo completo', 'A leitura abre portas. Quem lê com frequência amplia o vocabulário, entende melhor o mundo e escreve com mais clareza. Por isso, a biblioteca precisa ficar aberta.', 28, 92, 90],
  // Esporte e jogos
  ['Escalação', 'Marta, Cristiane, Formiga e Debinha entram em campo.', 26, 90, 0],
  ['Placar e tempo', 'Aos 38 minutos, o jogo está 2 a 1. Faltam 7 para o intervalo.', 26, 90, 0],
  ['Lance rápido', 'Bola na área, cabeçada, trave e gol! A torcida inteira pulou.', 28, 90, 30],
  ['Vôlei na praia', 'Saque forte, recepção ruim, ponto direto: 21 a 19 e fim do primeiro set.', 28, 91, 0],
  ['Tabela do campeonato', 'Grupo B: 9 pontos, 3 vitórias, 0 empates, 7 gols marcados e 2 sofridos.', 27, 91, 0],
  ['Partida on-line', 'A equipe defendeu a base, guardou recursos e virou o jogo na rodada 24.', 29, 91, 0],
  ['Estratégia do time', 'Um jogador distrai pela esquerda; os outros dois avançam pelo meio, sem fazer barulho.', 29, 91, 0],
  ['Corrida de rua', 'Ela correu 5 km em 27min40s, quase um minuto abaixo do recorde pessoal.', 29, 91, 0],
  ['Entrevista no fim', '"A gente treinou muito", disse a goleira. "Hoje, tudo deu certo."', 29, 91, 0],
  ['Desafio: narração de um minuto', 'Ela domina no peito, gira, passa pela primeira, passa pela segunda e chuta de fora da área. A bola desvia, engana a goleira e entra no canto. É gol!', 31, 91, 60],
  // Música e cultura
  ['Ritmo constante', 'um dois três e já, um dois três e já, bate o pé, bate a mão e volta', 30, 91, 0],
  ['Instrumentos', 'pandeiro, cavaquinho, berimbau, sanfona, zabumba, triângulo e violão', 30, 91, 0],
  ['Lista de ensaio', 'Ensaio na terça, às 19h: afinar, passar duas músicas e gravar a terceira.', 30, 91, 0],
  ['Opinião sobre um filme', 'O começo é lento, mas o final surpreende e faz pensar. Dou nota 8.', 31, 92, 0],
  ['Cultura baiana', 'A capoeira nasceu da resistência e hoje é ensinada em escolas do mundo inteiro.', 31, 92, 0],
  ['Ficha do show', 'Abertura: 18h30. Entrada: R$ 20,00 (meia: R$ 10,00). Classificação: livre.', 30, 92, 0],
  ['Roteiro curto', 'CENA 1. Manhã, rua vazia. Nina corre com a mochila aberta e perde um caderno.', 31, 92, 0],
  ['Legenda de foto', 'Roda de samba na praça, no último domingo. Foto: Rafael Nunes.', 32, 92, 0],
  ['Quadrinhos', '- Você viu o mapa? - Vi. Está de cabeça para baixo. - Então é por isso!', 31, 92, 0],
  ['Desafio: resenha', 'O disco mistura rap e forró sem forçar. As letras falam de ônibus cheio, prova, amizade e saudade. A terceira faixa, mais calma, é a melhor: dá vontade de ouvir de novo.', 33, 92, 90],
  // Tecnologia
  ['Endereços', 'escola@exemplo.org e www.exemplo.org/biblioteca', 27, 91, 0],
  ['Nomes de arquivos', 'trabalho_geografia_v2.docx, foto-01.png e notas.xlsx', 27, 91, 0],
  ['Pastas e caminhos', '/home/lara/escola/2027/redacao.txt', 27, 91, 0],
  ['Senha forte', 'Uma frase longa vale mais: Cajueiro-Azul-7-Canoas!', 28, 91, 0],
  ['Busca na internet', '"feira de ciências" + água -venda', 28, 91, 0],
  ['Fórmula da planilha', '=SOMA(B3:B7) =MÉDIA(C2:C9) =SE(D4>=6;"Passou";"Revisar")', 27, 92, 0],
  ['Página da Web', '<h1>Minha turma</h1> <p>Nossa feira é dia 12.</p>', 27, 92, 0],
  ['Primeiro código', 'nome = input("Seu nome: ") print("Oi, " + nome)', 28, 92, 0],
  ['Repetir com for', 'for i in range(1, 11): print(i * 7)', 28, 92, 0],
  ['Desafio: tudo junto', 'Lara salvou o arquivo jogo_final.py às 23h59, enviou para turma@exemplo.org e escreveu: "Pronto! São 84 linhas, 3 fases e nenhum erro (eu acho)."', 30, 92, 90]
];
export const TOTAL_J = JOVEM.length;
const um = a => a[Math.floor(Math.random() * a.length)];
export const infoJovem = n => {
  const [foco, texto, meta, min, limite] = JOVEM[n - 1];
  return { n, nivel: 'Jovem', unidade: UNIDADES_J[Math.floor((n - 1) / 10)][0], foco, texto, meta, min, limite, novas: '' };
};
// Começa pelo texto da sessão e segue com outros do mesmo assunto, já vistos ou da própria unidade
export function textoJovem(n) {
  const s = infoJovem(n),
    ini = Math.floor((n - 1) / 10) * 10,
    tam = s.limite ? Math.round((s.meta * 1.9 * 5 * s.limite) / 60) + 60 : 170;
  const L = JOVEM.slice(ini, ini + 10)
    .map(x => x[1])
    .filter(x => x !== s.texto)
    .sort(() => Math.random() - 0.5);
  let t = s.texto;
  while (t.length < tam) t += ' ' + (L.shift() || um(JOVEM.slice(ini, ini + 10))[1]);
  return t;
}
