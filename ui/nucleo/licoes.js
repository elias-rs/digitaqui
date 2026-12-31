import { BASICO, EXPERT } from '../dados/sessoes.js';
import { PALAVRAS } from '../dados/palavras.js';

// ===== Básico =====
// Teclas que cada sessão apresenta. Os textos até a sessão 26 só usam letras já ensinadas.
export const TECLAS = {
  1: 'fj',
  2: 'dk',
  4: 'sl',
  5: 'aç',
  7: 'g',
  8: 'h',
  11: 'ei',
  12: 'ru',
  14: 'ty',
  15: 'wo',
  16: 'qp',
  21: 'vm',
  22: 'bn',
  24: 'c,',
  25: 'x.',
  26: 'z'
};
const FRASES = {
  simples: [
    'o gato pula o muro da casa',
    'a menina toca viola na praia',
    'o barco leva peixe para a vila',
    'a chuva molha a terra seca',
    'o trem apita e passa na ponte',
    'meu amigo joga bola na rua',
    'a lua brilha no lago calmo',
    'o vento leva a folha seca',
    'a fruta madura cai no quintal',
    'o menino planta milho e batata',
    'a avenida fica cheia de gente',
    'o livro novo mora na estante',
    'a gata dorme perto da janela',
    'o sapo pula e cai no rio'
  ],
  maiuscula: [
    'Ana foi ao mercado. Comprou uva e queijo.',
    'Onde mora o Pedro? Ele mora em Recife.',
    'O jogo acabou. Que gol bonito!',
    'Bia, Caio e Duda foram ao parque.',
    'Leve agora: caderno, caneta e borracha.',
    'Hoje faz sol em Natal. Vamos ao mar?',
    'O trem para em Olinda, Paulista e Igarassu.',
    'Rita gosta de manga; Hugo prefere caju.'
  ],
  acento: [
    'O irmão de João traz maçã e limão.',
    'A lição de história já começou.',
    'O avião só sairá amanhã de manhã.',
    'Atenção: a estação fechará às três.',
    'Minha avó pôs açúcar no pão.',
    'O balão subiu até o céu de São João.',
    'A criança dançou na praça até tarde.',
    'O violão está no chão do salão.',
    'Você já viu o céu de verão no sertão?',
    'O coração do sabiá é rápido e forte.',
    'A canção falava de paixão e saudade.',
    'O feijão está na mesa, então almoço já.',
    'O ônibus passa às oito e às nove.',
    'Três crianças acharam um pássaro azul.'
  ],
  numero: [
    'O ônibus 214 passa às 7h45.',
    'Faltam 3 dias e 12 horas.',
    'A sala 8 tem 26 cadeiras.',
    'Pedi 2 pães, 6 ovos e 1 litro de leite.',
    'Em 2025, a escola fez 40 anos.',
    'O prédio tem 15 andares e 60 janelas.',
    'Corri 5 km em 31 minutos.',
    'O telefone toca 4 vezes às 9h.'
  ],
  sinal: [
    'O preço caiu 20% (só hoje).',
    '"Bom dia!", disse a vizinha.',
    'Escreva para turma-a@exemplo.org.',
    'A conta deu R$ 27,80.',
    '3 + 4 = 7 e 8 - 5 = 3',
    'Leia o item #6 [página 12].',
    'Salve em aulas/lista_3.txt.',
    'Silva & Souza abriram a loja.'
  ],
  texto: [
    'A feira começa antes do sol. Quem chega cedo escolhe as melhores frutas e ainda conversa com quem plantou.',
    'O barco saiu às cinco. No caminho, o vento mudou. À noite, todos estavam em casa.',
    'A biblioteca reabriu ontem, com livros novos e uma sala só para as crianças.',
    'Ler antes de dormir ajuda, porque a tela cansa os olhos e apressa a cabeça.',
    'A casa tinha janelas verdes, um banco de madeira e um pé de caju no quintal.',
    'O tatu-bola se fecha para se proteger. Por isso, parece uma pequena esfera no chão.',
    'A Lua reflete a luz do Sol e muda de aspecto ao longo do mês.',
    'O pandeiro marca o tempo, o cavaquinho responde e a roda canta junto.',
    'Uma senha longa, feita com várias palavras, é mais fácil de lembrar.',
    'O rio São Francisco nasce em Minas Gerais e deságua no Oceano Atlântico.',
    'Quando a chuva parou, as crianças correram para ver o arco-íris sobre o morro.',
    'Minha avó guarda receitas em um caderno azul. Cada página tem uma mancha e uma história.',
    'O carteiro conhece todos os cães da rua, e cada um tem um jeito de dizer bom dia.',
    'Na oficina, o rádio toca baixo enquanto a bicicleta velha ganha rodas novas.'
  ]
};
const COMUNS =
  'de que não para com uma por mais como mas foi ao ele das tem seu sua ou ser quando muito nos já está também só pelo pela até isso ela entre depois sem mesmo aos seus quem nas me esse eles você essa num nem suas meu minha numa pelos havia seja qual nós lhe deles essas esses pelas este dele tu te vocês vos lhes meus minhas teu tua'.split(
    ' '
  );
const embaralha = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const um = a => a[Math.floor(Math.random() * a.length)];
const enche = (lista, letras) => {
  let t = '';
  while (t.length < letras)
    for (const x of embaralha(lista)) {
      if (t.length >= letras) break;
      t += (t ? ' ' : '') + x;
    }
  return t;
};
export const letrasAte = n => {
  let s = '';
  for (let i = 1; i <= Math.min(n, 26); i++) s += TECLAS[i] || '';
  return s;
};
// Ç só existe nos teclados ABNT2 e de Portugal; nos outros, o mínimo treina a tecla ;
const adapta = (t, layout) => (layout === 'us' || layout === 'usint' ? t.replace(/ç/g, ';') : t);
const comLetras = (letras, foco) => {
  const L = new Set(letras),
    F = new Set(foco);
  return PALAVRAS.filter(p => [...p].every(c => L.has(c)) && (!foco || [...p].some(c => F.has(c))));
};
const treino = (letras, foco) => {
  const o = [],
    F = foco || letras;
  for (let i = 0; i < 24; i++) {
    const a = um([...F]),
      b = um([...letras]);
    o.push(um([a + a + b, a + b + a, b + a + a, a + b, a + a + a]));
  }
  return o;
};

// Tempo fechado, teclas travadas e textos especiais do plano
const ESPECIAL = {
  96: { limite: 60 },
  97: { limite: 120 },
  117: { trava: true },
  118: { fracas: true },
  119: { semApagar: true },
  124: { limite: 15 },
  125: { limite: 30 },
  127: { limite: 30 },
  129: { limite: 60, comuns: true },
  130: { limite: 180, comuns: true },
  144: { limite: 180 },
  145: { limite: 300 },
  146: { semTeclado: true },
  147: { ditado: true },
  148: { pior: true },
  149: { limite: 180 },
  150: { limite: 300 }
};
const SO_TAREFA = new Set([110, 118, 120, 127, 129, 130, 140, 144, 145, 146, 147, 148, 149, 150]);
export const infoBasico = n => {
  const [nivel, unidade, foco, texto, meta, min] = BASICO[n - 1];
  return { n, nivel, unidade, foco, texto, meta, min, novas: TECLAS[n] || '', ...ESPECIAL[n] };
};

export function textoBasico(n, { layout = 'abnt2', fracas = '' } = {}) {
  const s = infoBasico(n),
    ex = s.texto.replace(/\(Enter\) /g, ''),
    velho = n <= 50;
  const tam = s.limite
    ? Math.round((s.meta * 1.9 * 5 * s.limite) / 60) + 60
    : n <= 10
      ? 62
      : n <= 20
        ? 74
        : n <= 50
          ? 90
          : n <= 100
            ? 120
            : n % 10 === 0
              ? 420
              : 210;
  if (n <= 26) {
    const L = letrasAte(n).replace(/[,.ç]/g, ''),
      foco = (s.novas || L.slice(-2)).replace(/[,.ç]/g, ''),
      P = comLetras(L, foco || L),
      base = ex.replace(/[.,] ?$/, '');
    const resto = tam - base.length - 1;
    if (resto < 6) return adapta(base, layout);
    return adapta(base + ' ' + (P.length > 5 ? enche(P, resto) : enche(treino(L, foco).concat(P), resto)), layout);
  }
  if (s.fracas && fracas) return textoFracas(fracas, tam);
  if (s.comuns) return enche(COMUNS.concat(PALAVRAS.filter(p => p.length < 7)), tam);
  let F;
  if (n === 29 || s.unidade === 'Linha de baixo') F = PALAVRAS;
  else if (velho) F = s.unidade === 'Maiúsculas' ? FRASES.maiuscula : FRASES.simples;
  else
    F =
      {
        Números: FRASES.numero,
        Sinais: FRASES.sinal,
        'Acentos e cedilha': FRASES.acento,
        'Frases do dia a dia': FRASES.acento,
        Ritmo: FRASES.acento
      }[s.unidade] || (s.unidade === 'Velocidade' ? COMUNS : FRASES.texto);
  // Aproveita também os textos vizinhos da mesma unidade
  const vizinhos = BASICO.map((x, i) => ({ x, i: i + 1 }))
    .filter(
      v =>
        v.x[1] === s.unidade &&
        v.i !== n &&
        v.i <= Math.max(n, 27) &&
        !SO_TAREFA.has(v.i) &&
        n > 60 &&
        s.unidade !== 'Velocidade' &&
        s.unidade !== 'Ritmo'
    )
    .map(v => v.x[3].replace(/\(Enter\) /g, ''));
  const comeco = SO_TAREFA.has(n) ? '' : ex;
  let t = comeco;
  for (const f of embaralha(F.concat(vizinhos))) {
    if (t.length >= tam) break;
    if (!t.includes(f)) t += (t ? ' ' : '') + f;
  }
  while (t.length < tam) t += ' ' + um(F);
  return t;
}
export function textoFracas(teclas, tam = 110) {
  const F = [...new Set([...teclas])].filter(c => c.trim()),
    nus = F.map(c => c.toLowerCase().normalize('NFD')[0]);
  const frases = [...FRASES.acento, ...FRASES.numero, ...FRASES.sinal, ...FRASES.maiuscula]
    .flatMap(f => f.split(' '))
    .filter(w => F.some(c => w.includes(c)));
  const pal = PALAVRAS.filter(p => nus.some(c => /[a-z]/.test(c) && p.includes(c)));
  const L = [...new Set(frases)].concat(embaralha(pal).slice(0, 40));
  return enche(L.length ? L : PALAVRAS, tam);
}
export const textoTeste = modo =>
  embaralha(
    modo === 'expert'
      ? FRASES.texto
      : [
          ...FRASES.simples.slice(0, 5),
          ...FRASES.maiuscula.slice(0, 4),
          ...FRASES.acento.slice(0, 6),
          ...FRASES.numero.slice(0, 3),
          ...FRASES.texto.slice(0, 6)
        ]
  ).join(' ') +
  ' ' +
  embaralha(FRASES.texto).join(' ');
export const nivelDoTeste = (modo, ppm, prec) =>
  modo === 'expert'
    ? prec < 94
      ? 0
      : ppm >= 65
        ? 100
        : ppm >= 50
          ? 50
          : ppm >= 42
            ? 20
            : 0
    : prec < 85
      ? 0
      : ppm >= 42
        ? 120
        : ppm >= 32
          ? 100
          : ppm >= 24
            ? 75
            : ppm >= 18
              ? 50
              : ppm >= 12
                ? 26
                : 0;
export const sorteiaFrase = () => um(FRASES.acento) + ' ' + um(FRASES.acento);

// ===== Expert: cada sessão vira um documento para copiar =====
const P = (a, ...s) => ({ k: 'p', a, s }),
  H = (a, t) => ({ k: 'h', a, s: [[t, 1]] }),
  I = (...s) => ({ k: 'li', a: 'left', s });
const CORPO = {
  geral: [
    'A nova rotina reduz etapas repetidas e deixa claro quem responde por cada tarefa.',
    'O setor recebeu a solicitação e dará retorno até quinta-feira.',
    'Embora o prazo seja curto, a equipe aceitou a tarefa porque já conhecia o sistema.',
    'Os documentos ficam disponíveis na recepção, das 8h às 17h.',
    'Antes de enviar, confira o nome, a data e o número do pedido.',
    'A reunião terminou com três decisões e um responsável para cada uma.',
    'Além disso, o relatório mostra quais atividades podem ser simplificadas.',
    'Quem precisar de ajuda pode procurar a coordenação durante o expediente.',
    'O treinamento foi dividido em duas turmas para não parar o atendimento.',
    'Cada equipe registra o que fez, o que falta e o que depende de outra pessoa.',
    'Um bom arquivo tem nome curto, data e versão; assim, todos encontram o que procuram.',
    'O espaço passou por uma revisão elétrica e recebeu cadeiras novas.',
    'As inscrições continuam abertas enquanto houver vagas.',
    'Para evitar atrasos, os pedidos devem chegar com cinco dias de antecedência.',
    'O projeto começou pequeno, com quatro voluntários, e hoje atende a cidade inteira.'
  ],
  numero: [
    'O lote 7A19 tem 48 unidades, e cada uma custa R$ 12,75.',
    'A conta fechou em R$ 1.386,40, com desconto de 5%.',
    'O pedido PED-2048-B saiu às 14h20 do dia 05/05/2026.',
    'Foram 86 visitas, 12% a mais do que em fevereiro.',
    'O estoque caiu de 320 para 274 peças em 15 dias.',
    'A nota 003517 soma 9 itens e R$ 748,30.'
  ],
  email: [
    'Você pode enviar a planilha até as 16h de quarta?',
    'Recebi, obrigado. Confiro e retorno ainda hoje.',
    'Confirmo nossa reunião na terça, às 10h, na sala 2.',
    'Fico à disposição para tirar dúvidas.',
    'Seguem os itens pendentes: contrato, foto e assinatura.'
  ],
  tecnico: [
    'O balancete apresenta ativo, passivo e patrimônio líquido.',
    'O recorrente interpôs apelação dentro do prazo legal.',
    'O servidor exige autenticação em duas etapas e guarda as cópias com criptografia.',
    'O plano prevê avaliação diagnóstica e recuperação paralela.',
    'A cláusula segunda trata do prazo; a terceira, das responsabilidades.',
    'Prazo de 30 (trinta) dias corridos, contados da assinatura.'
  ]
};
const TAREFA =
  /^(Texto|Pés|Exercício|Corrija só|Dois blocos|O teclado|Novo texto|O modelo|Lista de 20|Compare|Título centralizado, data|Comunicado de|Responder|Encontre|Coloque|Edição|Número, data|Ofício e ata|Vinte|Código, descrição|Trinta|Transforme|Seis mens|Conferir título|Relatório de duas|O segundo|Artigo|O gráfico|Os termos|Relato com|Quatro|Quinze|Cada (frase|erro)|Resuma|Digite|Entrevista|Três minutos|Documento de|Ofício, tabela|Cadastro, chat|Planilha|Declaração, ata|Chamado|O programa|Prova|A mensagem aparece|Responda à|Problema, causa|Ctrl|Home|Shift|Alt)/;
export const infoExpert = n => {
  const [nivel, unidade, foco, texto, meta, min] = EXPERT[n - 1],
    u = Math.floor((n - 1) / 10);
  const minutos = { 10: { 1: 5, 2: 7, 3: 10, 4: 10, 5: 10, 6: 10, 7: 12, 8: 12, 9: 15, 10: 15 } }[u] || {},
    d = ((n - 1) % 10) + 1;
  return {
    n,
    nivel,
    unidade,
    foco,
    texto,
    meta,
    min,
    limite: minutos[d] || (n === 1 || n === 10 ? 5 : n === 131 ? 3 : n === 143 ? 10 : 0),
    longo: u === 10 || u === 14,
    edita: u === 5,
    linhas: n === 19 || n === 121 || n === 122,
    cursiva: n === 126,
    semApagar: n === 131,
    custa: n === 139,
    semTeclado: n === 9
  };
};
const gerador = r => {
  const g = a => a[Math.floor(r() * a.length)],
    n = (a, b) => a + Math.floor(r() * (b - a + 1)),
    cid = g(['Salvador', 'Feira de Santana', 'Ilhéus', 'Vitória da Conquista']),
    dia = n(12, 28),
    mes = g(['março', 'abril', 'agosto', 'outubro']);
  const pes = g(['Helena Prado', 'Marcos Tavares', 'Júlia Antunes', 'Renato Lacerda']),
    loc = g(['auditório', 'laboratório', 'salão principal', 'pátio coberto']),
    eve = g(['a oficina de informática', 'a reunião de planejamento', 'a mostra de projetos', 'a palestra de segurança']),
    h = n(9, 16) + 'h' + g(['30', '15', '45']);
  return [
    () => [
      H('center', 'OFÍCIO Nº ' + n(48, 97) + '/2026'),
      P('right', [cid + ', ' + dia + ' de ' + mes + ' de 2026']),
      P('left', [/^(Marcos|Renato)/.test(pes) ? 'Prezado senhor ' : 'Prezada senhora '], [pes, 1], [',']),
      P('left', ['Solicitamos a reserva do ' + loc + ' para ' + eve + ', às '], [h, 1], ['. Precisaremos de:']),
      I([n(20, 45) + ' cadeiras']),
      I(['projetor e caixa de som']),
      P('left', ['Agradecemos a atenção e aguardamos a confirmação.']),
      P('center', ['Coordenação de Projetos', 1])
    ],
    () => [
      P('left', ['Assunto: ', 1], ['confirmação de horário']),
      P('left', ['Bom dia, ' + pes.split(' ')[0] + '.']),
      P('left', ['Confirmo ' + eve + ' no dia '], [dia + ' de ' + mes, 1], [', às ' + h + ', no ' + loc + '.']),
      P('left', ['Leve, por favor:']),
      I(['documento com foto']),
      I(['lista de participantes']),
      P('left', ['Se algo mudar, responda a este e-mail até a véspera.']),
      P('left', ['Atenciosamente,']),
      P('left', ['Equipe de Atendimento', 1])
    ],
    () => [
      H('center', 'ATA DE REUNIÃO'),
      P('left', ['Aos ' + dia + ' dias do mês de ' + mes + ', às ' + h + ', reuniu-se a equipe no ' + loc + '.']),
      P('left', ['Pauta: ', 1], ['organizar ' + eve + '.']),
      P('left', ['Decisões:', 1]),
      I(['definir o responsável pela lista de presença']),
      I(['separar os materiais com ' + n(3, 9) + ' dias de antecedência']),
      P('left', ['Nada mais havendo a tratar, a reunião foi encerrada por '], [pes, 0, 1], ['.'])
    ],
    () => [
      H('left', 'Relatório de atividades'),
      P('left', ['Período: ', 1], [mes + ' de 2026']),
      P('left', ['No mês, o ' + loc + ' recebeu '], [n(112, 480) + ' visitas', 1], [' e ' + n(4, 19) + ' eventos.']),
      P('left', ['Pontos de atenção:', 1]),
      I(['troca de ' + n(2, 9) + ' cabos de rede']),
      I(['revisão da iluminação']),
      P('left', ['Conclusão: ', 1], ['o espaço está pronto para ' + eve + '.'])
    ]
  ];
};
export const modeloLivre = tipo => gerador(Math.random)[tipo]();
export function documento(n) {
  const s = infoExpert(n),
    u = Math.floor((n - 1) / 10),
    d = (n - 1) % 10,
    T = gerador(Math.random),
    tarefa = TAREFA.test(s.texto),
    fonte = [
      CORPO.geral,
      CORPO.geral,
      CORPO.numero,
      CORPO.geral,
      CORPO.email,
      CORPO.geral,
      CORPO.geral,
      CORPO.numero,
      CORPO.email,
      CORPO.geral,
      CORPO.geral,
      CORPO.tecnico,
      CORPO.geral,
      CORPO.tecnico,
      CORPO.geral
    ][u];
  // Desafios e unidades de documentos usam modelos completos
  if (d === 9 && !s.longo && u !== 5) return T[[3, 1, 3, 0, 1, 0, 0, 3, 1, 3, 0, 3, 2, 0, 0][u]]();
  if (tarefa && [3, 4, 6, 9].includes(u)) return T[{ 3: 0, 4: 1, 6: d % 2 ? 2 : 0, 9: 3 }[u]]();
  const D = [],
    formata = u >= 3 && u !== 10,
    frases = embaralha(fonte.concat(u === 10 || u === 14 ? CORPO.numero.concat(CORPO.tecnico, CORPO.email) : []));
  if (formata) D.push(H('center', s.foco.replace(/(:|, (conforme|se houver|texto|sem|usado)).*$/, '')));
  if (!tarefa) s.texto.split(/ \(Enter\) /).forEach(t => D.push(P('left', [t.replace(/ \[Tab\] /g, ' | ')])));
  if (n === 31) {
    D.length = 1;
    D.push(P('left', ['O prazo final é '], ['sexta-feira', 1], ['.']));
  }
  if (n === 32) {
    D.length = 1;
    D.push(P('left', ['A palavra '], ['software', 0, 1], [' aparece em itálico.']));
  }
  if (n === 33) {
    D.length = 1;
    D.push(P('left', ['Leia a '], ['cláusula indicada', 0, 0, 1], [' antes de assinar.']));
  }
  if (n === 35) {
    D.length = 1;
    D.push(P('right', [s.texto]));
  }
  if (n === 38) {
    D.length = 1;
    s.texto.split(/ (?=\d\. )/).forEach(x => D.push(P('left', [x])));
  }
  if (n === 37) {
    D.length = 1;
    s.texto
      .split(/\s*\/\s*/)
      .filter(Boolean)
      .forEach(x => D.push(I([x])));
  }
  const alvo = s.longo ? Math.max(700, (s.limite || 6) * s.meta * 5 * 1.15) : u < 3 ? 330 : 260,
    larg = () => D.reduce((a, m) => a + m.s.reduce((x, y) => x + y[0].length, 0), 0);
  let i = 0;
  while (larg() < alvo) {
    const par = [];
    for (let k = 0; k < (s.longo ? 3 : 2); k++) par.push(frases[i++ % frases.length]);
    D.push(formata && i % 4 === 0 ? P('left', ['Observação: ', 1], [par.join(' ')]) : P('left', [par.join(' ')]));
  }
  if (formata && d % 3 === 1) {
    D.push(P('left', ['Pendências:', 1]));
    D.push(I(['conferir os nomes']));
    D.push(I(['revisar as datas']));
  }
  return D;
}
// Sessões de edição começam com o texto pronto, fora de ordem ou com erros
export function comErros(D, d) {
  const c = D.map(m => ({ ...m, s: m.s.map(x => x.slice()) }));
  if (d === 0 || d === 6) {
    const h = c.slice(0, 1),
      r = c.slice(1);
    return h.concat(r.reverse());
  }
  let q = d === 8 ? 12 : 5;
  for (let t = 0; t < 200 && q > 0; t++) {
    const m = um(c),
      x = um(m.s),
      i = 1 + Math.floor(Math.random() * (x[0].length - 2));
    if (/[a-zà-ú]/.test(x[0][i]) && /[a-zà-ú]/.test(x[0][i + 1] || '') && x[0][i] !== x[0][i + 1]) {
      x[0] = x[0].slice(0, i) + x[0][i + 1] + x[0][i] + x[0].slice(i + 2);
      q--;
    }
  }
  return c;
}
