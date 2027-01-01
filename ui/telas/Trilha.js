import {
  loja,
  sessao,
  perfil,
  ate,
  resumo,
  ritmo,
  teclasFracas,
  resultado,
  fecha,
  ofensiva,
  abriuLivre,
  livre,
  insignias
} from '../nucleo/loja.js';
import { infoBasico, infoExpert } from '../nucleo/licoes.js';
import { MUNDOS } from '../dados/infantil.js';
import { JOVEM, UNIDADES_J, infoJovem } from '../dados/jovem.js';
import { JOGOS } from '../dados/jogos.js';
import { AV } from '../dados/aventuras.js';
import { INSIGNIAS } from '../dados/insignias.js';
import { pista, velocidade } from '../dados/semfreios.js';
import { raioDe } from '../nucleo/festa.js';
import { TOTAL, infoInfantil, telaInfantil, preparaInfantil, infantilPadrao } from '../nucleo/infantil.js';
import { toca } from '../nucleo/som.js';
import { vai } from '../nucleo/app.js';
import { Comum } from '../nucleo/comum.js';

const MODO = ['basico', 'expert', 'jovem'],
  TAM = [150, 150, JOVEM.length];
// Criança e jovem não veem a trilha um do outro
const ABAS = { infantil: ['infantil', 'basico'], jovem: ['jovem', 'basico', 'expert'] };
export default class Trilha extends Comum {
  constructor(p) {
    super(p);
    const pf = { nome: perfil.nome, modo: perfil.modo },
      ap = this.lerAp(p),
      // Quem trocou o padrão para Básico nas configurações começa por ele
      md = sessao.getItem('digitaqui-aba') || (infantilPadrao(ap) ? 'infantil' : pf.modo === 'infantil' ? 'basico' : pf.modo) || 'basico';
    this.state = Object.assign({ pf, inf: md === 'infantil', ap }, this.onde(Math.max(0, MODO.indexOf(md))));
  }
  onde(m) {
    const s = Math.min(TAM[m], ate(MODO[m]) + 1);
    return { m, s, n: Math.floor((s - 1) / 50) };
  }
  leva(o) {
    sessao.setItem('digitaqui-sessao', JSON.stringify(Object.assign({ modo: MODO[this.state.m], n: this.state.s }, o)));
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
    return this.state.inf ? 'n0' : this.state.m === 2 ? 'n2' : 'n' + Math.floor((this.state.s - 1) / 50);
  }
  doce() {
    return !!this.state.inf || (!this.state.m && super.doce());
  }
  aba(id) {
    try {
      sessao.setItem('digitaqui-aba', id);
    } catch (e) {}
    this.setState(Object.assign({ inf: id === 'infantil' }, this.onde(Math.max(0, MODO.indexOf(id)))));
  }
  // Sem freios: fica no alto depois de aberta; antes, no fim da trilha, mostrando quanto falta
  valsLivre(modo) {
    const aberta = abriuLivre(modo),
      L = livre(modo),
      n = L.ate + 1,
      tot = modo === 'infantil' ? TOTAL : TAM[MODO.indexOf(modo)],
      f = Math.min(tot, ate(modo)),
      ir = k => {
        sessao.setItem('digitaqui-livre', JSON.stringify({ modo, n: k }));
        vai('SemFreios');
      };
    return {
      livreA: aberta,
      livreF: !aberta,
      livreT: aberta ? 'Lição ' + n + ': ' + pista(n).nome : '',
      livreS: aberta
        ? pista(n).oq + '. Ritmo de ' + velocidade(modo, n) + ' palavras por minuto.'
        : 'Da lição 151 em diante, sem fim. Abre quando você terminar as ' + tot + ' lições deste modo.',
      livreQ: f + ' de ' + tot,
      livreW: Math.round((f / tot) * 100) + '%',
      livreIr: () => ir(n),
      livreV: Array.from({ length: Math.min(6, L.ate - 150) }, (_, i) => {
        const k = L.ate - i,
          r = L.r[k];
        return { t: k, r: 'Repetir a lição ' + k + (r ? ', melhor resultado ' + r.p + '%' : ''), p: r ? r.p + '%' : '', ir: () => ir(k) };
      }).reverse(),
      livreJa: L.ate > 150
    };
  }
  // A trilha das 50 lições
  valsInf() {
    const feitas = ate('infantil'),
      n = Math.min(TOTAL, feitas + 1),
      i = infoInfantil(n),
      R = this.state.inf ? k => resultado('infantil', k) : () => null,
      ir = k => vai(preparaInfantil(k));
    const I = insignias(),
      ganhas = INSIGNIAS.filter(x => I[x.id]).sort((a, b) => (I[a.id] < I[b.id] ? 1 : -1));
    return {
      insQ: ganhas.length
        ? ganhas.length + ' de ' + INSIGNIAS.length + ' na sua coleção'
        : 'Ganhe nas lições, nas aventuras e nos minigames',
      insU: ganhas
        .slice(0, 5)
        .concat(INSIGNIAS.filter(x => !I[x.id]).slice(0, Math.max(0, 5 - ganhas.length)))
        .map(x => ({ rar: x.rar, arte: x.arte, tem: !!I[x.id] })),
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
      ],
      [['Jovem', UNIDADES_J]]
    ][s.m];
    const modo = MODO[s.m],
      ateN = ate(modo),
      i0 = [infoBasico, infoExpert, infoJovem][s.m](s.s),
      R = resumo(),
      O = ofensiva(),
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
      arte: (s.m === 2
        ? [
            ['O', 'i', '!'],
            ['A', '+', '?'],
            ['2', 'x', '1'],
            ['♪', '♫', '♪'],
            ['<', '/', '>']
          ][un]
        : s.m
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
      corB: s.m === 2 ? 'var(--c3)' : 'var(--c' + (Math.floor(un / 5) + 1) + ')',
      ritmo: vel ? vel + ' de ' + i0.meta : 'Meta de ' + i0.meta,
      ritmoW: Math.min(100, Math.round((vel / i0.meta) * 100)) + '%',
      reforco: fr.length ? 'Você mais errou: ' + fr.join(', ') : 'Aparece depois das primeiras lições',
      dias: R.dias === 1 ? '1 dia' : R.dias + ' dias',
      raioC: 'ganho raio-chip' + (O.hoje ? '' : O.fria ? ' frio' : ' apagado'),
      raioT:
        (R.dias === 1 ? '1 dia seguido' : R.dias + ' dias seguidos') +
        (O.hoje ? '' : O.fria ? ', hoje está congelado' : ', treine hoje para continuar'),
      raioF: raioDe(R.dias).c[1],
      raioL: raioDe(R.dias).c[2],
      ...this.valsLivre(s.inf ? 'infantil' : modo),
      estr: R.estrelas === 1 ? '1 estrela' : R.estrelas + ' estrelas',
      sair: () => fecha(),
      feitas: ateN,
      modos: [
        ['infantil', 'Infantil'],
        ['jovem', 'Jovem'],
        ['basico', 'Básico'],
        ['expert', 'Expert']
      ]
        .filter(x => (ABAS[s.pf.modo] || [x[0]]).includes(x[0]))
        .map(x => ({ nome: x[1], on: x[0] === (s.inf ? 'infantil' : MODO[s.m]), pegar: () => this.aba(x[0]) })),
      ...(s.inf ? this.valsInf() : {}),
      infantil: s.inf,
      estudo: !s.inf,
      visita: s.inf && s.pf.modo !== 'infantil',
      titulo: s.inf ? (s.pf.modo === 'infantil' && s.pf.nome ? 'Oi, ' + s.pf.nome + '!' : 'Hora de brincar') : 'Sua trilha',
      subT: s.inf
        ? Math.min(TOTAL, ate('infantil')) + ' de ' + TOTAL + ' lições concluídas'
        : ateN + ' de ' + TAM[s.m] + ' sessões concluídas',
      figs: this.lista('digitaqui-figurinhas').length
        ? this.lista('digitaqui-figurinhas').length + ' de ' + AV.length + ' figurinhas.'
        : '',
      jogos: JOGOS.map((j, i) => ({
        c: 'aventura jogo' + (i ? '' : ' maior'),
        ir: '#' + j.tela,
        capa: 'capas/' + j.id + '.webp',
        nome: j.nome,
        txt: j.oq,
        d: Math.min(i, 6) * 60 + 'ms',
        feito: this.lista('digitaqui-jogos').includes(j.id)
      })),
      temNiveis: T.length > 1,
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
      ir: !livre ? '#Licao' : s.m === 1 ? '#Expert' : i0.novas ? '#TeclaNova' : '#Licao',
      comecar: () => this.leva(livre ? { tipo: 'licao' } : { tipo: 'teste' }),
      reforcar: () => this.leva({ tipo: 'reforco' }),
      testar: () => this.leva({ tipo: 'teste' })
    };
  }
}
