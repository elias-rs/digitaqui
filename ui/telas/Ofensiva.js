import { ofensiva, diaDe, daqui, dia, CUSTO, TETO, periodo, congela, congelados, descongela, perfil } from '../nucleo/loja.js';
import { raioDe, RAIOS } from '../nucleo/festa.js';
import { Comum } from '../nucleo/comum.js';
import { toca } from '../nucleo/som.js';

const MES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const curta = d => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0');
export default class Ofensiva extends Comum {
  constructor(p) {
    super(p);
    this.state = { ap: this.lerAp(p), mes: 0, de: 1, q: 2, erro: '', aviso: '' };
  }
  doce() {
    return perfil.modo === 'infantil' && super.doce();
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  cor() {
    return 'n1';
  }
  tenta(f) {
    try {
      const aviso = f();
      toca('sequencia');
      this.setState({ erro: '', aviso });
    } catch (e) {
      toca('erro');
      this.setState({ erro: e.message, aviso: '' });
    }
  }
  renderVals() {
    const s = this.state,
      O = ofensiva(),
      R = raioDe(Math.max(O.n, 1)),
      falta = 30 - (O.n % 30),
      prox = RAIOS[(Math.floor(O.n / 30) + 1) % RAIOS.length],
      L = periodo(s.de, s.q),
      custo = L.length * CUSTO,
      G = congelados(),
      h = daqui(),
      m0 = new Date(h.getFullYear(), h.getMonth() + s.mes, 1, 12),
      dias = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate(),
      hoje = dia(h),
      previa = new Set(L);
    return {
      ...this.valsAp(),
      raioS: '--r1: ' + R.c[0] + '; --r2: ' + R.c[1] + '; --r3: ' + R.c[2],
      raioC: 'of-raio' + (O.hoje ? '' : ' apagado'),
      n: O.n,
      nT: O.n === 1 ? 'dia seguido' : 'dias seguidos',
      estado: O.hoje
        ? 'O treino de hoje já conta.'
        : O.fria
          ? 'Hoje está congelado: a ofensiva fica guardada.'
          : O.n
            ? 'Treine hoje para não perder a ofensiva.'
            : 'Treine hoje para acender o raio.',
      nome: R.nome,
      proxT: 'Faltam ' + falta + (falta === 1 ? ' dia' : ' dias') + ' para o ' + prox.nome.toLowerCase(),
      proxW: Math.round(((O.n % 30) / 30) * 100) + '%',
      pontos: O.pontos,
      ganhos: 'Hoje: ' + O.ganhos + ' de ' + TETO,
      // Calendário
      mesT: MES[m0.getMonth()] + ' de ' + m0.getFullYear(),
      antes: () => this.setState({ mes: s.mes - 1 }),
      depois: () => this.setState({ mes: Math.min(3, s.mes + 1) }),
      semana: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => ({ x })),
      casas: Array.from({ length: m0.getDay() }, () => ({ t: '', c: 'dia-c vazio', r: '' })).concat(
        Array.from({ length: dias }, (_, i) => {
          const x = dia(new Date(m0.getFullYear(), m0.getMonth(), i + 1, 12)),
            e = diaDe(x);
          return {
            t: i + 1,
            c: 'dia-c' + (e ? ' ' + e : previa.has(x) ? ' previa' : '') + (x === hoje ? ' hoje' : ''),
            r:
              i +
              1 +
              (e === 'treino' ? ', treinou' : e === 'gelo' ? ', congelado' : previa.has(x) ? ', no período escolhido' : '') +
              (x === hoje ? ', hoje' : '')
          };
        })
      ),
      // Congelar
      deB: [
        [0, 'Hoje'],
        [1, 'Amanhã'],
        [(6 - h.getDay() + 7) % 7 || 7, 'Sábado']
      ].map(t => ({ nome: t[1], on: s.de === t[0], ir: () => this.setState({ de: t[0], erro: '', aviso: '' }) })),
      q: s.q,
      qT: s.q === 1 ? '1 dia' : s.q + ' dias',
      mudaQ: e => this.setState({ q: Number(e.target.value), erro: '', aviso: '' }),
      atalhos: [
        [2, 'Fim de semana'],
        [7, 'Uma semana'],
        [15, '15 dias'],
        [30, 'Férias, 30 dias']
      ].map(t => ({ nome: t[1], on: s.q === t[0], ir: () => this.setState({ q: t[0], erro: '', aviso: '' }) })),
      periodo: 'De ' + curta(daqui(s.de)) + ' a ' + curta(daqui(s.de + s.q - 1)),
      custo: L.length ? custo + ' pontos' : 'Já está guardado',
      semPontos: !O.pontos,
      falta: L.length > 0 && custo > O.pontos,
      faltaT:
        O.pontos < CUSTO
          ? 'Seus pontos acabaram. Treine para juntar mais: não dá para congelar sem eles.'
          : 'Faltam ' + (custo - O.pontos) + ' pontos. Escolha menos dias ou treine para juntar mais.',
      pode: L.length > 0 && custo <= O.pontos,
      naoPode: !(L.length > 0 && custo <= O.pontos),
      congelar: () =>
        this.tenta(() => {
          const k = congela(s.de, s.q);
          return k === 1 ? 'Pronto: 1 dia congelado.' : 'Pronto: ' + k + ' dias congelados.';
        }),
      temGelo: G.length > 0,
      geloT: G.length === 1 ? '1 dia congelado pela frente' : G.length + ' dias congelados pela frente',
      soltar: () => this.tenta(() => descongela() * CUSTO + ' pontos de volta.'),
      erro: s.erro,
      avisoG: s.aviso
    };
  }
}
