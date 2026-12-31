import { INSIGNIAS, RARIDADES } from '../dados/insignias.js';
import { insignias } from '../nucleo/loja.js';
import { Comum } from '../nucleo/comum.js';

export default class Insignias extends Comum {
  constructor(p) {
    super(p);
    this.state = { ap: this.lerAp(p), f: 'todas' };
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
      T = insignias(),
      q = INSIGNIAS.filter(i => T[i.id]).length,
      data = d => (d ? d.slice(8) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '');
    return {
      ...this.valsAp(),
      quantas: q + ' de ' + INSIGNIAS.length + ' insígnias',
      filtros: [['todas', 'Todas']]
        .concat(RARIDADES.map(r => [r.id, r.nomes]))
        .map(f => ({ nome: f[1], on: s.f === f[0], ir: () => this.setState({ f: f[0] }) })),
      grupos: RARIDADES.filter(r => s.f === 'todas' || s.f === r.id).map(r => {
        const L = INSIGNIAS.filter(i => i.rar === r.id);
        return {
          nome: r.nomes,
          q: L.filter(i => T[i.id]).length + ' de ' + L.length,
          valor: r.pontos + ' pontos cada',
          c: 'rar r-' + r.id,
          // As já ganhas primeiro
          itens: L.slice()
            .sort((a, b) => !!T[b.id] - !!T[a.id])
            .map((i, k) => ({
              rar: i.rar,
              arte: i.arte,
              tem: !!T[i.id],
              nome: i.nome,
              como: i.como,
              data: T[i.id] ? 'Ganha em ' + data(T[i.id]) : '',
              c: 'insig' + (T[i.id] ? ' tem' : ''),
              d: Math.min(k, 14) * 25 + 'ms'
            }))
        };
      })
    };
  }
}
