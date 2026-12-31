import { loja, treinou } from '../nucleo/loja.js';
import { PALAVRAS } from '../dados/palavras.js';
import { Comum } from '../nucleo/comum.js';
import { toca, tecla } from '../nucleo/som.js';

export default class Descontraido extends Comum {
  constructor(p) {
    super(p);
    this.el = null;
    this.fita = null;
    this.bat = [];
    this.campo = el => {
      this.el = el;
    };
    this.corre = el => {
      this.fita = el;
    };
    this.focar = el => {
      if (el && !this.state.exemplo) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 900);
    };
    this.state = Object.assign(
      {
        ap: this.lerAp(p),
        tipo: 'tempo',
        q: 30,
        teclado: p && p.teclado === true,
        foco: false,
        rec: this.recorde('tempo', 30),
        w: this.sorteia(75)
      },
      this.zero()
    );
  }
  alvoTecla() {
    return this.state.fim ? null : this.el;
  }
  cor() {
    return 'lilas';
  }
  zero() {
    return { i: 0, hist: [], cur: '', ini: null, agora: 0, toques: 0, erros: 0, fim: false, exemplo: false, bate: false, feitas: 0 };
  }
  sorteia(n) {
    const o = [];
    while (o.length < n) {
      const x = PALAVRAS[Math.floor(Math.random() * PALAVRAS.length)];
      if (!o.slice(-12).includes(x)) o.push(x);
    }
    return o;
  }
  quantas(tipo, q) {
    return tipo === 'tempo' ? Math.max(60, Math.round(q * 2.5)) : q;
  }
  componentWillUnmount() {
    this.desligaTeclas();
    clearInterval(this.t);
  }
  componentDidUpdate() {
    if (!this.fita) return;
    const a = this.fita.querySelector('.agora');
    if (!a) return;
    const alt = a.offsetHeight,
      l = Math.round(a.offsetTop / alt);
    this.fita.style.transform = 'translateY(' + -Math.max(0, l - 1) * alt + 'px)';
  }
  recorde(tipo, q) {
    try {
      return JSON.parse(loja.getItem('digitaqui-relax') || '{}')[tipo + q] || 0;
    } catch (e) {
      return 0;
    }
  }
  limpa(mais) {
    clearInterval(this.t);
    this.bat = [];
    if (this.el) this.el.value = '';
    this.setState(Object.assign(this.zero(), mais || {}));
    setTimeout(() => {
      if (this.el) {
        this.el.value = this.state.cur;
        this.el.focus();
      }
    }, 60);
  }
  acaba(tempo) {
    clearInterval(this.t);
    const s = this.state,
      ag = tempo || Date.now(),
      ms = s.ini === null ? 0 : ag - s.ini,
      p = this.vel(ms);
    toca(ms <= 4000 ? 'parou' : p > s.rec && s.rec > 0 ? 'recorde' : 'conclui');
    this.setState({
      fim: true,
      agora: s.ini === null ? 0 : ag,
      feitas: s.hist.filter((h, i) => h === s.w[i]).length + (s.cur && s.cur === s.w[s.i] ? 1 : 0),
      bate: ms > 4000 && p > s.rec && s.rec > 0,
      rec: ms > 4000 ? Math.max(p, s.rec) : s.rec
    });
    if (ms > 4000) {
      treinou();
      try {
        const R = JSON.parse(loja.getItem('digitaqui-relax') || '{}'),
          k = s.tipo + s.q;
        if (p > (R[k] || 0)) {
          R[k] = p;
          loja.setItem('digitaqui-relax', JSON.stringify(R));
        }
      } catch (e) {}
    }
  }
  vel(ms) {
    return ms > 1500 ? Math.round((this.bat.filter(b => b.ok).length * 12000) / ms) : 0;
  }
  digita(v) {
    const s = this.state;
    if (s.fim) return;
    v = v.replace(/\n/g, '');
    const w = s.w[s.i],
      n = {};
    if (s.ini === null && v.trim()) {
      n.ini = n.agora = Date.now();
      clearInterval(this.t);
      this.t = setInterval(() => {
        const e = this.state,
          a = Date.now();
        if (e.apAberta) return;
        if (e.tipo === 'tempo' && a - e.ini >= e.q * 1000) this.acaba(e.ini + e.q * 1000);
        else this.setState({ agora: a });
      }, 200);
    }
    const ini = n.ini || s.ini || Date.now(),
      marca = ok => {
        this.bat.push({ t: Date.now() - ini, ok });
        n.toques = (n.toques ?? s.toques) + 1;
        if (!ok) n.erros = (n.erros ?? s.erros) + 1;
      };
    if (/\s$/.test(v)) {
      const c = v.trim();
      if (!c) {
        this.el.value = '';
        return;
      }
      marca(c === w);
      if (c === w) tecla(' ');
      else toca('erro');
      this.el.value = '';
      n.hist = s.hist.concat(c);
      n.i = s.i + 1;
      n.cur = '';
      this.setState(n);
      if (n.i >= s.w.length) setTimeout(() => this.acaba(), 0);
      return;
    }
    v = v.slice(0, w.length + 6);
    if (this.el.value !== v) this.el.value = v;
    if (v.length > s.cur.length) {
      for (let k = s.cur.length; k < v.length; k++) marca(v[k] === w[k]);
      if (w.startsWith(v) || v.slice(s.cur.length) === w.slice(s.cur.length, v.length)) tecla(v.slice(-1));
      else toca('erro');
    } else if (v.length < s.cur.length) toca('apaga');
    n.cur = v;
    this.setState(n);
    if (s.i === s.w.length - 1 && v === w) setTimeout(() => this.acaba(), 0);
  }
  renderVals() {
    const s = this.state,
      ms = s.ini === null ? 0 : Math.max(0, s.agora - s.ini),
      T = s.tipo === 'tempo';
    const prec = s.toques ? Math.round(((s.toques - s.erros) / s.toques) * 100) : 100,
      ppm = this.vel(ms),
      serie = this.serie(this.bat, ms),
      w = s.w[s.i] || '';
    const letras = (alvo, dig, at) => {
      const o = [];
      for (let k = 0; k < Math.max(alvo.length, dig.length); k++)
        o.push({
          t: alvo[k] || dig[k],
          c:
            k < dig.length
              ? dig[k] === alvo[k]
                ? 'ok'
                : k >= alvo.length
                  ? 'mal sobra'
                  : 'mal'
              : at && k === dig.length
                ? 'cursor'
                : at === false
                  ? 'falta'
                  : ''
        });
      if (at && dig.length >= alvo.length) o.push({ t: '', c: 'cursor fim' });
      return o;
    };
    return {
      ...this.valsAp(),
      barra: 'vidro barra' + (s.ini !== null && !s.fim ? ' quieta' : ''),
      digitando: !s.fim,
      fim: s.fim,
      teclado: s.teclado,
      centro: s.teclado ? 'flex-start' : 'center',
      trocarTeclado: () => {
        this.setState({ teclado: !s.teclado });
        if (this.el) this.el.focus();
      },
      tipos: [
        ['tempo', 'Por tempo', 30],
        ['palavras', 'Por palavras', 25]
      ].map(t => ({
        nome: t[1],
        on: s.tipo === t[0],
        ir: () => this.limpa({ tipo: t[0], q: t[2], rec: this.recorde(t[0], t[2]), w: this.sorteia(this.quantas(t[0], t[2])) })
      })),
      rotQtd: T ? 'Segundos' : 'Quantidade de palavras',
      qtds: (T ? [15, 30, 60, 120] : [10, 25, 50, 100]).map(q => ({
        nome: T ? q + ' s' : String(q),
        on: s.q === q,
        ir: () => this.limpa({ q, rec: this.recorde(s.tipo, q), w: this.sorteia(this.quantas(s.tipo, q)) })
      })),
      conta: T ? Math.max(0, Math.ceil(s.q - ms / 1000)) : s.i,
      contaTxt: T ? 'segundos' : 'de ' + s.w.length + ' palavras',
      ao_vivo: s.ini === null ? 'Comece a digitar' : ppm + ' palavras/min',
      caixa: 'solto' + (s.foco ? ' foco' : ''),
      corre: this.corre,
      campo: this.campo,
      focar: this.focar,
      falar: s.w.slice(s.i, s.i + 5).join(' '),
      palavras: s.w.map((p, k) => ({
        c: 'pal' + (k === s.i ? ' agora' : ''),
        l: k < s.i ? letras(p, s.hist[k], false) : k === s.i ? letras(p, s.cur, true) : p.split('').map(t => ({ t, c: '' }))
      })),
      aoDigitar: e => this.digita(e.target.value),
      tecla: e => {
        if (e.key === 'Enter') e.preventDefault();
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (e.nativeEvent) e.nativeEvent.stopImmediatePropagation();
          this.acaba();
        }
        if (e.key === 'Backspace' && !s.cur && s.i > 0 && s.hist[s.i - 1] !== s.w[s.i - 1]) {
          e.preventDefault();
          const h = s.hist[s.i - 1];
          this.el.value = h;
          this.setState({ i: s.i - 1, hist: s.hist.slice(0, -1), cur: h });
        }
      },
      foco: () => this.setState({ foco: true }),
      semFoco: () => this.setState({ foco: false }),
      proxima: s.cur.length < w.length ? w[s.cur.length] : ' ',
      encerrar: () => this.acaba(),
      recomecar: () => this.limpa({ w: this.sorteia(this.quantas(s.tipo, s.q)) }),
      repetir: () => this.limpa(),
      fimTitulo: s.exemplo ? 'Resultado (exemplo)' : s.bate ? 'Mais rápido que antes!' : 'Pronto!',
      recorde: s.bate || s.exemplo,
      comemora: s.bate || s.exemplo || s.feitas >= 5,
      retC: 'retorno' + (s.feitas || s.exemplo ? ' certo' : ''),
      retT: s.bate || s.exemplo ? 'Seu melhor até agora!' : s.feitas ? 'Bom treino!' : 'Tudo bem parar',
      ppmS: this.sobe(ppm),
      precS: this.sobe(prec),
      ppm,
      precisao: prec,
      serie,
      resumo: [
        [s.feitas, 'palavras certas'],
        [s.toques - s.erros, 'toques certos'],
        [s.erros, 'erros'],
        [this.ritmo(serie) + '%', 'de ritmo constante'],
        [Math.round(ms / 1000) + ' s', 'de treino']
      ].map(x => ({ v: x[0], n: x[1] }))
    };
  }
}
