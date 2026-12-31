import { Peca } from '../nucleo/motor.js';
import { medalha } from '../nucleo/medalha.js';

// Uma insígnia desenhada: a raridade muda a forma; sem ganhar, fica em cinza com um cadeado
export default class Insignia extends Peca {
  constructor(p) {
    super(p);
    this.poe = el => {
      this.el = el;
      this.desenha();
    };
  }
  desenha() {
    const { rar, arte, tem } = this.props,
      k = rar + arte + tem;
    if (!this.el || this.k === k) return;
    this.k = k;
    this.el.innerHTML = medalha(rar, arte, tem);
  }
  componentDidUpdate() {
    this.desenha();
  }
  renderVals() {
    const { rar, tem } = this.props;
    return { c: 'medalha r-' + rar + (tem === false ? ' presa' : ''), poe: this.poe };
  }
}
