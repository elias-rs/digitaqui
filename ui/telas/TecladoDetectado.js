import { loja } from '../nucleo/loja.js';
import { Comum } from '../nucleo/comum.js';
import { toca } from '../nucleo/som.js';

const NOMES = [
  ['abnt2', 'Português (Brasil, ABNT2)', 'Tem Ç e a tecla / ao lado do Shift direito'],
  ['usint', 'Estados Unidos Internacional', "Acentos com ' e \"; ç com ' e c"],
  ['us', 'Estados Unidos', 'Sem acentos'],
  ['pt', 'Português (Portugal)', 'Tem Ç e º ao lado']
];
export default class TecladoDetectado extends Comum {
  constructor(p) {
    super(p);
    this.el = null;
    this.campo = el => {
      this.el = el;
    };
    this.state = { ap: this.lerAp(p), passo: 0, fonte: 'so', msg: '', ruim: false };
  }
  poe(layout, m) {
    const ap = Object.assign({}, this.state.ap, { layout });
    try {
      loja.setItem('digitaqui-aparencia', JSON.stringify(ap));
    } catch (e) {}
    this.setState(Object.assign({ ap }, m));
  }
  tecla(e) {
    if (e.key === 'Tab' || e.key === 'Shift') return;
    e.preventDefault();
    const s = this.state,
      k = e.key;
    if (s.passo !== 1) {
      if (e.code !== 'Semicolon') {
        this.setState({ msg: 'Essa é outra tecla. Aperte a que fica logo à direita do L.', ruim: true, passo: 0 });
        return;
      }
      this.um = k.toLowerCase();
      if (this.um === 'ç' || this.um === ';') this.setState({ passo: 1, msg: 'Recebi "' + k + '". Falta uma.', ruim: false });
      else this.setState({ msg: 'Recebi "' + k + '", que não reconheço. Escolha o teclado na lista.', ruim: true });
      return;
    }
    if (e.code !== 'Quote') {
      this.setState({ msg: 'Essa é outra tecla. Aperte a segunda à direita do L.', ruim: true });
      return;
    }
    const morta = k === 'Dead' || k === '~' || k === '´',
      l = this.um === 'ç' ? (k === 'º' ? 'pt' : morta ? 'abnt2' : '') : morta ? 'usint' : k === "'" ? 'us' : '';
    if (!l) {
      this.setState({ passo: 0, msg: 'Não reconheço essa combinação. Escolha o teclado na lista.', ruim: true });
      return;
    }
    this.poe(l, { passo: 2, fonte: 'tecla', ruim: false, msg: 'As duas teclas conferem. As lições já usam este desenho.' });
  }
  alvoTecla() {
    return this.el;
  }
  direta(e) {
    this.tecla(e);
  }
  // Um som para cada resposta do teste
  componentDidUpdate() {
    const s = this.state,
      k = s.passo + s.msg;
    if (s.msg && k !== this.ouviu) toca(s.ruim ? 'erro' : s.passo === 2 ? 'conclui' : 'acerto');
    this.ouviu = k;
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  cor() {
    return 'n1';
  }
  renderVals() {
    const s = this.state,
      lay = s.ap.layout || 'abnt2',
      n = NOMES.find(x => x[0] === lay) || NOMES[0];
    return {
      ...this.valsAp(),
      lay,
      nome: n[1],
      campo: this.campo,
      tecla: e => this.tecla(e),
      limpa: e => {
        e.target.value = '';
      },
      estC: 'estado' + (s.fonte === 'so' ? ' espera' : ''),
      est: { so: 'Falta confirmar', tecla: 'Confirmado pelas teclas', mao: 'Escolhido por você' }[s.fonte],
      origem:
        s.fonte === 'so'
          ? 'Informado pelo sistema.'
          : s.fonte === 'tecla'
            ? 'O que você apertou combina com este teclado.'
            : 'Vale até você mudar ou refazer o teste.',
      pede: ['Aperte a tecla à direita do L', 'Agora aperte a segunda à direita do L', 'Pronto'][s.passo],
      alvo: '',
      msg: s.msg || 'É só apertar, sem clicar em nada.',
      msgC: s.ruim ? 'mal-t' : '',
      opcoes: NOMES.map(x => ({
        nome: x[1],
        txt: x[2],
        on: x[0] === lay,
        ir: () => this.poe(x[0], { fonte: 'mao', passo: 0, msg: '', ruim: false })
      }))
    };
  }
}
