import { Peca } from '../nucleo/motor.js';

export default class Estrelas extends Peca {
  constructor(p) {
    super(p);
    this.state = { f: p && p.leve ? 1 : 0 };
    this.pousa = el => {
      clearInterval(this.t);
      if (!el) return;
      if (this.props.leve || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        this.setState({ f: 1 });
        return;
      }
      const t0 = Date.now();
      this.t = setInterval(() => {
        const x = Math.max(0, Math.min(1, (Date.now() - t0 - 350) / 1300));
        this.setState({ f: 1 - (1 - x) ** 3 });
        if (x === 1) clearInterval(this.t);
      }, 33);
    };
  }
  componentWillUnmount() {
    clearInterval(this.t);
  }
  renderVals() {
    const P = this.props,
      n = P.n ?? 4,
      pts = P.pontos ?? 1240,
      ordem = [0, 1, 2, 3, 4];
    return {
      c: 'estrelas-f' + (P.dentro === false ? ' app' : ''),
      alt: n + ' de 5 estrelas',
      pousa: this.pousa,
      valor: Math.round(pts * this.state.f),
      titulo: P.titulo || 'Muito bem!',
      frase: P.frase || 'Que dedos rápidos!',
      recorde: !!P.recorde,
      estrelas: ordem.map(i => ({
        c: 'estrela-g' + (i < n ? ' tem' : ''),
        t: [92, 112, 146, 112, 92][i] + 'px',
        y: [46, 14, 0, 14, 46][i] + 'px',
        r: [-14, -7, 0, 7, 14][i] + 'deg',
        d: 150 + i * 190 + 'ms'
      })),
      poeira: Array.from({ length: n > 1 ? 16 : 0 }, (_, i) => ({
        x: 4 + ((i * 61) % 92) + '%',
        y: ((i * 37) % 88) + '%',
        w: 5 + ((i * 7) % 8) + 'px',
        d: 500 + ((i * 130) % 1700) + 'ms'
      })),
      medidas: P.medidas || [
        { n: 'Precisão', v: 92, u: '%' },
        { n: 'Seguidos', v: 21, u: 'acertos' },
        { n: 'Vida', v: 76, u: '%' }
      ]
    };
  }
}
