import { cria, grupo, suave, r1, sorte, semente, Boneco } from '../nucleo/desenho.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca, degrau } from '../nucleo/som.js';

const JOGO = 'vagalumes';
export default class JogoVagalumes extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    // No começo, as sete teclas da fileira do meio; depois, sete letras sorteadas entre as conhecidas
    const { n, forca, letras } = this.N,
      base = ['a', 's', 'd', 'f', 'j', 'k', 'l'];
    if (n < 18) {
      this.let = base;
      this.faceis = ['d', 'f', 'j', 'k'];
    } else {
      const L = letras.split('').sort(() => Math.random() - 0.5);
      this.let = L.slice(0, 7);
      this.faceis = this.let.slice(1, 5);
    }
    if (n < 8) this.let = ['d', 'f', 'j', 'k'];
    this.rodadas = forca < 0.4 ? [2, 2, 3, 3, 3, 4, 4, 4] : forca < 0.8 ? [2, 3, 3, 4, 4, 4, 5, 5] : [3, 3, 4, 4, 5, 5, 5, 6];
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
    return 'lilas';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      '<linearGradient id="' +
      id +
      'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F3A78"/><stop offset=".6" stop-color="#5A62A8"/><stop offset="1" stop-color="#8E86C2"/></linearGradient><radialGradient id="' +
      id +
      'l"><stop offset="0" stop-color="#FFF6B8" stop-opacity=".95"/><stop offset=".35" stop-color="#FFE77A" stop-opacity=".5"/><stop offset="1" stop-color="#FFE77A" stop-opacity="0"/></radialGradient>';
    let h = '<rect width="1280" height="760" fill="url(#' + id + 'c)"/>';
    for (let i = 0; i < 60; i++)
      h +=
        '<circle class="cintilaj" style="animation-delay:-' +
        Math.round(semente(i) * 3000) +
        'ms" cx="' +
        r1(semente(i) * 1280) +
        '" cy="' +
        r1(semente(i + 99) * 420) +
        '" r="' +
        r1(1 + semente(i + 50) * 1.8) +
        '" fill="#fff"/>';
    h +=
      '<circle cx="1060" cy="150" r="62" fill="#FFF6DC"/><circle cx="1042" cy="136" r="10" fill="#EFE3BF"/><circle cx="1080" cy="166" r="14" fill="#EFE3BF"/><path d="M-20 520 C160 430 330 470 520 500 C760 420 980 440 1300 500 V780 H-20Z" fill="#4A5592"/>';
    for (let i = 0; i < 17; i++) {
      const x = i * 82 - 10,
        a = 120 + semente(i + 3) * 110;
      h +=
        '<g transform="translate(' +
        r1(x) +
        ' 600)"><path d="M0 20 V-' +
        r1(a * 0.5) +
        '" stroke="#38406F" stroke-width="13"/><path d="M-52 0 L0 -' +
        r1(a) +
        ' L52 0Z M-44 -' +
        r1(a * 0.36) +
        ' L0 -' +
        r1(a * 1.3) +
        ' L44 -' +
        r1(a * 0.36) +
        'Z" fill="' +
        ['#46508C', '#3F4980'][i % 2] +
        '"/></g>';
    }
    h +=
      '<g><path d="M1300 330 C1200 330 1130 350 1080 348" fill="none" stroke="#5E4B66" stroke-width="18" stroke-linecap="round"/><g class="coruja"><path d="M1106 338 C1096 268 1184 268 1174 338Z" fill="#A98CC0"/><path d="M1108 290 L1104 262 L1126 278Z M1172 290 L1176 262 L1154 278Z" fill="#A98CC0"/><circle cx="1126" cy="298" r="15" fill="#fff"/><circle cx="1154" cy="298" r="15" fill="#fff"/><g class="piscaj"><circle cx="1126" cy="299" r="7" fill="#2B2440"/><circle cx="1154" cy="299" r="7" fill="#2B2440"/></g><path d="M1135 306 L1140 316 L1145 306Z" fill="#F2B84B"/><path d="M1120 326 q8 6 16 0 q8 6 16 0" fill="none" stroke="#7F659A" stroke-width="4" stroke-linecap="round"/></g></g>';
    h +=
      '<path d="M-20 640 C260 590 460 610 640 616 C860 600 1060 600 1300 640 V780 H-20Z" fill="#39497A"/><path d="M-20 690 C300 650 560 670 760 664 C960 660 1140 660 1300 690 V780 H-20Z" fill="#2F3E69"/>';
    grupo(S, h);
    this.vg = this.let.map((l, i) => {
      const x = 230 + i * 122,
        y = 330 + Math.sin(i * 1.4) * 62 + (i % 2 ? 40 : -10),
        g = grupo(
          S,
          '<circle class="luz-v" r="96" fill="url(#' +
            id +
            'l)" opacity=".12"/><g class="asa-v"><ellipse cx="-13" cy="-17" rx="9" ry="19" transform="rotate(-32 -13 -17)" fill="#DDE6FF" opacity=".75"/><ellipse cx="13" cy="-17" rx="9" ry="19" transform="rotate(32 13 -17)" fill="#DDE6FF" opacity=".75"/></g><ellipse class="corpo-v" cy="7" rx="17" ry="20" fill="#C9B45A"/><circle cy="-13" r="12" fill="#5A4A5E"/><circle cx="-4" cy="-14" r="2.600" fill="#fff"/><circle cx="5" cy="-14" r="2.600" fill="#fff"/><path d="M-5 -23 q-3 -9 -9 -10 M5 -23 q3 -9 9 -10" fill="none" stroke="#5A4A5E" stroke-width="3" stroke-linecap="round"/><g transform="translate(0 62)"><rect x="-24" y="-22" width="48" height="46" rx="13" fill="#fff" opacity=".94"/><text class="letra-b escura" text-anchor="middle" y="13">' +
            l.toUpperCase() +
            '</text></g>'
        );
      return { l, x, y, g, luz: g.querySelector('.luz-v'), corpo: g.querySelector('.corpo-v'), a: 0.12, brilho: 0, ve: 1 };
    });
    this.ar = cria(S, 'g');
    this.b = new Boneco(cria(S, 'g'), this.state.h);
    this.b.esc = 1.15;
    this.b.x = 640;
    this.b.y = 716;
    this.b.item.innerHTML =
      '<path d="M0 0 V14" stroke="#C98A12" stroke-width="3"/><circle cy="26" r="34" fill="url(#' +
      id +
      'l)"/><rect x="-10" y="14" width="20" height="24" rx="6" fill="#FFF0B0" stroke="#C98A12" stroke-width="3"/>';
    this.zera();
  }
  zera() {
    this.temNotas = true;
    this.r = 0;
    this.pista = 0;
    this.modo = 'espera';
    this.tt = 0.8;
    this.feliz = 0;
    this.susto = 0;
    this.novaSeq();
  }
  usa() {
    return this.r < 4 ? this.faceis : this.let;
  }
  novaSeq() {
    this.pista = 0;
    const n = this.rodadas[this.r] || 4,
      s = [];
    while (s.length < n) {
      const l = sorte(this.usa());
      if (l !== s[s.length - 1]) s.push(l);
    }
    this.seq = s;
    this.mostrar(1);
  }
  mostrar(d) {
    this.modo = 'mostra';
    this.k = -1;
    this.tt = d;
    this.pos = 0;
    if (this.state.prox) this.setState({ prox: '' });
  }
  acende(l) {
    const v = this.vg.find(x => x.l === l);
    if (v) {
      // Cada vaga-lume tem a sua nota: dá para lembrar a sequência também de ouvido
      if (this.state.fase === 'jogo') toca('luz', { tom: degrau(this.vg.indexOf(v)) });
      v.brilho = 1;
      for (let i = 0; i < 5; i++)
        this.solta(
          this.ar,
          'circle',
          { r: 3, fill: '#FFF0A0' },
          { x: v.x, y: v.y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, dur: 0.7 }
        );
    }
  }
  letra(c) {
    if (c === ' ' && this.modo === 'vez') {
      this.mostrar(0.3);
      return;
    }
    if (this.modo !== 'vez' || c === ' ') return;
    if (c === this.seq[this.pos]) {
      this.acende(c);
      this.acerta();
      this.pos++;
      if (this.pos === this.seq.length) {
        this.r++;
        toca('sequencia', { daqui: 0.3 });
        this.feliz = 1;
        this.setState({ prog: this.r / this.rodadas.length });
        if (this.r % 2 === 0 && this.r < this.rodadas.length) {
          this.cura(25);
          this.fala('Pó de estrela: mais vida!');
          this.estrelinhas(this.ar, this.b.x, this.b.y - 200, 14, ['#FFE77A', '#fff', '#F9A8C2']);
        } else this.fala(sorte(['Que memória!', 'Isso!', 'Brilhou!']));
        if (this.r >= this.rodadas.length) {
          this.modo = 'fim';
          this.encerra('A noite ficou iluminada!');
        } else {
          this.modo = 'pausa';
          this.tt = 1.2;
        }
      }
      return;
    }
    this.susto = 0.8;
    this.pista++;
    if (this.fere(20) <= 0) {
      this.modo = 'fim';
      this.encerra('As luzes se apagaram', true);
      return;
    }
    this.fala(this.pista > 1 ? 'Siga a luz fraquinha' : 'Olhe de novo');
    this.mostrar(1);
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      b = this.b;
    this.tt -= dt;
    if (F === 'jogo') {
      if (this.modo === 'mostra' && this.tt < 0) {
        this.k++;
        if (this.k < this.seq.length) {
          this.acende(this.seq[this.k]);
          this.tt = Math.max(0.78, 1 - this.r * 0.03) - this.N.forca * 0.18;
        } else {
          this.modo = 'vez';
          this.pos = 0;
          this.fala('Sua vez!');
        }
      } else if (this.modo === 'pausa' && this.tt < 0) this.novaSeq();
    } else if (F === 'inicio' && this.tt < 0) {
      this.tt = 0.9;
      this.acende(sorte(this.faceis));
    }
    const perdeu = this.state.perdeu,
      ajuda = F === 'jogo' && this.modo === 'vez' && this.pista > 1 ? this.seq[this.pos] : '';
    this.vg.forEach((v, i) => {
      v.brilho = Math.max(0, v.brilho - dt * (this.modo === 'mostra' ? 1.9 : 2.4));
      if (F === 'fim') v.brilho = perdeu ? 0 : 0.6 + Math.sin(T * 5 + i) * 0.4;
      else if (v.l === ajuda) v.brilho = Math.max(v.brilho, this.leve ? 0.34 : 0.3 + Math.sin(T * 5) * 0.1);
      const mostra = F === 'fim' || this.usa().includes(v.l) ? 1 : 0;
      v.ve += (mostra - v.ve) * (this.leve ? 1 : Math.min(1, dt * 4));
      v.g.setAttribute('opacity', r1(v.ve * (perdeu && F === 'fim' ? 0.45 : 1) * 100) / 100);
      const k = suave(v.brilho);
      v.luz.setAttribute('opacity', r1((0.12 + k * 0.88) * 100) / 100);
      v.luz.setAttribute('transform', 'scale(' + r1((1 + k * 0.35) * 100) / 100 + ')');
      v.corpo.setAttribute('fill', k > 0.3 ? '#FFEE8A' : '#C9B45A');
      const s = this.leve ? 0 : 1;
      v.g.setAttribute(
        'transform',
        'translate(' +
          r1(v.x + Math.sin(T * 1.1 + i) * 9 * s) +
          ' ' +
          r1(v.y + Math.sin(T * 1.7 + i * 2) * 11 * s) +
          ') scale(' +
          r1((1 + k * 0.16) * 100) / 100 +
          ')'
      );
    });
    this.susto = Math.max(0, this.susto - dt);
    this.feliz = Math.max(0, this.feliz - dt);
    if (F === 'fim' && perdeu) {
      b.alt = 0;
      b.parado();
      b.alvo({ cab: 0.3 });
      b.rosto = 'foco';
    } else if (F === 'fim' || this.feliz) {
      b.festeja();
      b.rosto = 'feliz';
    } else if (this.susto) {
      b.alt = 0;
      b.balanca();
      b.rosto = 'susto';
    } else {
      b.alt = 0;
      b.parado();
      const v = this.modo === 'mostra' && this.seq[this.k] ? this.vg.find(x => x.l === this.seq[this.k]) : null;
      b.alvo({ cab: -0.24, bx: 30, by: -8, lean: v ? (v.x - b.x) / 5200 : 0 });
      if (v) b.vira = 1;
      b.rosto = this.modo === 'mostra' ? 'foco' : 'sorri';
    }
    b.desenha(dt);
  }
  renderVals() {
    return this.valsJogo({
      nome: 'Noite dos vaga-lumes',
      regra: 'Veja a ordem em que os vaga-lumes piscam. Depois repita as letras na mesma ordem.',
      regra2: 'Esqueceu? Aperte espaço para ver de novo, sem perder vida. Se a vida acabar, as luzes se apagam.'
    });
  }
}
