import { Peca } from '../nucleo/motor.js';
import { toca, degrau } from '../nucleo/som.js';

export default class Estrelas extends Peca {
  constructor(p) {
    super(p);
    this.state = { f: p && p.leve ? 1 : 0 };
    this.pousa = el => {
      clearInterval(this.t);
      if (!el) return;
      this.canta();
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
  // Uma nota para cada estrela que cai no lugar, junto com a animação
  canta() {
    if (this.props.calado) return;
    const n = this.props.n ?? 4;
    this.notas = Array.from({ length: n }, (_, i) => setTimeout(() => toca('estrela', { tom: degrau(i) }), 330 + i * 190));
    if (n >= 4 || this.props.recorde)
      this.notas.push(setTimeout(() => toca(this.props.recorde ? 'recorde' : 'conclui', { vol: 0.8 }), 480 + n * 190));
  }
  componentWillUnmount() {
    (this.notas || []).forEach(clearTimeout);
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
