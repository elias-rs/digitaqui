import { cria, grupo, poe, mistura, limita, r1, sorte, semente, Boneco } from '../nucleo/desenho.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

const JOGO = 'pedras';
const CURTAS = [
  'sapo',
  'pato',
  'lago',
  'folha',
  'pedra',
  'rio',
  'barco',
  'galho',
  'vento',
  'nuvem',
  'peixe',
  'flor',
  'mato',
  'ninho',
  'gota',
  'ponte',
  'areia',
  'canoa',
  'grilo',
  'trilha',
  'lama',
  'sol',
  'lua',
  'remo',
  'concha',
  'brisa',
  'sombra',
  'raio'
];
const LONGAS = ['tartaruga', 'borboleta', 'girassol', 'cachoeira', 'passarinho', 'margarida', 'capivara', 'caramujo', 'primavera'];
const TOTAL = 14,
  PASSO = 232,
  X0 = 250;
export default class JogoPedras extends Jogo {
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
      'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD0F5"/><stop offset=".62" stop-color="#D9F1FB"/><stop offset="1" stop-color="#FDF6E3"/></linearGradient><linearGradient id="' +
      id +
      'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7E8EE"/><stop offset=".35" stop-color="#8AD5E4"/><stop offset="1" stop-color="#55B4D0"/></linearGradient><radialGradient id="' +
      id +
      's"><stop offset="0" stop-color="#FFF6CF"/><stop offset=".4" stop-color="#FFF1B8" stop-opacity=".7"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></radialGradient><linearGradient id="' +
      id +
      'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD48F"/><stop offset="1" stop-color="#5FB573"/></linearGradient>';
    cria(S, 'rect', { width: 1280, height: 760, fill: 'url(#' + id + 'c)' });
    cria(S, 'circle', { cx: 1010, cy: 130, r: 170, fill: 'url(#' + id + 's)' });
    cria(S, 'circle', { cx: 1010, cy: 130, r: 46, fill: '#FFF3C4' });
    this.L = {};
    const larg = TOTAL * PASSO + 1700;
    this.L.nuvens = cria(S, 'g');
    for (let i = 0; i < 7; i++)
      grupo(this.L.nuvens, '<path d="M0 40 q4-28 34-24 q16-26 44-6 q30-8 32 30Z" fill="#fff" opacity=".92"/>', {
        transform:
          'translate(' + (i * 330 + semente(i) * 120) + ' ' + (50 + semente(i + 9) * 130) + ') scale(' + (1 + semente(i + 4) * 0.9) + ')'
      });
    this.L.montes = cria(S, 'g');
    let d = 'M-200 470';
    for (let i = 0; i < 14; i++) {
      const x = i * 260;
      d += ' Q' + (x + 40) + ' ' + (300 + semente(i + 20) * 70) + ' ' + (x + 200) + ' ' + (400 + semente(i + 40) * 30);
    }
    cria(this.L.montes, 'path', { d: d + ' V520 H-200Z', fill: '#B9DDE2' });
    this.L.mata = cria(S, 'g');
    cria(this.L.mata, 'rect', { x: -300, y: 420, width: larg, height: 70, fill: '#9FD3A2' });
    for (let i = 0; i < 42; i++) {
      const x = i * 88 - 120,
        h = 60 + semente(i + 60) * 60,
        c = ['#9FD3A2', '#8CC996', '#AEDBA8'][i % 3];
      grupo(
        this.L.mata,
        '<path d="M0 0 V-' +
          h * 0.6 +
          '" stroke="#A58A6C" stroke-width="9"/><circle cy="-' +
          h +
          '" r="' +
          (30 + h * 0.16) +
          '" fill="' +
          c +
          '"/><circle cx="24" cy="-' +
          (h - 20) +
          '" r="26" fill="' +
          c +
          '"/><circle cx="-25" cy="-' +
          (h - 16) +
          '" r="25" fill="' +
          c +
          '"/>',
        { transform: 'translate(' + x + ' 432)' }
      );
    }
    this.L.margem = cria(S, 'g');
    cria(this.L.margem, 'path', {
      d: (() => {
        let q = 'M-300 446';
        for (let i = 0; i < 46; i++) q += ' q50 ' + (i % 2 ? 9 : -9) + ' 100 0';
        return q + ' V500 H-300Z';
      })(),
      fill: '#79C486'
    });
    for (let i = 0; i < 54; i++) {
      const x = i * 84 + semente(i) * 50 - 100,
        c = ['#F9A8C2', '#FFD45E', '#C6B3F5', '#fff'][i % 4];
      grupo(
        this.L.margem,
        i % 5 === 2
          ? '<path d="M-7 4 Q-10 -26 -16 -40 M0 4 Q0 -32 3 -52 M8 4 Q10 -22 18 -36" fill="none" stroke="#5FAF6E" stroke-width="5" stroke-linecap="round"/><path d="M3 -52 v-15" stroke="#A5714A" stroke-width="9" stroke-linecap="round"/>'
          : '<path d="M0 6 V-10" stroke="#5FAF6E" stroke-width="3"/><g fill="' +
              c +
              '"><circle cx="-5" cy="-12" r="4.500"/><circle cx="5" cy="-12" r="4.500"/><circle cy="-18" r="4.500"/><circle cy="-7" r="4.500"/></g><circle cy="-12" r="3" fill="#F2A72B"/>',
        { transform: 'translate(' + r1(x) + ' ' + (462 + semente(i + 3) * 10) + ')' }
      );
    }
    cria(S, 'rect', { y: 478, width: 1280, height: 290, fill: 'url(#' + id + 'a)' });
    this.L.rio = cria(S, 'g');
    for (let i = 0; i < 90; i++)
      cria(this.L.rio, 'ellipse', {
        cx: r1(semente(i) * larg - 200),
        cy: r1(520 + semente(i + 200) * 230),
        rx: r1(14 + semente(i + 90) * 26),
        ry: r1(5 + semente(i + 90) * 8),
        fill: ['#7AB9C4', '#9CCFD2', '#8CC0B4'][i % 3],
        opacity: 0.45
      });
    this.brilho = [];
    for (let i = 0; i < 46; i++) {
      const e = cria(this.L.rio, 'path', {
        d: 'M0 0 q14 -6 28 0 t28 0',
        fill: 'none',
        stroke: '#fff',
        'stroke-width': 3,
        'stroke-linecap': 'round',
        opacity: 0.5
      });
      this.brilho.push({ e, x: semente(i + 300) * larg - 200, y: 494 + semente(i + 400) * 250, f: semente(i) * 6 });
    }
    this.L.fundo = cria(this.L.rio, 'g');
    this.L.pedras = cria(this.L.rio, 'g');
    this.L.frente = cria(S, 'g');
    this.L.placas = cria(S, 'g');
    for (let i = 0; i < 9; i++)
      grupo(
        this.L.frente,
        '<path class="junco" d="M0 0 Q-16 -80 -40 -128 M8 0 Q8 -100 16 -172 M18 0 Q34 -70 60 -108" fill="none" stroke="#4FA468" stroke-width="10" stroke-linecap="round"/><path d="M16 -172 v-34" stroke="#A5714A" stroke-width="16" stroke-linecap="round"/>',
        { transform: 'translate(' + (i * 620 - 40 + semente(i + 7) * 160) + ' 790)' }
      );
    this.bichos = [];
    const borb = c =>
      '<g class="asinha"><path d="M0 0 C-16 -18 -26 -4 -16 4 C-24 14 -8 18 0 4Z" fill="' +
      c +
      '"/></g><g class="asinha"><path d="M0 0 C16 -18 26 -4 16 4 C24 14 8 18 0 4Z" fill="' +
      c +
      '"/></g><path d="M0 -6 V9" stroke="#4A3A3A" stroke-width="3" stroke-linecap="round"/>';
    for (let i = 0; i < 7; i++)
      this.bichos.push({
        e: grupo(this.L.margem, borb(['#F9A8C2', '#FFD45E', '#B9A6F2'][i % 3])),
        x: 300 + i * 520,
        y: 400 - (i % 3) * 36,
        f: i * 1.7,
        k: 'borb'
      });
    for (let i = 0; i < 4; i++)
      this.bichos.push({
        e: grupo(
          this.L.fundo,
          '<path d="M-22 4 Q-26 -12 -12 -10 Q6 -8 16 -4 Q24 -2 22 6 Q0 14 -22 4Z" fill="#FBF3DF"/><circle cx="20" cy="-14" r="9" fill="#FBF3DF"/><path d="M28 -14 l11 3 -11 4Z" fill="#F2A72B"/><circle cx="22" cy="-16" r="2" fill="#33241A"/>' +
            (i % 2
              ? ''
              : '<g transform="translate(-48 5) scale(.55)"><path d="M-22 4 Q-26 -12 -12 -10 Q6 -8 16 -4 Q24 -2 22 6 Q0 14 -22 4Z" fill="#FFE08A"/><circle cx="20" cy="-14" r="10" fill="#FFE08A"/><path d="M28 -14 l12 3 -12 4Z" fill="#F2A72B"/></g>')
        ),
        x: 700 + i * 850,
        y: 512,
        f: i,
        k: 'pato'
      });
    this.peixes = 1.5;
    this.zera(true);
  }
  zera(calma) {
    this.L.pedras.innerHTML = '';
    this.L.placas.innerHTML = '';
    this.nos = [];
    this.cam = this.cam || 0;
    this.fila = [];
    this.no = null;
    this.passo = 0;
    this.salvo = null;
    this.usadas = [];
    this.salto = null;
    this.susto = 0;
    this.caiu = 0;
    this.acabou = false;
    const mg = (x, dir) =>
      grupo(
        this.L.pedras,
        '<path d="M' +
          (dir > 0 ? '-700 520 H60 Q130 540 112 600 Q124 680 40 790 H-700Z' : '700 520 H-60 Q-130 540 -112 600 Q-124 680 -40 790 H700Z') +
          '" fill="url(#' +
          this.id +
          'g)"/><path d="M' +
          (dir > 0 ? '60 520 Q130 540 112 600 Q124 680 40 790' : '-60 520 Q-130 540 -112 600 Q-124 680 -40 790') +
          '" fill="none" stroke="#EAD9A8" stroke-width="18" stroke-linecap="round"/>',
        { transform: 'translate(' + x + ' 0)' }
      );
    mg(X0, 1);
    const xf = X0 + (TOTAL + 1) * PASSO + 40;
    mg(xf, -1);
    this.caoG = grupo(
      this.L.pedras,
      '<ellipse cy="2" rx="34" ry="7" fill="#0b2a23" opacity=".15"/><g class="corpo-cao"><path class="rabinho" d="M-30 -30 Q-48 -44 -44 -60" fill="none" stroke="#D99B5B" stroke-width="10" stroke-linecap="round"/><path d="M-26 -4 V-20 M-12 -4 V-20 M14 -4 V-20 M26 -4 V-20" stroke="#C98848" stroke-width="10" stroke-linecap="round"/><path d="M-34 -24 Q-36 -46 -8 -46 H18 Q36 -44 32 -22 Q24 -12 0 -14 Q-28 -10 -34 -24Z" fill="#E2A869"/><path d="M8 -58 Q10 -84 36 -82 Q56 -80 58 -64 Q64 -56 52 -52 Q36 -42 20 -46 Q8 -48 8 -58Z" fill="#E2A869"/><path d="M12 -78 Q-2 -70 6 -50 Q18 -50 20 -70Z" fill="#B97838"/><circle cx="38" cy="-68" r="3.600" fill="#33241A"/><ellipse cx="58" cy="-62" rx="5" ry="4" fill="#33241A"/><path d="M42 -54 Q50 -50 56 -54" fill="none" stroke="#33241A" stroke-width="2.600" stroke-linecap="round"/><path d="M46 -52 q4 10 8 0Z" fill="#F07A97"/><path d="M10 -48 Q20 -40 32 -44" fill="none" stroke="#56A8F0" stroke-width="7" stroke-linecap="round"/></g>',
      { transform: 'translate(' + (xf + 70) + ' 606) scale(-1.1 1.1)' }
    );
    this.xf = xf;
    const tipos = ['pedra', 'pedra', 'lirio', 'pedra', 'tartaruga', 'pedra'];
    for (let i = 1; i <= TOTAL; i++) {
      const x = X0 + i * PASSO,
        garfo = i % 4 === 0 && i < TOTAL,
        bandeira = i % 5 === 0 && !garfo;
      const ops = garfo ? [{ y: 556, pocao: true }, { y: 668 }] : [{ y: 600 + Math.round((semente(i + 77) - 0.5) * 44), bandeira }];
      this.nos.push(
        ops.map((o, k) => {
          const n = Object.assign(
            {
              x: x + (garfo ? (k ? 14 : -8) : 0),
              i,
              tipo: bandeira ? 'tronco' : garfo ? (k ? 'pedra' : 'lirio') : tipos[(i * 7) % 6],
              af: 0,
              vaf: 0
            },
            o
          );
          n.g = grupo(this.L.pedras, this.desenhoPedra(n));
          if (n.pocao)
            n.poc = grupo(
              this.L.pedras,
              '<circle r="30" fill="#FFF3C4" opacity=".55"/><path d="M-7 -22 H7 V-12 Q20 -4 18 10 Q16 22 0 22 Q-16 22 -18 10 Q-20 -4 -7 -12Z" fill="#E9F7FB" stroke="#7FB9CC" stroke-width="3"/><path d="M-15 4 Q-6 0 0 4 T15 4 Q17 19 0 19 Q-17 19 -15 4Z" fill="#F07A97"/><path d="M-9 -26 H9 V-19 H-9Z" fill="#B98558"/><path d="M0 16 C-9 10 -6 4 0 8 C6 4 9 10 0 16Z" fill="#fff"/>'
            );
          return n;
        })
      );
    }
    this.b = new Boneco(this.L.pedras, this.state.h);
    this.b.x = X0;
    this.b.y = 600;
    this.b.esc = 1.12;
    this.pos = { x: X0, y: 600, i: 0 };
    this.salvo = this.pos;
    this.placas();
    this.cam = X0 - 330;
  }
  desenhoPedra(n) {
    const ag = '<ellipse class="anel" cy="14" rx="74" ry="17" fill="#fff" opacity=".35"/>',
      t = n.tipo;
    if (t === 'lirio')
      return (
        ag +
        '<path d="M0 2 L66 -8 A68 22 0 1 0 60 14Z" fill="#6CC58A"/><path d="M0 2 L-50 -4 M0 2 L-30 18 M0 2 L18 21 M0 2 L-10 -17" stroke="#4FA873" stroke-width="3" stroke-linecap="round"/><g transform="translate(-54 -8)"><path d="M0 0 C-12 -4 -12 -14 -8 -16 C-2 -12 0 -4 0 0 C-6 -8 -5 -18 0 -20 C5 -18 6 -8 0 0 C0 -4 2 -12 8 -16 C12 -14 12 -4 0 0Z" fill="#F9A8C2"/></g>'
      );
    if (t === 'tartaruga')
      return (
        ag +
        '<path d="M62 6 Q84 -14 94 -2 Q98 12 72 14Z" fill="#9BD898"/><circle cx="87" cy="0" r="3" fill="#1F3326"/><path d="M-60 12 q-16 8 -20 0 M46 16 q12 10 20 4" stroke="#8CCF8C" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M-66 12 C-62 -24 58 -26 68 12 Q0 26 -66 12Z" fill="#5DBB88"/><path d="M-20 -12 L14 -14 L28 2 L8 14 L-22 12 L-34 0Z" fill="#7CCB9F" stroke="#43A072" stroke-width="3" stroke-linejoin="round"/>'
      );
    if (t === 'tronco')
      return (
        ag +
        '<path d="M-84 -12 H78 Q92 2 78 18 H-84 Q-96 4 -84 -12Z" fill="#C08E60"/><ellipse cx="80" cy="3" rx="11" ry="15" fill="#E7C598"/><ellipse cx="80" cy="3" rx="5" ry="8" fill="none" stroke="#B98558" stroke-width="2.500"/><path d="M-70 -2 H-20 M-50 8 H30 M10 -4 H56" stroke="#A5714A" stroke-width="3" stroke-linecap="round"/><path d="M-60 -10 V-92" stroke="#8F6340" stroke-width="6" stroke-linecap="round"/><path class="flamula" d="M-60 -92 L-14 -78 L-60 -62Z" fill="#F2B84B"/>'
      );
    const w = 62 + semente(n.i + 11) * 12,
      c = ['#C9CCD6', '#D3CDC4', '#BFCBD0'][n.i % 3];
    return (
      ag +
      '<path d="M-' +
      w +
      ' 10 C-' +
      (w - 4) +
      ' -14 -30 -22 0 -20 C34 -20 ' +
      (w - 6) +
      ' -10 ' +
      w +
      ' 10 Q' +
      w * 0.5 +
      ' 26 0 24 Q-' +
      w * 0.6 +
      ' 24 -' +
      w +
      ' 10Z" fill="' +
      c +
      '"/><path d="M-' +
      (w - 14) +
      ' -2 C-34 -16 14 -20 ' +
      (w - 22) +
      ' -8" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/><path d="M' +
      (w - 34) +
      ' 14 q12 -4 22 -8" stroke="#9BA3B0" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      (n.i % 2 ? '<path d="M-' + (w - 8) + ' 8 q10 -16 26 -10 q-6 10 -26 10Z" fill="#7CC796"/>' : '')
    );
  }
  // Palavras do nível da criança. Com poucas letras, viram grupinhos como "jf" e "dkd"
  palavra(longa, fora) {
    const N = this.N,
      m = Math.round(4 + N.forca * 3 + this.passo / 7);
    let P = N.n >= 26 ? CURTAS.concat(LONGAS, N.palavras) : N.palavras;
    if (P.length < 10) {
      const L = (N.letras.length < 4 ? 'fjdk' : N.letras).split('');
      P = L.flatMap(a => L.filter(b => b !== a).flatMap(b => (longa ? [a + b + a + b, a + a + b + b] : [a + b, a + b + a])));
    } else P = P.filter(x => (longa ? x.length > m && x.length < m + 4 : x.length <= m));
    const livres = P.filter(x => !fora.includes(x[0])),
      B = livres.filter(x => !this.usadas.includes(x)),
      w = sorte(B.length ? B : livres.length ? livres : P);
    this.usadas = this.usadas.concat(w).slice(-30);
    return w;
  }
  placas() {
    this.L.placas.innerHTML = '';
    this.op = [];
    this.digit = '';
    this.sel = null;
    const prox = this.nos[this.passo];
    if (!prox) {
      this.op = [
        {
          no: { x: this.xf - 10, y: 604, i: TOTAL + 1, fim: true, af: 0 },
          w: [...'pular'].every(c => this.N.letras.includes(c)) ? 'pular' : this.palavra(true, [])
        }
      ];
    } else {
      const f = [];
      this.op = prox.map(no => {
        const w = this.palavra(no.pocao, f);
        f.push(w[0]);
        return { no, w };
      });
    }
    this.op.forEach(o => {
      const lw = o.w.length * 21 + 40;
      o.lw = lw;
      o.g = grupo(
        this.L.placas,
        '<g class="surge"><path d="M-9 26 L0 40 L9 26Z" fill="#fff"/><rect x="' +
          -lw / 2 +
          '" y="-26" width="' +
          lw +
          '" height="54" rx="18" fill="#fff"/><rect x="' +
          -lw / 2 +
          '" y="-26" width="' +
          lw +
          '" height="54" rx="18" fill="none" stroke="' +
          (o.no.pocao ? '#F07A97' : '#1C6B45') +
          '" stroke-opacity=".28" stroke-width="2.500"/></g>'
      );
      o.tx = cria(o.g, 'text', { 'text-anchor': 'middle', y: 12, class: 'palavra-j' });
      o.sp = o.w.split('').map(c => cria(o.tx, 'tspan', {}, c));
    });
    this.pinta();
  }
  pinta() {
    this.op.forEach(o => {
      const n = this.sel === o ? this.digit.length : 0;
      o.sp.forEach((s, i) => s.setAttribute('class', i < n ? 'feita' : i === n && (!this.sel || this.sel === o) ? 'vez' : ''));
      o.g.setAttribute('opacity', this.sel && this.sel !== o ? 0.35 : 1);
    });
    this.setState({ prox: this.sel ? this.sel.w[this.digit.length] || '' : this.op.length === 1 ? this.op[0].w[0] : '' });
  }
  letra(c) {
    if (this.acabou || this.caiu || c === ' ') return;
    const o = this.sel || this.op.find(x => x.w[0] === c),
      quer = this.sel ? this.sel.w[this.digit.length] : '';
    if (o && (!this.sel || quer === c)) {
      this.sel = o;
      this.digit += c;
      this.acerta();
      if (this.digit === o.w) {
        this.fila.push(o.no);
        if (o.no.fim) this.acabou = true;
        this.passo++;
        this.setState({ prog: this.passo / (TOTAL + 1) });
        if (!o.no.fim) this.placas();
        else {
          this.L.placas.innerHTML = '';
          this.setState({ prox: '' });
        }
      } else this.pinta();
      return;
    }
    this.susto = 0.75;
    const v = this.fere(Math.round(9 + this.N.forca * 8));
    this.op.forEach(x => {
      x.treme = 0.35;
    });
    this.gota(this.b.x, this.b.y, 5);
    if (v <= 0) {
      this.caiu = 0.001;
      this.fila = [];
      this.fala('Tchibum!');
    }
  }
  gota(x, y, n) {
    for (let i = 0; i < n; i++)
      this.solta(
        this.L.pedras,
        'circle',
        { r: 3 + Math.random() * 5, fill: '#E4F8FC' },
        { x: x + (Math.random() - 0.5) * 70, y: y + 8, vx: (Math.random() - 0.5) * 220, vy: -140 - Math.random() * 170, g: 620, dur: 0.75 }
      );
  }
  quadro(dt) {
    const b = this.b,
      T = this.T,
      amb = !this.leve;
    if (this.caiu) {
      this.caiu += dt;
      const u = this.caiu;
      b.rosto = u < 1.5 ? 'susto' : 'feliz';
      if (u < 0.5) {
        b.balanca();
        b.alt = -u * 90;
      } else {
        b.alvo({ hy: 30, lean: -0.1, cab: 0.1, ax: 30, ay: 20, bx: -28, by: 22, ex: 26, ey: -6, dx: 36, dy: -4 }, 14);
        b.alt = -44 + Math.sin(T * 5) * 3;
      }
      if (u - dt < 0.3 && u >= 0.3) {
        toca('agua');
        this.gota(b.x, b.y + 20, 22);
      }
      if (u > 2.1) {
        this.caiu = 0;
        const s = this.salvo;
        this.passo = s.i;
        this.pos = s;
        b.x = s.x;
        b.y = s.y - (s.i ? 12 : 0);
        b.alt = 60;
        this.salto = null;
        this.queda = 0.25;
        this.vida = 60;
        this.setState({ vida: 60, prog: s.i / (TOTAL + 1) });
        this.fala('Vamos de novo daqui!');
        this.placas();
      }
    } else if (this.salto) {
      const s = this.salto,
        vel = this.leve ? 3 : 1 + this.fila.length * 0.8;
      s.t += dt * vel;
      const A = 0.13,
        V = 0.46,
        u = limita((s.t - A) / V, 0, 1);
      if (s.t < A) b.agacha();
      else if (u < 1) {
        b.x = mistura(s.de.x, s.no.x, u);
        b.y = mistura(s.dy, s.py, u);
        b.alt = Math.sin(u * Math.PI) * 104;
        b.voa(u);
        b.rosto = 'feliz';
      } else {
        if (!s.ok) {
          s.ok = true;
          b.x = s.no.x;
          b.y = s.py;
          b.alt = 0;
          s.no.vaf = 120;
          this.pos = s.no;
          toca('gota');
          if (!s.no.fim) this.gota(s.no.x, s.no.y + 8, 9);
          this.onda1(s.no);
          if (s.no.bandeira) {
            this.salvo = s.no;
            toca('sequencia');
            this.fala('Lugar seguro!');
            this.estrelinhas(this.L.pedras, s.no.x - 60, s.no.y - 80, 9, ['#F2B84B', '#FFE08A', '#F9A8C2']);
          }
          if (s.no.pocao && s.no.poc) {
            s.no.poc.remove();
            s.no.poc = null;
            this.cura(35);
            this.estrelinhas(this.L.pedras, s.no.x, s.no.y - 90, 14, ['#F07A97', '#FBC4D2', '#fff']);
            this.fala('Mais vida!');
          }
        }
        b.pousa();
        if (s.t > A + V + 0.13 || this.fila.length) {
          this.salto = null;
          if (s.no.fim) {
            this.chegou = true;
            this.encerra(this.state.erros ? 'Você atravessou o rio!' : 'Travessia perfeita!');
          }
        }
      }
    } else if (this.fila.length) {
      const no = this.fila.shift(),
        topo = no.fim ? 0 : no.tipo === 'lirio' ? 0 : no.tipo === 'tronco' ? 10 : 15;
      toca('pula');
      this.salto = { t: 0, de: { x: b.x }, dy: b.y, no, py: no.y - topo };
    } else if (this.state.fase === 'fim' && this.chegou) {
      b.festeja();
      b.rosto = 'feliz';
    } else {
      b.alt = Math.max(0, b.alt - dt * 260);
      if (this.susto > 0) {
        this.susto -= dt;
        b.balanca();
        b.rosto = 'susto';
      } else {
        b.parado();
        if (b.rosto === 'susto' || (b.rosto === 'feliz' && this.state.fase === 'jogo')) b.rosto = 'sorri';
      }
    }
    if (this.state.fase !== 'fim') this.chegou = false;
    this.nos.forEach(L =>
      L.forEach(n => {
        n.vaf += (-n.af * 130 - n.vaf * 9) * dt;
        n.af += n.vaf * dt;
        const sob = (n.tipo === 'pedra' ? 0.25 : 1) * (n.af * 0.9 + (amb ? Math.sin(T * 1.6 + n.i) * (n.tipo === 'pedra' ? 0 : 2.4) : 0));
        n.g.setAttribute('transform', 'translate(' + n.x + ' ' + r1(n.y + sob) + ')');
        if (n === this.pos && !this.salto && !this.caiu) b.y = n.y + sob - (n.tipo === 'lirio' ? 0 : n.tipo === 'tronco' ? 10 : 15);
        if (n.poc) n.poc.setAttribute('transform', 'translate(' + (n.x + 44) + ' ' + r1(n.y - 48 + Math.sin(T * 2.4) * 6) + ')');
      })
    );
    b.desenha(dt);
    const alvoC = limita(b.x - 400, X0 - 330, this.xf - 800);
    this.cam += (alvoC - this.cam) * (this.leve ? 1 : 1 - Math.exp(-3.6 * dt));
    const c = this.cam,
      mv = (g, f, dx) => g.setAttribute('transform', 'translate(' + r1(-c * f + (dx || 0)) + ' 0)');
    mv(this.L.nuvens, 0.06, amb ? ((T * 5) % 300) - 100 : 0);
    mv(this.L.montes, 0.14);
    mv(this.L.mata, 0.42);
    mv(this.L.margem, 0.72);
    mv(this.L.rio, 1);
    mv(this.L.placas, 1);
    mv(this.L.frente, 1.32);
    this.op.forEach(o => {
      o.treme = Math.max(0, (o.treme || 0) - dt);
      o.g.setAttribute(
        'transform',
        'translate(' +
          r1(o.no.x + (o.treme ? Math.sin(o.treme * 60) * 7 : 0)) +
          ' ' +
          r1(o.no.y - (o.no.pocao ? 128 : o.no.y > 650 ? 62 : 96) + (amb ? Math.sin(T * 2 + o.no.x) * 3 : 0)) +
          ')'
      );
    });
    if (amb) {
      this.brilho.forEach(q => {
        q.x += dt * 16;
        poe(q.e, {
          transform: 'translate(' + r1(q.x) + ' ' + r1(q.y) + ')',
          opacity: r1((0.28 + 0.3 * Math.sin(T * 1.7 + q.f)) * 100) / 100
        });
      });
      this.bichos.forEach(q => {
        if (q.k === 'borb')
          q.e.setAttribute(
            'transform',
            'translate(' +
              r1(q.x + Math.sin(T * 0.7 + q.f) * 60) +
              ' ' +
              r1(q.y + Math.sin(T * 1.9 + q.f) * 20) +
              ') rotate(' +
              r1(Math.sin(T + q.f) * 14) +
              ')'
          );
        else
          q.e.setAttribute(
            'transform',
            'translate(' + r1(q.x + ((T * 14 + q.f * 40) % 400)) + ' ' + r1(q.y + Math.sin(T * 2 + q.f) * 2) + ')'
          );
      });
      this.peixes -= dt;
      if (this.peixes < 0) {
        this.peixes = 2.4 + Math.random() * 3;
        const x = c + 500 + Math.random() * 700;
        this.solta(
          this.L.fundo,
          'path',
          { d: 'M-20 0 Q0 -16 20 0 Q0 16 -20 0 L-34 -11 V11Z', fill: sorte(['#F2B84B', '#F58FA9', '#7FB2EE']) },
          { x, y: 520, vx: 110, vy: -250, g: 520, dur: 1, giro: 80, r: -40 }
        );
        this.onda1({ x, y: 508 });
      }
    }
  }
  onda1(n) {
    for (let i = 0; i < 2; i++)
      this.solta(
        this.L.fundo,
        'ellipse',
        { rx: 44, ry: 10, fill: 'none', stroke: '#fff', 'stroke-width': 4 },
        { x: n.x, y: n.y + 14, cresce: 1.3 + i, dur: 0.9 + i * 0.3, op: 0.8 }
      );
  }
  renderVals() {
    return this.valsJogo({
      nome: 'Pedras do rio',
      regra: 'Digite a palavra para pular até a próxima pedra. Do outro lado, o Caramelo espera por você.',
      regra2: 'Errar gasta vida. A poção rosa devolve, mas a palavra dela é mais comprida.'
    });
  }
}
