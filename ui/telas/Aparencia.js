import { Peca } from '../nucleo/motor.js';
import { ajusta, toca } from '../nucleo/som.js';
import { infantilPadrao } from '../nucleo/infantil.js';
import { perfil } from '../nucleo/loja.js';

export default class Aparencia extends Peca {
  constructor(p) {
    super(p);
    this.state = { ap: { visual: 'vidro', tema: 'auto', tom: 'neutra', maos: true, auto: true, fraco: false } };
  }
  renderVals() {
    const a = this.props.ap || this.state.ap,
      m = this.props.mudar || (x => this.setState({ ap: Object.assign({}, this.state.ap, x) }));
    const dc = !!this.props.doce,
      h = a.h ?? (dc ? 305 : 238),
      sat = a.s ?? 1,
      cb = a.a ?? 143,
      poe = x => m(Object.assign({ h, s: sat, a: cb }, x));
    return {
      corS: '--h: ' + h + '; --s: ' + sat + '; --a: ' + cb,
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
      cls: 'app' + (dc ? ' doce' : '') + ' v-' + a.visual + ' t-' + a.tema,
      fechar: this.props.fechar || (() => {}),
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
      tons: [
        ['neutra', 'Sem cor de pele', 'light-dark(#FFFFFF, #E4EDE7)'],
        ['claro', 'Pele clara', '#EBBC9F'],
        ['medio', 'Pele média', '#CF9670'],
        ['moreno', 'Pele morena', '#9C6543'],
        ['escuro', 'Pele escura', '#63402E']
      ].map(t => ({ nome: t[1], cor: t[2], on: a.tom === t[0], ir: () => m({ tom: t[0], maos: true }) })),
      // Só aparece com um perfil aberto. No Expert não faz sentido
      temPadrao: !!perfil.modo && perfil.modo !== 'expert',
      padroes: [
        [true, 'Infantil'],
        [false, 'Básico']
      ].map(t => ({ nome: t[1], on: infantilPadrao(a) === t[0], ir: () => m({ infantil: t[0] }) })),
      padraoTxt: infantilPadrao(a)
        ? 'Tudo abre com personagens, inclusive as 150 sessões do Básico.'
        : 'As sessões abrem no visual comum. O Infantil continua na sua aba.',
      som: a.som !== false,
      volume: a.volume ?? 60,
      somTeclas: a.somTeclas !== false,
      trocarSom: () => {
        const som = a.som === false;
        m({ som });
        ajusta(Object.assign({}, a, { som }));
        toca('liga');
      },
      mudaV: e => {
        const volume = Number(e.target.value);
        m({ volume });
        ajusta(Object.assign({}, a, { volume }));
      },
      trocarTeclas: () => m({ somTeclas: a.somTeclas === false }),
      guarda: () => {},
      teclado: { usint: 'EUA Internacional', us: 'EUA', pt: 'Português (Portugal)' }[a.layout] || 'ABNT2',
      maos: a.maos,
      trocarMaos: () => m({ maos: !a.maos })
    };
  }
}
