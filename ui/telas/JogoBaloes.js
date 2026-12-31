import { cria, grupo, mistura, r1, sorte, semente, Boneco } from '../nucleo/desenho.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

const JOGO = 'baloes';
const CB = [
  ['#F58FA9', '#F9B7C8'],
  ['#F6B955', '#FFD78F'],
  ['#63C495', '#97DDB9'],
  ['#6BB0F0', '#A5D2FA'],
  ['#A48BEA', '#C9B9F5']
];
export default class JogoBaloes extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
  }
  componentWillUnmount() {
    this.desligaTeclas();
    cancelAnimationFrame(this.raf);
    if (this.olho) this.olho.disconnect();
  }
  doce() {
    return true;
  }
  get jogo() {
    return JOGO;
  }
  cor() {
    return 'n1';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      '<linearGradient id="' +
      id +
      'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9C9F7"/><stop offset=".5" stop-color="#F6D9EA"/><stop offset="1" stop-color="#FFE9C9"/></linearGradient><linearGradient id="' +
      id +
      'm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED79A"/><stop offset="1" stop-color="#68B97C"/></linearGradient>';
    cria(S, 'rect', { width: 1280, height: 760, fill: 'url(#' + id + 'c)' });
    this.nuv = [];
    for (let i = 0; i < 6; i++) {
      const g = grupo(S, '<path d="M0 40 q4-28 34-24 q16-26 44-6 q30-8 32 30Z" fill="#fff" opacity=".8"/>');
      this.nuv.push({ g, x: i * 260, y: 60 + semente(i) * 220, s: 1 + semente(i + 5) });
    }
    cria(S, 'path', { d: 'M-20 610 C200 520 380 560 560 600 C760 520 1000 530 1300 590 V780 H-20Z', fill: '#C3E3B4' });
    let casas = '';
    [
      [90, '#F9C9A6', '#E58A5E'],
      [196, '#BFE0F5', '#7E9BD0'],
      [1010, '#FBE0A0', '#D98F5B'],
      [1112, '#F7C3D2', '#C97A94'],
      [1206, '#CDEBD3', '#6FAE84']
    ].forEach(([x, a, b]) => {
      casas +=
        '<g transform="translate(' +
        x +
        ' 604)"><rect x="-38" y="-52" width="76" height="60" fill="' +
        a +
        '"/><path d="M-50 -50 L0 -92 L50 -50Z" fill="' +
        b +
        '"/><rect x="-10" y="-26" width="20" height="34" rx="3" fill="#8F6340"/><rect x="16" y="-40" width="14" height="14" rx="2" fill="#fff" opacity=".8"/></g>';
    });
    grupo(S, casas);
    let band = '';
    for (let k = 0; k < 2; k++) {
      band +=
        '<path d="M' +
        (k ? 640 : -20) +
        ' ' +
        (110 + k * 6) +
        ' Q' +
        (k ? 960 : 310) +
        ' 220 ' +
        (k ? 1300 : 640) +
        ' 112" fill="none" stroke="#fff" stroke-width="3"/>';
      for (let i = 1; i < 14; i++) {
        const t = i / 14,
          x0 = k ? 640 : -20,
          x2 = k ? 1300 : 640,
          x1 = k ? 960 : 310,
          x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2,
          y = (1 - t) ** 2 * 112 + 2 * t * (1 - t) * 220 + t * t * 112;
        band +=
          '<path class="bandeirinha" style="animation-delay:-' +
          i * 170 +
          'ms;transform-origin:' +
          r1(x) +
          'px ' +
          r1(y) +
          'px" d="M' +
          r1(x - 14) +
          ' ' +
          r1(y) +
          ' h28 v34 l-14 -11 -14 11Z" fill="' +
          CB[i % 5][0] +
          '"/>';
      }
    }
    grupo(S, band);
    this.ceu = cria(S, 'g');
    cria(S, 'path', { d: 'M-20 700 C240 610 460 640 640 640 C840 640 1040 610 1300 700 V790 H-20Z', fill: 'url(#' + id + 'm)' });
    let fl = '';
    for (let i = 0; i < 30; i++)
      fl +=
        '<g transform="translate(' +
        r1(semente(i) * 1280) +
        ' ' +
        r1(700 + semente(i + 40) * 50) +
        ')"><circle r="4" cx="-4" fill="' +
        CB[i % 5][1] +
        '"/><circle r="4" cx="4" fill="' +
        CB[i % 5][1] +
        '"/><circle r="4" cy="-5" fill="' +
        CB[i % 5][1] +
        '"/><circle r="2.500" cy="-1" fill="#F2A72B"/></g>';
    grupo(S, fl);
    this.chao = cria(S, 'g');
    this.b = new Boneco(this.chao, this.state.h);
    this.b.esc = 1.2;
    this.b.x = 640;
    this.b.y = 712;
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    const N = this.N;
    this.total = 22 + Math.round(N.forca * 20);
    this.L = N.letras.length < 6 ? 'fjdksl' : N.letras;
    this.ceu.innerHTML = '';
    this.ar.innerHTML = '';
    this.bal = [];
    this.dar = [];
    this.solto = 0;
    this.feitos = 0;
    this.esp = 0.4;
    this.jogada = 0;
    this.triste = 0;
    this.b.x = 640;
    if (this.state.fase === 'inicio') for (let i = 0; i < 6; i++) this.novo(90 + i * 98, 270 + semente(i + 3) * 240);
  }
  novo(x, y) {
    const n = this.solto++,
      // Começa pelas letras mais antigas e vai chegando às novas
      L = this.L.slice(0, Math.max(5, Math.ceil(this.L.length * Math.min(1, 0.45 + n / 16)))),
      vivos = this.bal.filter(b => !b.fora).map(b => b.l),
      c = sorte(L.split('').filter(k => !vivos.includes(k)).length ? L.split('').filter(k => !vivos.includes(k)) : L.split('')),
      poc = n > 4 && n % 9 === 7,
      cr = poc ? ['#F07A97', '#FBC4D2'] : CB[n % 5],
      g = grupo(
        this.ceu,
        '<path d="M0 52 q-12 26 2 48 q10 20 -2 42" fill="none" stroke="#8A8FA8" stroke-width="2.500" stroke-linecap="round"/>' +
          (poc
            ? '<path d="M0 50 C-62 6 -50 -44 -22 -46 Q-4 -46 0 -26 Q4 -46 22 -46 C50 -44 62 6 0 50Z" fill="' +
              cr[0] +
              '"/><path d="M-34 -22 q4 -14 16 -15" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/>'
            : '<path d="M0 50 C-34 38 -46 8 -42 -12 C-38 -38 -18 -50 0 -50 C18 -50 38 -38 42 -12 C46 8 34 38 0 50Z" fill="' +
              cr[0] +
              '"/><path d="M-26 -18 q4 -18 18 -22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M-6 50 h12 l-3 8 h-6Z" fill="' +
              cr[0] +
              '"/>') +
          '<text class="letra-b" text-anchor="middle" y="15">' +
          c.toUpperCase() +
          '</text>'
      );
    const o = {
      g,
      l: c,
      poc,
      cr,
      x: x ?? 150 + Math.random() * 980,
      y: y ?? 850,
      f: Math.random() * 6,
      v: this.leve ? 40 : Math.min(74 + this.N.forca * 44, 38 + this.N.forca * 22 + n * (0.8 + this.N.forca)),
      n
    };
    if (x === undefined)
      for (let k = 0; k < 6 && this.bal.some(b => !b.fora && Math.abs(b.x - o.x) < 100 && b.y > 560); k++) o.x = 150 + Math.random() * 980;
    this.bal.push(o);
    return o;
  }
  letra(c) {
    if (c === ' ') return;
    const a = this.bal.filter(b => !b.fora && b.l === c && b.y < 670).sort((p, q) => p.y - q.y)[0];
    if (!a) {
      this.triste = 0.7;
      if (this.fere(8) <= 0) this.perdeu();
      return;
    }
    a.fora = true;
    this.acerta();
    toca('lanca', { vol: 0.7 });
    this.jogada = 0.3;
    const b = this.b;
    b.vira = a.x < b.x ? -1 : 1;
    this.dar.push({
      a,
      t: 0,
      x: b.x + 26 * b.vira,
      y: b.y - 150,
      e: grupo(this.ar, '<path d="M-16 -7 L20 0 L-16 9 L-8 1Z" fill="#fff" stroke="#8FA6D0" stroke-width="2" stroke-linejoin="round"/>')
    });
  }
  estoura(o) {
    toca('estouro', { tom: (Math.random() - 0.5) * 5 });
    o.g.remove();
    this.bal = this.bal.filter(b => b !== o);
    this.feitos++;
    this.estrelinhas(this.ar, o.x, o.y, o.poc ? 16 : 10, o.poc ? ['#F07A97', '#fff', '#FBC4D2'] : [o.cr[0], o.cr[1], '#fff']);
    if (o.poc) {
      this.cura(25);
      this.fala('Mais vida!');
    }
    this.conta();
  }
  conta() {
    this.setState({ prog: Math.min(1, this.feitos / this.total) });
    if (this.feitos >= this.total && this.state.fase === 'jogo') this.encerra('Que festa bonita!');
  }
  perdeu() {
    if (this.state.fase === 'jogo') this.encerra('O vento levou os balões', true);
  }
  quadro(dt) {
    const b = this.b,
      T = this.T,
      F = this.state.fase;
    if (!this.leve)
      this.nuv.forEach(n => {
        n.x += dt * 9 * n.s;
        if (n.x > 1320) n.x = -180;
      });
    this.nuv.forEach(n => n.g.setAttribute('transform', 'translate(' + r1(n.x) + ' ' + r1(n.y) + ') scale(' + r1(n.s) + ')'));
    if (F === 'jogo') {
      this.esp -= dt;
      const vivos = this.bal.filter(o => !o.fora).length;
      if ((this.esp < 0 || !vivos) && this.solto - this.voou() < this.total + 30 && this.feitos + this.dar.length < this.total) {
        this.novo();
        this.esp = Math.max(1.05 - this.N.forca * 0.45, 2.1 - this.N.forca * 0.6 - this.solto * 0.03);
      }
    }
    this.bal.forEach(o => {
      if (F !== 'inicio' && !o.fora) o.y -= o.v * dt * (F === 'fim' ? 3 : 1);
      o.g.setAttribute(
        'transform',
        'translate(' +
          r1(o.x + (this.leve ? 0 : Math.sin(T * 1.1 + o.f) * 14)) +
          ' ' +
          r1(o.y + (F === 'inicio' && !this.leve ? Math.sin(T * 1.4 + o.f) * 8 : 0)) +
          ') rotate(' +
          r1(this.leve ? 0 : Math.sin(T * 1.1 + o.f) * 5) +
          ')'
      );
    });
    if (F === 'jogo') {
      const f = this.bal.filter(o => !o.fora && o.y < 150);
      f.forEach(o => {
        o.g.remove();
        this.bal = this.bal.filter(x => x !== o);
        this.perdidos = (this.perdidos || 0) + 1;
        this.fala('Escapou um!');
        if (this.fere(10) <= 0) this.perdeu();
      });
    }
    const viv = this.bal.filter(o => !o.fora && o.y < 670).sort((p, q) => p.y - q.y)[0],
      pr = viv && F === 'jogo' ? viv.l : '';
    if (pr !== this.state.prox && F === 'jogo') this.setState({ prox: pr });
    this.dar = this.dar.filter(d => {
      d.t += dt / 0.24;
      const k = Math.min(1, d.t),
        x = mistura(d.x, d.a.x, k),
        y = mistura(d.y, d.a.y, k) - Math.sin(k * 3.14) * 40,
        an = Math.atan2(d.a.y - d.y, d.a.x - d.x) * 57;
      d.e.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(an) + ')');
      if (k >= 1) {
        d.e.remove();
        this.estoura(d.a);
        return false;
      }
      return true;
    });
    this.jogada = Math.max(0, this.jogada - dt);
    this.triste = Math.max(0, this.triste - dt);
    if (F === 'fim' && this.state.perdeu) {
      b.alt = 0;
      b.parado();
      b.rosto = 'foco';
    } else if (F === 'fim') {
      b.festeja();
      b.rosto = 'feliz';
    } else if (this.jogada > 0) {
      b.alt = 0;
      b.rosto = 'feliz';
      b.alvo(
        this.jogada > 0.2
          ? { hy: 6, lean: -0.16, cab: -0.2, ax: 26, ay: -12, bx: -30, by: -30, ex: -14, ey: 0, dx: 12, dy: 0 }
          : { hy: 2, lean: 0.22, cab: -0.25, ax: 14, ay: 32, bx: 34, by: -30, ex: -16, ey: -4, dx: 16, dy: 0 },
        34
      );
    } else if (this.triste > 0) {
      b.balanca();
      b.rosto = 'susto';
    } else {
      b.alt = 0;
      b.parado();
      b.alvo({ cab: -0.16 + Math.sin(T * 0.7) * 0.05 });
      b.rosto = 'sorri';
    }
    b.desenha(dt);
  }
  voou() {
    return this.perdidos || 0;
  }
  renderVals() {
    return this.valsJogo({
      nome: 'Festa dos balões',
      regra: 'Aperte a letra de cada balão antes que ele suba até as bandeirinhas.',
      regra2: 'Quando um escapa, você perde vida. O balão em forma de coração devolve.'
    });
  }
}
