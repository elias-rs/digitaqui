import { loja, sessao, perfil, ate, resumo, ritmo, teclasFracas, resultado, fecha } from '../nucleo/loja.js';
import { infoBasico, infoExpert } from '../nucleo/licoes.js';
import { MUNDOS } from '../dados/infantil.js';
import { TOTAL, infoInfantil, telaInfantil, preparaInfantil, infantilPadrao } from '../nucleo/infantil.js';
import { toca } from '../nucleo/som.js';
import { vai } from '../nucleo/app.js';
import { Comum } from '../nucleo/comum.js';

export default class Trilha extends Comum {
  constructor(p) {
    super(p);
    const pf = { nome: perfil.nome, modo: perfil.modo },
      ap = this.lerAp(p),
      // Quem trocou o padrão para Básico nas configurações começa por ele
      md = sessao.getItem('digitaqui-aba') || (infantilPadrao(ap) ? 'infantil' : pf.modo === 'infantil' ? 'basico' : pf.modo) || 'basico';
    this.state = Object.assign({ pf, inf: md === 'infantil', ap }, this.onde(md === 'expert' ? 1 : 0));
  }
  onde(m) {
    const s = Math.min(150, ate(m ? 'expert' : 'basico') + 1);
    return { m, s, n: Math.floor((s - 1) / 50) };
  }
  leva(o) {
    sessao.setItem('digitaqui-sessao', JSON.stringify(Object.assign({ modo: this.state.m ? 'expert' : 'basico', n: this.state.s }, o)));
  }
  lista(k) {
    try {
      return JSON.parse(loja.getItem(k) || '[]');
    } catch (e) {
      return [];
    }
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  cor() {
    return this.state.inf ? 'n0' : 'n' + Math.floor((this.state.s - 1) / 50);
  }
  doce() {
    return !!this.state.inf || (!this.state.m && super.doce());
  }
  aba(id) {
    try {
      sessao.setItem('digitaqui-aba', id);
    } catch (e) {}
    this.setState(Object.assign({ inf: id === 'infantil' }, this.onde(id === 'expert' ? 1 : 0)));
  }
  // A trilha das 50 lições
  valsInf() {
    const feitas = ate('infantil'),
      n = Math.min(TOTAL, feitas + 1),
      i = infoInfantil(n),
      R = this.state.inf ? k => resultado('infantil', k) : () => null,
      ir = k => vai(preparaInfantil(k));
    return {
      infN: n,
      infRot:
        feitas >= TOTAL
          ? 'Você terminou a trilha! Quer brincar de novo?'
          : feitas
            ? 'Continue de onde parou, lição ' + n
            : 'Sua primeira lição',
      infNome: i.foco,
      infSub: 'Mundo ' + (i.mundo + 1) + ': ' + i.unidade,
      infBot: i.jogo ? 'Jogar' : 'Começar',
      infArte: (i.novas
        ? [...i.novas.toUpperCase()]
        : i.jogo
          ? ['★']
          : [
              ['F', 'J'],
              ['A', 'E'],
              ['L', 'H'],
              ['!', '?'],
              ['Ã', '7']
            ][i.mundo]
      ).map(x => ({ x })),
      infIr: () => ir(n),
      infComeco: !feitas,
      infTeste: () => sessao.setItem('digitaqui-sessao', JSON.stringify({ modo: 'infantil', tipo: 'teste' })),
      soltaJogo: () => sessao.setItem('digitaqui-jogo', ''),
      infAviso: this.state.avisoInf || '',
      mundos: MUNDOS.map((m, j) => {
        const q = Math.max(0, Math.min(10, feitas - j * 10));
        return {
          nome: j + 1 + '. ' + m.nome,
          oq: m.oq,
          w: q * 10 + '%',
          q: q + ' de 10',
          nos: Array.from({ length: 10 }, (_, a) => {
            const k = j * 10 + a + 1,
              l = infoInfantil(k),
              r = R(k),
              ok = k <= feitas,
              at = k === feitas + 1,
              est = r ? r.e || 0 : 0;
            return {
              txt: k,
              jogo: !!l.jogo,
              num: !l.jogo,
              tem: ok,
              es: ok ? [1, 2, 3].map(e => ({ c: e <= Math.max(1, est) ? 'sim' : '' })) : [],
              dica: l.foco,
              rot: 'Lição ' + k + ', ' + l.foco + (l.jogo ? ', minigame' : '') + (ok ? ', concluída' : at ? ', próxima' : ', fechada'),
              d: j * 45 + a * 18 + 'ms',
              c: 'sessao no e0 ' + ['f5', 'f4', 'f3', 'f2e', 'f2d'][j] + (ok ? '' : at ? ' vez' : ' presa'),
              pegar: () => {
                if (ok || at) ir(k);
                else {
                  toca('erro');
                  this.setState({ avisoInf: 'A lição ' + k + ' abre depois da ' + (k - 1) + '. Agora é a vez da ' + n + '.' });
                }
              }
            };
          })
        };
      })
    };
  }
  renderVals() {
    const s = this.state;
    const T = [
      [
        [
          'Fácil',
          [
            ['Posição inicial', 'A S D F e J K L Ç'],
            ['Linha de cima', 'De Q até P'],
            ['Linha de baixo', 'De Z até a vírgula e o ponto'],
            ['Primeiras palavras', 'Palavras curtas com todas as letras'],
            ['Maiúsculas', 'Shift, ponto e vírgula']
          ]
        ],
        [
          'Intermediário',
          [
            ['Acentos e cedilha', 'Til, agudo, circunflexo e crase'],
            ['Frases do dia a dia', 'Frases curtas, sem olhar as mãos'],
            ['Números', 'A fileira de cima, de 1 a 0'],
            ['Sinais', 'Aspas, parênteses, arroba e outros'],
            ['Ritmo', 'Velocidade constante']
          ]
        ],
        [
          'Avançado',
          [
            ['Textos curtos', 'Parágrafos completos'],
            ['Precisão', 'Meta de 97% ou mais'],
            ['Velocidade', 'Palavras frequentes e arrancadas'],
            ['Textos do mundo', 'Ciência, história e cultura'],
            ['Grande desafio', 'Tudo o que você aprendeu']
          ]
        ]
      ],
      [
        [
          'Fundamentos',
          [
            ['Diagnóstico e postura', 'Medir, ajustar e corrigir vícios'],
            ['Texto corrido', 'Parágrafos profissionais'],
            ['Números e valores', 'Datas, moeda e códigos'],
            ['Formatação essencial', 'Negrito, itálico e alinhamento'],
            ['E-mails', 'Mensagens claras e completas']
          ]
        ],
        [
          'Produtividade',
          [
            ['Atalhos de edição', 'Selecionar, copiar e navegar sem mouse'],
            ['Documentos oficiais', 'Ofício, ata e declaração'],
            ['Listas e tabelas', 'Dados organizados e tabulação'],
            ['Atendimento', 'Registro e resposta rápidos'],
            ['Relatórios', 'Títulos, seções e conclusão']
          ]
        ],
        [
          'Alta performance',
          [
            ['Resistência', 'De 5 a 15 minutos seguidos'],
            ['Vocabulário técnico', 'Jurídico, saúde e tecnologia'],
            ['Transcrição', 'Ler adiante enquanto digita'],
            ['Precisão máxima', 'Meta de 98% ou mais'],
            ['Simulados', 'Provas completas com tempo']
          ]
        ]
      ]
    ][s.m];
    const modo = s.m ? 'expert' : 'basico',
      ateN = ate(modo),
      i0 = s.m ? infoExpert(s.s) : infoBasico(s.s),
      R = resumo(),
      vel = ritmo(modo),
      fr = teclasFracas(3),
      G = resultado(modo, s.s);
    const un = Math.floor((s.s - 1) / 10),
      u = T[Math.floor(un / 5)][1][un % 5],
      livre = s.s <= ateN + 1,
      des = s.s % 10 === 0;
    const na = s.s === ateN + 1;
    return {
      ...this.valsAp(),
      iniciante: !s.m && s.n === 0,
      rotulo: na ? 'Continue de onde parou' : livre ? 'Sessão concluída' : 'Ainda bloqueada',
      numero: s.s,
      nomeSessao: i0.foco,
      melhor:
        G && G.p
          ? 'Seu melhor: ' + G.p + ' palavras por minuto e ' + G.q + '% de precisão'
          : 'Meta: ' + i0.meta + ' palavras por minuto e ' + i0.min + '% de precisão',
      arte: (s.m
        ? ['N', '¶', 'Aa']
        : /^\S{2,3}$/.test(i0.novas || '')
          ? [...i0.novas.toUpperCase()]
          : [
              ['F', 'J', 'D'],
              ['Q', 'P', 'E'],
              ['V', 'M', 'Z'],
              ['LH', 'QU', 'RR'],
              ['A', '.', '?'],
              ['~', '´', 'Ç'],
              ['A', 'É', 'O'],
              ['1', '5', '9'],
              ['@', '%', '&'],
              ['F', 'J', 'F']
            ][Math.min(un, 9)]
      ).map(x => ({ x })),
      corB: 'var(--c' + (Math.floor(un / 5) + 1) + ')',
      ritmo: vel ? vel + ' de ' + i0.meta : 'Meta de ' + i0.meta,
      ritmoW: Math.min(100, Math.round((vel / i0.meta) * 100)) + '%',
      reforco: fr.length ? 'Você mais errou: ' + fr.join(', ') : 'Aparece depois das primeiras lições',
      dias: R.dias === 1 ? '1 dia seguido' : R.dias + ' dias seguidos',
      estr: R.estrelas === 1 ? '1 estrela' : R.estrelas + ' estrelas',
      sair: () => fecha(),
      feitas: ateN,
      modos: [
        ['infantil', 'Infantil'],
        ['basico', 'Básico'],
        ['expert', 'Expert']
      ]
        .slice(0, s.pf.modo === 'infantil' ? 2 : 3)
        .map(x => ({ nome: x[1], on: x[0] === (s.inf ? 'infantil' : s.m ? 'expert' : 'basico'), pegar: () => this.aba(x[0]) })),
      ...(s.inf ? this.valsInf() : {}),
      infantil: s.inf,
      estudo: !s.inf,
      visita: s.inf && s.pf.modo !== 'infantil',
      titulo: s.inf ? (s.pf.modo === 'infantil' && s.pf.nome ? 'Oi, ' + s.pf.nome + '!' : 'Hora de brincar') : 'Sua trilha',
      subT: s.inf ? Math.min(TOTAL, ate('infantil')) + ' de ' + TOTAL + ' lições concluídas' : ateN + ' de 150 sessões concluídas',
      figs: this.lista('digitaqui-figurinhas').length ? this.lista('digitaqui-figurinhas').length + ' de 6 figurinhas.' : '',
      jogos: [
        ['pedras', '#JogoPedras', 'Pedras do rio', 'Escreva palavras para pular as pedras'],
        ['baloes', '#JogoBaloes', 'Festa dos balões', 'Ache a letra antes que o balão suba'],
        ['vitaminas', '#JogoVitaminas', 'Vitaminas da Cacau', 'Escreva as frutas do pedido, sem pressa'],
        ['vagalumes', '#JogoVagalumes', 'Noite dos vaga-lumes', 'Decore a ordem das luzes e repita']
      ].map((j, i) => ({
        c: 'aventura jogo' + (i ? '' : ' maior'),
        ir: j[1],
        capa: 'capas/' + j[0] + '.webp',
        nome: j[2],
        txt: j[3],
        d: i * 70 + 'ms',
        feito: this.lista('digitaqui-jogos').includes(j[0])
      })),
      niveis: T.map((n, i) => ({
        nome: n[0],
        faixa: i * 50 + 1 + ' a ' + (i * 50 + 50),
        on: s.n === i,
        b: 'var(--c' + (i + 1) + ')',
        pegar: () => this.setState({ n: i })
      })),
      unidades: T[s.n][1].map((x, i) => ({
        nome: x[0],
        desc: x[1],
        w: Math.max(0, Math.min(10, ateN - s.n * 50 - i * 10)) * 10 + '%',
        q: Math.max(0, Math.min(10, ateN - s.n * 50 - i * 10)) + ' de 10',
        teclas: Array.from({ length: 10 }, (_, j) => {
          const k = s.n * 50 + i * 10 + j + 1,
            ok = k <= ateN,
            at = k === ateN + 1,
            d = j === 9;
          return {
            txt: d ? 'Desafio ' + k : String(k),
            rot: 'Sessão ' + k + (ok ? ', concluída' : at ? ', próxima' : ', bloqueada'),
            sel: k === s.s,
            d: i * 45 + j * 18 + 'ms',
            larg: d ? '2 1 124px' : '1 1 50px',
            c:
              'sessao e' + s.n + ' ' + ['f5', 'f4', 'f3', 'f2e', 'f2d'][i] + (ok ? '' : at ? ' vez' : ' presa') + (k === s.s ? ' sel' : ''),
            pegar: () => this.setState({ s: k })
          };
        })
      })),
      escolha: 'Sessão ' + s.s + ': ' + (des ? 'desafio de ' : '') + (des ? u[0].toLowerCase() : u[0]),
      escolhaSub: livre ? u[1] : 'Conclua as sessões anteriores ou faça o teste de nível para liberar.',
      acao: livre ? (s.s <= ateN ? 'Praticar de novo' : 'Começar') : 'Fazer teste de nível',
      ir: !livre ? '#Licao' : s.m ? '#Expert' : i0.novas ? '#TeclaNova' : '#Licao',
      comecar: () => this.leva(livre ? { tipo: 'licao' } : { tipo: 'teste' }),
      reforcar: () => this.leva({ tipo: 'reforco' }),
      testar: () => this.leva({ tipo: 'teste' })
    };
  }
}
