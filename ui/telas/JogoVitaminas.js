import { BICHOS } from '../nucleo/bichos.js';
import { cria, grupo, mistura, limita, suave, r1, sorte } from '../nucleo/desenho.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

const JOGO = 'vitaminas';
const FRUTAS = {
  banana: [
    '#FFE08A',
    '<path d="M-26 -14 C-22 14 4 26 28 12 C22 30 -26 32 -34 -10Z" fill="#FFD45E"/><path d="M-32 -10 l-2 -9 7 -1 1 8Z" fill="#A5714A"/>'
  ],
  manga: [
    '#FFC266',
    '<path d="M-24 6 C-26 -18 0 -28 18 -18 C34 -6 26 22 4 26 C-12 28 -22 20 -24 6Z" fill="#FFB347"/><path d="M8 -20 C26 -14 28 10 16 20 C30 8 30 -12 8 -20Z" fill="#F58A6B"/><path d="M4 -22 q4 -12 16 -12 q-2 12 -16 12Z" fill="#63BE86"/>'
  ],
  uva: [
    '#B9A0EE',
    '<g fill="#9C82DE"><circle cx="-14" cy="-8" r="10"/><circle cx="4" cy="-10" r="10"/><circle cx="18" cy="-4" r="9"/><circle cx="-6" cy="7" r="10"/><circle cx="11" cy="9" r="10"/><circle cx="2" cy="22" r="9"/></g><g fill="#C9B9F5"><circle cx="-17" cy="-11" r="3"/><circle cx="1" cy="-13" r="3"/><circle cx="-9" cy="4" r="3"/></g><path d="M4 -18 v-12" stroke="#A5714A" stroke-width="4" stroke-linecap="round"/>'
  ],
  coco: [
    '#FBF3E4',
    '<circle r="25" fill="#A5714A"/><circle cx="2" cy="1" r="19" fill="#FFFDF6"/><circle cx="3" cy="2" r="11" fill="#E8F3F6"/>'
  ],
  morango: [
    '#F9A0AE',
    '<path d="M0 28 C-26 12 -28 -14 -10 -16 Q0 -20 10 -16 C28 -14 26 12 0 28Z" fill="#F06A7E"/><g fill="#FFE08A"><circle cx="-9" cy="-3" r="2"/><circle cx="8" cy="-3" r="2"/><circle cx="0" cy="6" r="2"/><circle cx="-6" cy="14" r="2"/><circle cx="8" cy="12" r="2"/></g><path d="M-16 -16 L-6 -24 L0 -30 L6 -24 L16 -16 Q0 -8 -16 -16Z" fill="#63BE86"/>'
  ],
  caju: [
    '#FFB38A',
    '<path d="M-16 -20 C-28 0 -20 18 0 18 C20 18 28 0 16 -20 Q0 -28 -16 -20Z" fill="#F98C5C"/><path d="M-6 18 C-14 32 8 36 12 22 Q6 26 6 18Z" fill="#8F8579"/><path d="M-10 -14 q-6 8 -4 18" fill="none" stroke="#FFD0B5" stroke-width="4" stroke-linecap="round"/>'
  ],
  laranja: [
    '#FFC583',
    '<circle r="25" fill="#FFA94D"/><path d="M-14 -12 q6 -8 14 -8" fill="none" stroke="#FFD9A8" stroke-width="5" stroke-linecap="round"/><path d="M0 -24 q4 -12 18 -10 q-4 12 -18 10Z" fill="#63BE86"/>'
  ],
  abacate: [
    '#CFE59A',
    '<path d="M0 -30 C16 -28 14 -8 22 4 C32 26 -32 26 -22 4 C-14 -8 -16 -28 0 -30Z" fill="#6FA85A"/><path d="M0 -22 C10 -20 9 -4 15 6 C20 20 -20 20 -15 6 C-9 -4 -10 -20 0 -22Z" fill="#DDEFA8"/><circle cy="7" r="9" fill="#A5714A"/>'
  ],
  goiaba: [
    '#F9A9B8',
    '<circle r="25" fill="#A9D67C"/><circle r="19" fill="#F78FA3"/><g fill="#FFE3D0"><circle cx="-7" cy="-4" r="2.500"/><circle cx="6" cy="-6" r="2.500"/><circle cx="0" cy="6" r="2.500"/><circle cx="9" cy="5" r="2.500"/><circle cx="-9" cy="6" r="2.500"/></g>'
  ],
  melancia: [
    '#F9939B',
    '<path d="M-32 -10 A32 32 0 0 0 32 -10Z" fill="#5FB573"/><path d="M-26 -10 A26 26 0 0 0 26 -10Z" fill="#FDF6E3"/><path d="M-23 -10 A23 23 0 0 0 23 -10Z" fill="#F76C7C"/><g fill="#4A3A3A"><ellipse cx="-10" cy="-3" rx="2" ry="3"/><ellipse cx="0" cy="3" rx="2" ry="3"/><ellipse cx="10" cy="-3" rx="2" ry="3"/></g>'
  ]
};
const CLIENTES = [
    ['tito', 'Tito'],
    ['marina', 'Marina'],
    ['joca', 'Joca'],
    ['tito', 'Tito'],
    ['marina', 'Marina'],
    ['joca', 'Joca']
  ],
  GIROS = 6;
export default class JogoVitaminas extends Jogo {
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
    return 'n2';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      '<linearGradient id="' +
      id +
      'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE3CF"/><stop offset="1" stop-color="#FFF4E2"/></linearGradient><linearGradient id="' +
      id +
      'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE4F6"/><stop offset="1" stop-color="#E8F6E4"/></linearGradient><clipPath id="' +
      id +
      'j"><path d="M-50 -112 H50 L38 0 H-38Z"/></clipPath>';
    let h =
      '<rect width="1280" height="760" fill="url(#' +
      id +
      'c)"/><rect x="70" y="150" width="470" height="300" rx="22" fill="url(#' +
      id +
      'p)"/><circle cx="450" cy="210" r="26" fill="#FFE9A8"/><path d="M70 380 C160 320 260 340 330 370 C420 320 500 330 540 350 V430 Q540 450 518 450 H92 Q70 450 70 428Z" fill="#A9DBA8"/><path d="M160 390 v-60 M160 336 q-34 -22 -46 2 M160 336 q34 -22 46 2 M160 334 q-10 -36 -34 -28 M160 334 q10 -36 34 -28" fill="none" stroke="#5FAF6E" stroke-width="8" stroke-linecap="round"/><rect x="70" y="150" width="470" height="300" rx="22" fill="none" stroke="#fff" stroke-width="14"/><path d="M305 150 V450 M70 300 H540" stroke="#fff" stroke-width="9"/>';
    h += '<g>';
    for (let i = 0; i < 13; i++)
      h += '<path d="M' + i * 100 + ' 56 h100 v50 a50 34 0 0 1 -100 0Z" fill="' + (i % 2 ? '#FFFDF6' : '#F9A694') + '"/>';
    h += '<rect y="34" width="1280" height="26" fill="#EE8A76"/></g>';
    h +=
      '<g><rect x="640" y="210" width="330" height="14" rx="7" fill="#C99565"/><rect x="640" y="330" width="330" height="14" rx="7" fill="#C99565"/>';
    ['#F9A8C2', '#A9DBF2', '#FFE08A', '#BFE5C0', '#D5C8F7'].forEach((c, i) => {
      h +=
        '<rect x="' +
        (662 + i * 60) +
        '" y="168" width="38" height="42" rx="8" fill="' +
        c +
        '"/><rect x="' +
        (666 + i * 60) +
        '" y="160" width="30" height="10" rx="4" fill="#B98558"/>';
    });
    h +=
      '<path d="M676 330 q-10 -46 10 -58 q22 12 10 58Z" fill="#7CC796"/><rect x="664" y="312" width="44" height="20" rx="5" fill="#E89A72"/><path d="M880 330 v-44 h58 v44Z" fill="#fff"/><path d="M892 298 h34 M892 312 h22" stroke="#F2B84B" stroke-width="5" stroke-linecap="round"/></g>';
    grupo(S, h);
    this.cli = cria(S, 'g');
    this.cacau = grupo(
      S,
      '<ellipse cx="102" cy="150" rx="74" ry="70" fill="#B98457"/>' +
        BICHOS.cacau +
        '<path d="M62 142 Q104 160 146 140 L150 230 H56Z" fill="#fff"/><path d="M74 160 h58" stroke="#F9A694" stroke-width="6" stroke-linecap="round"/><path d="M84 58 Q84 30 112 32 Q124 16 142 32 Q164 34 156 60 Q120 48 84 58Z" fill="#fff"/><path d="M86 60 Q120 48 156 62" fill="none" stroke="#E3E8EE" stroke-width="5"/>'
    );
    grupo(
      S,
      '<path d="M0 560 H1280 V760 H0Z" fill="#E9B98A"/><path d="M0 548 H1280 V582 H0Z" fill="#F8D7B0"/>' +
        Array.from({ length: 9 }, (_, i) => '<path d="M' + (i * 150 + 40) + ' 600 V760" stroke="#D9A472" stroke-width="5"/>').join('')
    );
    this.copoG = cria(S, 'g');
    this.jarro = cria(S, 'g', { transform: 'translate(560 548)' });
    this.jarroI = grupo(
      this.jarro,
      '<path d="M-44 0 H44 L54 44 H-54Z" fill="#F07A97"/><circle cy="22" r="9" fill="#fff"/><g clip-path="url(#' +
        id +
        'j)"><rect class="liq" x="-60" y="0" width="120" height="130" fill="#FBC4D2"/></g><g class="dentro" clip-path="url(#' +
        id +
        'j)"></g><path d="M-50 -112 H50 L38 0 H-38Z" fill="#fff" opacity=".28"/><path d="M-50 -112 H50 L38 0 H-38Z" fill="none" stroke="#9CC4D4" stroke-width="5" stroke-linejoin="round"/><path d="M48 -92 q34 6 26 40 q-6 24 -30 22" fill="none" stroke="#9CC4D4" stroke-width="8" stroke-linecap="round"/><path d="M-32 -96 l6 74" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><rect x="-54" y="-126" width="108" height="16" rx="8" fill="#F07A97"/>'
    );
    this.liq = this.jarroI.querySelector('.liq');
    this.dentro = this.jarroI.querySelector('.dentro');
    this.pedido = cria(S, 'g');
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.n = 0;
    this.caem = [];
    this.cacauF = '';
    this.susto = 0;
    this.bate = 0;
    this.cli.innerHTML = '';
    this.copoG.innerHTML = '';
    this.quem = null;
    this.sai = null;
    this.novoPedido();
  }
  novoPedido() {
    // Só entram frutas que a criança já consegue escrever
    const F = Object.keys(FRUTAS),
      sabe = F.filter(f => [...f].every(c => this.N.letras.includes(c))),
      k = sabe.length > 5 ? sabe : F,
      nf = this.n < 2 && this.N.forca < 0.7 ? 2 : 3,
      L = [];
    while (L.length < nf) {
      const f = sorte(k);
      if (!L.includes(f) && !(this.ult || []).includes(f)) L.push(f);
    }
    this.ult = L;
    this.lista = L;
    this.i = 0;
    this.d = '';
    this.giro = 0;
    this.nivel = 0;
    this.dentro.innerHTML = '';
    this.copo = null;
    const [b] = CLIENTES[this.n % CLIENTES.length];
    this.quem = { b, x: 1420, g: grupo(this.cli, this.bicho(b)) };
    this.mostra(true);
  }
  bicho(b) {
    return b === 'joca'
      ? '<g transform="translate(-300 60) scale(1.9)"><path d="M184 230 Q184 172 226 170 Q268 172 268 230Z" fill="#7E9BD0"/><path d="M216 172 L226 190 L236 172Z" fill="#fff"/>' +
          BICHOS.joca +
          '</g>'
      : b === 'marina'
        ? '<g transform="translate(-10 226) scale(-1.7 1.7) translate(-150 0)">' + BICHOS.marina + '</g>'
        : '<g transform="translate(0 120) scale(-1.750 1.750) translate(-150 0)">' + BICHOS.tito + '</g>';
  }
  mostra(novo) {
    const w = 330;
    let h =
      '<g' +
      (novo ? ' class="surge"' : '') +
      '><path d="M' +
      (w - 70) +
      ' 128 L' +
      (w - 30) +
      ' 164 L' +
      (w - 28) +
      ' 120Z" fill="#fff"/><rect width="' +
      w +
      '" height="136" rx="26" fill="#fff"/>';
    const n = this.lista.length,
      q = w / (n + (n < 3 ? 0 : 0));
    this.lista.forEach((f, i) => {
      h +=
        '<g class="fr" transform="translate(' +
        r1(q * (i + 0.5)) +
        ' 52)" opacity="' +
        (i < this.i ? 0.3 : 1) +
        '">' +
        FRUTAS[f][1] +
        '</g>' +
        (i < this.i
          ? '<path d="M' +
            r1(q * (i + 0.5) - 12) +
            ' 52 l9 9 17 -20" fill="none" stroke="#2BA06A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
          : '');
    });
    this.pedido.innerHTML = h + '</g>';
    this.lista.forEach((f, i) => {
      const t = cria(this.pedido.firstChild, 'text', {
        x: r1(q * (i + 0.5)),
        y: 114,
        'text-anchor': 'middle',
        class: 'fruta-j' + (i < this.i ? ' pronta' : i > this.i ? ' espera' : '')
      });
      f.split('').forEach((c, j) =>
        cria(
          t,
          'tspan',
          { class: i < this.i || (i === this.i && j < this.d.length) ? 'feita' : i === this.i && j === this.d.length ? 'vez' : '' },
          c
        )
      );
    });
    this.setState({ prox: this.i < n ? this.lista[this.i][this.d.length] : this.giro < GIROS && !this.copo ? ' ' : '' });
  }
  letra(c) {
    if (this.sai || this.copo || !this.quem || this.quem.x > 1000) return;
    if (this.i < this.lista.length) {
      const f = this.lista[this.i];
      if (c === f[this.d.length]) {
        this.d += c;
        this.acerta();
        if (this.d === f) {
          this.caem.push({ f, g: grupo(this.ar, FRUTAS[f][1]), t: 0 });
          this.i++;
          this.d = '';
          if (this.i === this.lista.length) this.fala('Agora bata: aperte espaço!');
        }
        this.mostra();
        return;
      }
    } else if (c === ' ') {
      if (this.caem.length) return;
      this.giro++;
      toca('bate', { tom: this.giro * 0.7 });
      this.bate = 0.35;
      this.acerta();
      this.solta(
        this.ar,
        'circle',
        { r: 6, fill: this.cor2 || '#fff' },
        { x: 560 + (Math.random() - 0.5) * 60, y: 430, vx: (Math.random() - 0.5) * 160, vy: -180, g: 500, dur: 0.7 }
      );
      if (this.giro >= GIROS) {
        this.copo = {
          t: 0,
          g: grupo(
            this.copoG,
            '<path d="M-26 -74 H26 L19 0 H-19Z" fill="' +
              this.cor2 +
              '"/><path d="M-26 -74 H26 L19 0 H-19Z" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M6 -70 L20 -112 L36 -108" fill="none" stroke="#F07A97" stroke-width="6" stroke-linecap="round"/><g transform="translate(-24 -76) scale(.5)">' +
              FRUTAS[this.lista[0]][1] +
              '</g>'
          )
        };
      }
      this.mostra();
      return;
    }
    this.susto = 0.6;
    if (this.fere(Math.round(7 + this.N.forca * 7)) <= 0) {
      this.vida = 50;
      this.setState({ vida: 50 });
      this.fala('Calma! Respire e continue.');
    }
  }
  mistCor() {
    const c = this.lista.slice(0, Math.max(1, this.i)).map(f => FRUTAS[f][0]),
      n = [1, 3, 5].map(k => Math.round(c.reduce((a, x) => a + parseInt(x.slice(k, k + 2), 16), 0) / c.length));
    return '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve;
    this.susto = Math.max(0, this.susto - dt);
    this.bate = Math.max(0, this.bate - dt);
    const br = lv ? 0 : Math.sin(T * 2) * 3,
      al = F === 'fim' ? Math.abs(Math.sin(T * 5)) * 22 : 0;
    this.cacau.setAttribute(
      'transform',
      'translate(' + r1(250 + (this.susto ? Math.sin(T * 50) * 6 : 0)) + ' ' + r1(212 + br - al) + ') scale(1.600)'
    );
    const alvo = this.caem.length ? this.i - 1 : this.i;
    this.nivel +=
      ((alvo / Math.max(1, this.lista.length)) * (this.copo && this.copo.t > 0.35 ? 0 : 82) - this.nivel) * (1 - Math.exp(-7 * dt));
    this.liq.setAttribute('y', r1(-this.nivel));
    this.cor2 = this.mistCor();
    this.liq.setAttribute('fill', this.cor2);
    this.dentro.setAttribute('opacity', this.giro ? Math.max(0, 1 - this.giro / 4) : 1);
    this.jarroI.setAttribute(
      'transform',
      this.bate
        ? 'translate(' + r1(Math.sin(T * 70) * 5) + ' ' + r1(Math.cos(T * 60) * 3) + ') rotate(' + r1(Math.sin(T * 55) * 2.5) + ')'
        : ''
    );
    this.caem = this.caem.filter(c => {
      c.t += dt / (lv ? 0.1 : 0.55);
      const k = Math.min(1, c.t),
        x = mistura(740, 560, k),
        y = 250 + k * k * 220 - Math.sin(k * 3.14) * 120;
      c.g.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ') rotate(' + r1(k * 260) + ')');
      if (k >= 1) {
        c.g.remove();
        toca('ploc', { tom: this.i });
        grupo(this.dentro, FRUTAS[c.f][1], {
          transform: 'translate(' + ((this.i % 3) * 24 - 24) + ' ' + (-22 - this.i * 14) + ') scale(.8)'
        });
        this.bate = 0.15;
        for (let i = 0; i < 6; i++)
          this.solta(
            this.ar,
            'circle',
            { r: 5, fill: FRUTAS[c.f][0] },
            { x: 560, y: 440, vx: (Math.random() - 0.5) * 220, vy: -160 - Math.random() * 90, g: 560, dur: 0.6 }
          );
        return false;
      }
      return true;
    });
    if (this.quem) {
      const q = this.quem,
        al2 = this.sai ? 1500 : 880;
      q.x += (al2 - q.x) * (1 - Math.exp(-(lv ? 30 : this.sai ? 1.9 : 3.4) * dt));
      const pas = Math.abs(al2 - q.x) > 8 ? Math.abs(Math.sin(T * 9)) * 12 : this.sai ? 0 : br * 0.6,
        fel = this.feliz > 0 ? Math.abs(Math.sin(T * 9)) * 20 : 0;
      q.g.setAttribute('transform', 'translate(' + r1(q.x) + ' ' + r1(92 - pas - fel) + ')');
      const tr = this.susto > 0.25 ? (this.susto - 0.25) / 0.35 : 0;
      this.pedido.setAttribute('transform', 'translate(' + r1(q.x - 250 + (tr && !lv ? Math.sin(T * 48) * 9 * tr : 0)) + ' 150)');
      this.pedido.setAttribute('opacity', q.x < 960 && !this.sai && !this.copo ? 1 : 0);
    }
    this.feliz = Math.max(0, (this.feliz || 0) - dt);
    if (this.copo) {
      const c = this.copo;
      c.t += dt * (lv ? 3 : 1);
      const k = suave(limita((c.t - 0.45) / 0.6, 0, 1));
      c.g.setAttribute(
        'transform',
        'translate(' +
          r1(mistura(690, 890, k)) +
          ' ' +
          r1(562 - Math.sin(k * 3.14) * 60) +
          ') scale(' +
          r1(Math.min(1, c.t * 4) * 12) / 10 +
          ')'
      );
      if (c.t > 1.15 && !c.ok) {
        c.ok = true;
        this.feliz = 1.1;
        toca('sequencia');
        this.n++;
        this.setState({ prog: this.n / CLIENTES.length });
        this.fala(sorte(['Que delícia!', 'Geladinha!', 'Quero outra!']));
        this.estrelinhas(this.ar, 930, 330, 12, ['#F07A97', '#FFD45E', '#97DDB9']);
        if (this.n % 2 === 0 && this.vida < 100) {
          this.cura(25);
        }
      }
      if (c.t > 2.2) {
        c.g.remove();
        this.copo = null;
        this.sai = { t: 0 };
        if (this.n >= CLIENTES.length) {
          this.encerra('Todo mundo provou!');
        }
      }
    }
    if (this.sai && this.quem) {
      this.sai.t += dt;
      if (this.sai.t > (lv ? 0.2 : 1)) {
        this.quem.g.remove();
        this.quem = null;
        this.sai = null;
        if (F === 'jogo') this.novoPedido();
        else this.pedido.innerHTML = '';
      }
    }
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Vitaminas da Cacau',
      regra: 'Escreva o nome das frutas do pedido. Depois aperte espaço várias vezes para bater a vitamina.',
      regra2: 'Aqui não há pressa. Cada freguês feliz pode devolver um pouco de vida.'
    });
  }
}
