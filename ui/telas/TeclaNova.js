import { infoBasico } from '../nucleo/licoes.js';
import { sessao, maquina } from '../nucleo/loja.js';
import { DEDO, corDedo } from '../nucleo/desenho.js';
import { Comum } from '../nucleo/comum.js';
import { toca, degrau } from '../nucleo/som.js';
import { infoInfantil, letrasInfantil } from '../nucleo/infantil.js';

export default class TeclaNova extends Comum {
  constructor(p) {
    super(p);
    this.el = null;
    this.campo = el => {
      this.el = el;
    };
    this.state = { ap: this.lerAp(p), n: 0, ruim: false };
    let n = 1;
    try {
      const q = JSON.parse(sessao.getItem('digitaqui-sessao'));
      n = q.n;
      this.inf = q.modo === 'infantil';
    } catch (e) {}
    this.i = this.inf ? infoInfantil(n) : infoBasico(n);
    const us = /^us/.test(this.state.ap.layout),
      K = (this.i.novas || 'fj').replace('ç', us ? ';' : 'ç').split('');
    this.S = K.length > 1 ? [0, 1, 0, 0, 1, 1, 0, 1].map(i => K[i]).join('') : K[0].repeat(6);
    this.K = K;
  }
  alvoTecla() {
    return this.state.n < this.S.length ? this.el : null;
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  doce() {
    return this.inf || super.doce();
  }
  cor() {
    return 'n0';
  }
  renderVals() {
    const s = this.state,
      S = this.S,
      acabou = s.n >= S.length,
      l = S[Math.min(s.n, S.length - 1)],
      ir = n => {
        this.setState({ n: Math.max(0, Math.min(S.length, n)), ruim: false });
        if (this.el) {
          this.el.value = '';
          this.el.focus();
        }
      };
    return {
      ...this.valsAp(),
      acabou,
      indo: !acabou,
      focar:
        this.focar ||
        (this.focar = el => {
          if (el) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 700);
        }),
      campo: this.campo,
      letra: acabou ? this.K.join(' ').toUpperCase() : l.toUpperCase(),
      titulo: (this.inf ? 'Lição ' : 'Sessão ') + this.i.n + ': ' + this.i.foco,
      sub: this.i.nivel + ', ' + this.i.unidade.toLowerCase(),
      fecho: this.i.n === 1 ? 'O F e o J já são seus.' : 'Agora elas entram nas palavras.',
      minuscula: acabou ? '' : l,
      so: this.inf
        ? letrasInfantil(this.i.n)
        : this.i.n < 11
          ? 'asdfghjklç'
          : this.i.n < 21
            ? 'qwertyuiopasdfghjklç'
            : 'qwertyuiopasdfghjklçzxcvbnm,.',
      capC: 'cap grande ' + (l === 'ç' || l === ';' ? 'f5' : l === ',' ? 'f3' : l === '.' ? 'f4' : corDedo(l)),
      rotulo: acabou ? 'Muito bem' : s.n < 2 ? 'Tecla nova' : 'Agora misturando',
      antes: acabou ? 'Você já conhece' : 'Digite',
      depois: acabou
        ? ''
        : 'com o ' + (l === 'ç' || l === ';' ? 'mínimo direito' : l === ',' ? 'médio direito' : l === '.' ? 'anelar direito' : DEDO[l]),
      msg: acabou
        ? 'Agora tente sem olhar para o teclado.'
        : s.ruim
          ? 'Quase. Olhe qual dedo está colorido.'
          : s.n
            ? 'Isso!'
            : this.i.n === 1
              ? 'Pode apertar. Os indicadores moram no F e no J.'
              : 'Pode apertar. Depois, o dedo volta para o lugar dele.',
      msgC: s.ruim ? 'mal-t' : '',
      aoDigitar: e => {
        const c = e.target.value.slice(-1).toLowerCase();
        e.target.value = '';
        if (acabou || !c.trim()) return;
        if (c === l) {
          toca('acerto', { tom: degrau(s.n) });
          if (s.n + 1 === S.length) toca('conclui', { daqui: 0.16 });
          ir(s.n + 1);
        } else {
          toca('erro');
          this.setState({ ruim: true });
        }
      },
      anterior: () => ir(acabou ? 0 : s.n - 1),
      pular: () => ir(s.n + 1),
      pontos: S.split('').map((_, i) => ({ w: i < s.n ? '100%' : '0%' })),
      passoTxt: 'Passo ' + Math.min(s.n + 1, S.length) + ' de ' + S.length
    };
  }
}
