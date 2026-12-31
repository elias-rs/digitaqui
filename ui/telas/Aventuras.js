import { loja, sessao } from '../nucleo/loja.js';
import { AV } from '../dados/aventuras.js';
import { Comum } from '../nucleo/comum.js';

export default class Aventuras extends Comum {
  constructor(p) {
    super(p);
    let f = [];
    try {
      f = JSON.parse(loja.getItem('digitaqui-figurinhas') || '[]');
    } catch (e) {}
    this.state = { ap: this.lerAp(p), f };
  }
  doce() {
    return true;
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  cor() {
    return 'n0';
  }
  renderVals() {
    const s = this.state,
      C = this.valsAp();
    return {
      ...C,
      quantas: s.f.length ? s.f.length + ' de ' + AV.length + ' figurinhas ganhas' : 'Ganhe uma figurinha ao terminar cada uma',
      cartas: AV.map((a, i) => ({
        id: a.id,
        nome: a.nome,
        oq: a.oq,
        d: i * 60 + 'ms',
        tem: s.f.includes(a.id),
        ir: () => {
          sessao.setItem('digitaqui-av', a.id);
          sessao.setItem('digitaqui-sessao', JSON.stringify({ modo: 'infantil', tipo: 'aventura' }));
        }
      }))
    };
  }
}
