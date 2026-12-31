import { Peca } from '../nucleo/motor.js';
import { ajusta, toca } from '../nucleo/som.js';
import { ajustaMusica } from '../nucleo/musica.js';
import { infantilPadrao } from '../nucleo/infantil.js';
import { perfil } from '../nucleo/loja.js';

// Abre por cima da tela em uso, para nada do que estava em andamento se perder
export default class Configuracoes extends Peca {
  constructor(p) {
    super(p);
    this.state = { criando: false };
    this.raiz = el => {
      this.el = el;
    };
    this.focar = el => {
      if (el) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 60);
    };
  }
  renderVals() {
    const a = this.props.ap,
      m = this.props.mudar,
      dc = !!this.props.doce,
      h = a.h ?? (dc ? 305 : 238),
      sat = a.s ?? 1,
      cb = a.a ?? 143,
      poe = x => m(Object.assign({ h, s: sat, a: cb }, x)),
      // Som e música mudam na hora, junto com o dedo
      som = x => {
        const n = Object.assign({}, a, x);
        m(x);
        ajusta(n);
        ajustaMusica(n);
      },
      crianca = perfil.modo === 'infantil' || dc,
      secoes = [
        ['c-som', crianca ? 'Som e música' : 'Som'],
        ['c-visual', 'Visual'],
        ['c-cores', 'Cores'],
        ['c-teclado', 'Teclado e mãos']
      ];
    if (perfil.modo === 'infantil') secoes.push(['c-modo', 'Modo padrão']);
    return {
      corS: '--h: ' + h + '; --s: ' + sat + '; --a: ' + cb,
      cls: 'app config' + (dc ? ' doce' : '') + ' v-' + a.visual + ' t-' + a.tema + ' n1',
      raiz: this.raiz,
      focar: this.focar,
      fechar: this.props.fechar,
      sub: perfil.modo ? (perfil.nome ? 'Só para o perfil ' + perfil.nome : 'Só para esta visita') : 'Para a tela de entrada',
      secoes: secoes.map(s => ({
        nome: s[1],
        ir: () => {
          const e = this.el && this.el.querySelector('#' + s[0]);
          if (e) e.scrollIntoView({ behavior: a.visual === 'leve' ? 'auto' : 'smooth', block: 'start' });
        }
      })),
      // Som
      som: a.som !== false,
      trocarSom: () => {
        som({ som: a.som === false });
        toca('liga');
      },
      volume: a.volume ?? 60,
      mudaV: e => som({ volume: Number(e.target.value) }),
      somTeclas: a.somTeclas !== false,
      trocarTeclas: () => som({ somTeclas: a.somTeclas === false }),
      crianca,
      musica: a.musica !== false,
      trocarMusica: () => som({ musica: a.musica === false }),
      volMusica: a.volMusica ?? 50,
      mudaM: e => som({ volMusica: Number(e.target.value) }),
      temMusica: a.som !== false && crianca,
      musicaOn: a.som !== false && crianca && a.musica !== false,
      // Visual
      visuais: [
        ['vidro', 'Vidro', 'Suave e translúcido'],
        ['liquido', 'Líquido', 'Transparente, com luz'],
        ['expressivo', 'Expressivo', 'Cores e blocos fortes'],
        ['leve', 'Leve', 'Para computador antigo']
      ].map(v => ({ nome: v[1], txt: v[2], c: 'desenho a-' + v[0], on: a.visual === v[0], ir: () => m({ visual: v[0], auto: false }) })),
      auto: a.auto,
      trocarAuto: () => m(a.auto ? { auto: false } : { auto: true, visual: a.fraco ? 'leve' : 'vidro' }),
      autoTxt: a.fraco ? 'Este computador é simples: o Leve é o indicado.' : 'Este computador roda todos os visuais.',
      temas: [
        ['auto', 'Automático'],
        ['claro', 'Claro'],
        ['escuro', 'Escuro']
      ].map(t => ({ nome: t[1], on: a.tema === t[0], ir: () => m({ tema: t[0] }) })),
      // Cores
      h,
      s100: Math.round(sat * 100),
      criando: !!this.state.criando,
      criar: () => this.setState({ criando: !this.state.criando }),
      mudaH: e => poe({ h: Number(e.target.value) }),
      mudaS: e => poe({ s: Number(e.target.value) / 100 }),
      cores: [
        ['Céu', 238, 1],
        ['Petróleo', 205, 0.85],
        ['Menta', 165, 0.85],
        ['Oliva', 122, 0.8],
        ['Mel', 78, 0.95],
        ['Coral', 32, 1],
        ['Rosa', 358, 0.95],
        ['Ameixa', 305, 1],
        ['Grafite', 250, 0.12]
      ].map(c => ({ nome: c[0], h: c[1], s: c[2], on: h === c[1] && sat === c[2], ir: () => m({ h: c[1], s: c[2], a: cb }) })),
      combs: [
        ['Variadas', 143],
        ['Parecidas', 24],
        ['Uma só', 0]
      ].map(t => ({ nome: t[0], on: cb === t[1], ir: () => poe({ a: t[1] }) })),
      // Teclado e mãos
      tons: [
        ['neutra', 'Sem cor de pele', 'light-dark(#FFFFFF, #E4EDE7)'],
        ['claro', 'Pele clara', '#EBBC9F'],
        ['medio', 'Pele média', '#CF9670'],
        ['moreno', 'Pele morena', '#9C6543'],
        ['escuro', 'Pele escura', '#63402E']
      ].map(t => ({ nome: t[1], cor: t[2], on: a.tom === t[0], ir: () => m({ tom: t[0], maos: true }) })),
      maos: a.maos,
      trocarMaos: () => m({ maos: !a.maos }),
      teclado: { usint: 'EUA Internacional', us: 'EUA', pt: 'Português (Portugal)' }[a.layout] || 'ABNT2',
      // Só em perfil infantil
      temPadrao: perfil.modo === 'infantil',
      padroes: [
        [true, 'Infantil'],
        [false, 'Básico']
      ].map(t => ({ nome: t[1], on: infantilPadrao(a) === t[0], ir: () => m({ infantil: t[0] }) })),
      padraoTxt: infantilPadrao(a)
        ? 'Tudo abre com personagens, inclusive as 150 sessões do Básico.'
        : 'As sessões do Básico abrem no visual comum. O Infantil continua na sua aba.'
    };
  }
}
