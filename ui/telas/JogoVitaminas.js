import { BICHOS } from '../nucleo/bichos.js';
import { cria, grupo, mistura, limita, suave, r1, sorte } from '../nucleo/desenho.js';
import { Jogo } from '../nucleo/jogo.js';
import { Bicho } from '../nucleo/elenco.js';
import { FRUTAS } from '../dados/frutas.js';
import { toca } from '../nucleo/som.js';

// Fregueses da lanchonete. A ordem é sorteada, e quem espera fica na fila, olhando
const FREGUESES = ['pitanga', 'bento', 'teo', 'lele', 'guara', 'nina', 'mimi', 'bia', 'duda', 'jaca', 'olivia', 'rita', 'espinho', 'joao'],
  PEDIDOS = 6,
  COPO = [742, 560];
const VIVAS = ['Que delícia!', 'Geladinha!', 'Quero outra!', 'Hum, docinha!', 'A melhor da mata!'];
export default class JogoVitaminas extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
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
    this.fila = cria(S, 'g');
    // A Tuca acompanha tudo da janela
    this.tuca = new Bicho(cria(S, 'g'), 'tuca', { esc: 0.86 });
    this.tuca.x = 142;
    this.tuca.y = 452;
    grupo(S, '<rect x="62" y="444" width="486" height="16" rx="8" fill="#fff"/>');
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
    this.trilhaF = cria(S, 'g');
    this.formigas = Array.from({ length: 6 }, (_, i) => ({
      x: -40 - i * 62,
      g: grupo(
        this.trilhaF,
        '<path class="pf" d="M-8 0 l-4 8 M0 0 v8 M8 0 l4 8" stroke="#5A3B2E" stroke-width="2.500" stroke-linecap="round"/><ellipse cx="-10" cy="-3" rx="8" ry="6" fill="#6B4636"/><circle cx="1" cy="-3" r="5" fill="#6B4636"/><circle cx="11" cy="-5" r="6.500" fill="#6B4636"/><circle cx="13" cy="-6" r="1.500" fill="#fff"/><path d="M13 -11 q3 -6 7 -6" fill="none" stroke="#5A3B2E" stroke-width="2" stroke-linecap="round"/>' +
          (i % 2
            ? '<rect x="-13" y="-21" width="15" height="12" rx="3" fill="#fff"/>'
            : '<path d="M-14 -10 q8 -16 18 -2Z" fill="#7CC796"/>')
      )
    }));
    // O Nico passa as frutas para o copo do liquidificador
    this.nico = new Bicho(cria(S, 'g'), 'nico', { esc: 0.98 });
    this.nico.x = 118;
    this.nico.y = 604;
    this.fio = cria(S, 'path', { fill: 'none', 'stroke-width': 13, 'stroke-linecap': 'round', opacity: 0 });
    this.copoG = cria(S, 'g');
    this.jarro = cria(S, 'g', { transform: 'translate(560 548)' });
    grupo(this.jarro, '<path d="M-44 0 H44 L54 44 H-54Z" fill="#F07A97"/><circle cy="22" r="9" fill="#fff"/>');
    this.jarroI = grupo(
      this.jarro,
      '<g clip-path="url(#' +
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
    this.bate = 0;
    this.segura = false;
    this.cli.innerHTML = '';
    this.fila.innerHTML = '';
    this.copoG.innerHTML = '';
    this.saindo = [];
    const L = FREGUESES.slice().sort(() => Math.random() - 0.5);
    this.espera = L.slice(0, PEDIDOS).map((id, i) => {
      const b = new Bicho(this.fila, id, { esc: 1.42 });
      b.x = 1300 + i * 170;
      b.y = 668;
      b.vira = -1;
      return b;
    });
    this.novoPedido();
  }
  novoPedido() {
    // Só entram frutas que a criança já consegue escrever; as compridas chegam com o nível
    const F = Object.keys(FRUTAS),
      sabe = F.filter(f => [...f].every(c => this.N.letras.includes(c)) && f.length <= 5 + this.N.forca * 8),
      k = sabe.length > 5 ? sabe : F.filter(f => f.length < 6),
      nf = this.n < 2 && this.N.forca < 0.7 ? 2 : 3,
      L = [];
    this.vistas = (this.vistas || []).slice(-Math.min(12, k.length - nf - 1));
    while (L.length < nf) {
      const f = sorte(k);
      if (!L.includes(f) && !this.vistas.includes(f)) L.push(f);
    }
    this.vistas.push(...L);
    this.lista = L;
    this.i = 0;
    this.d = '';
    this.mix = 0;
    this.nivel = 0;
    this.modo = 'pede';
    this.dentro.innerHTML = '';
    this.copoG.innerHTML = '';
    const b = this.espera.shift();
    this.cli.appendChild(b.g);
    this.quem = b;
    this.mostra(true);
  }
  mostra(novo) {
    const w = this.lista.reduce((a, f) => a + Math.max(120, f.length * 15.5 + 26), 0);
    let h =
        '<g' +
        (novo ? ' class="surge"' : '') +
        '><path d="M' +
        (w - 92) +
        ' 128 L' +
        (w - 46) +
        ' 166 L' +
        (w - 48) +
        ' 120Z" fill="#fff"/><rect width="' +
        w +
        '" height="136" rx="26" fill="#fff"/>',
      x = 0;
    const cx = this.lista.map(f => {
      const q = Math.max(120, f.length * 15.5 + 26);
      x += q;
      return x - q / 2;
    });
    this.larg = w;
    this.lista.forEach((f, i) => {
      h +=
        '<g transform="translate(' +
        r1(cx[i]) +
        ' 52)" opacity="' +
        (i < this.i ? 0.3 : 1) +
        '">' +
        FRUTAS[f][1] +
        '</g>' +
        (i < this.i
          ? '<path d="M' +
            r1(cx[i] - 12) +
            ' 52 l9 9 17 -20" fill="none" stroke="#2BA06A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
          : '');
    });
    this.pedido.innerHTML = h + '</g>';
    this.lista.forEach((f, i) => {
      const t = cria(this.pedido.firstChild, 'text', {
        x: r1(cx[i]),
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
    this.setState({ prox: this.modo === 'pede' ? this.lista[this.i][this.d.length] : this.modo === 'bate' ? ' ' : '' });
  }
  letra(c) {
    if (!this.quem || this.quem.x > 1010) return;
    if (this.modo === 'bate') {
      if (c === ' ') {
        // Um toque curto também anda um pouco: ninguém fica preso se não conseguir segurar
        if (!this.segura) this.mix += 0.12;
        this.segura = true;
      } else this.fala('Segure o espaço para bater');
      return;
    }
    if (this.modo !== 'pede') return;
    const f = this.lista[this.i];
    if (c === f[this.d.length]) {
      this.d += c;
      this.acerta();
      if (this.d === f) {
        this.caem.push({ f, g: grupo(this.ar, FRUTAS[f][1]), t: 0 });
        this.nico.gesto = 'aponta';
        this.nico.sente('feliz', 0.7);
        this.tuca.pula(0.5);
        this.i++;
        this.d = '';
        if (this.i === this.lista.length) {
          this.modo = 'bate';
          this.setState({ pede: 'Segure para bater a vitamina', barra: 0 });
        }
      }
      this.mostra();
      return;
    }
    this.quem.sente('susto', 0.7);
    this.nico.sente('susto', 0.6);
    this.susto = 0.6;
    if (this.fere(Math.round(7 + this.N.forca * 7)) <= 0) {
      this.vida = 50;
      this.setState({ vida: 50 });
      this.fala('Calma! Respire e continue.');
    }
  }
  largou(c) {
    if (c === ' ' || !c) this.segura = false;
  }
  mistCor() {
    const c = this.lista.slice(0, Math.max(1, this.i)).map(f => FRUTAS[f][0]),
      n = [1, 3, 5].map(k => Math.round(c.reduce((a, x) => a + parseInt(x.slice(k, k + 2), 16), 0) / c.length));
    return '#' + n.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  copo(nivel, extra = '') {
    const y = -72 * nivel;
    return (
      '<path d="M' +
      r1(-19 + (7 * y) / 74) +
      ' ' +
      r1(y) +
      ' H' +
      r1(19 - (7 * y) / 74) +
      ' L19 0 H-19Z" fill="' +
      this.cor2 +
      '"/><path d="M-26 -74 H26 L19 0 H-19Z" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
      extra
    );
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve,
      q = this.quem;
    this.susto = Math.max(0, (this.susto || 0) - dt);
    this.bate = Math.max(0, this.bate - dt);
    this.cor2 = this.mistCor();
    // Batendo: enquanto o espaço está apertado, o liquidificador trabalha
    if (this.modo === 'bate' && F === 'jogo') {
      if (this.segura && !this.caem.length) {
        this.mix += dt / 1.7;
        this.bate = 0.1;
        this.zum = (this.zum || 0) - dt;
        if (this.zum <= 0) {
          toca('bate', { tom: this.mix * 6 });
          this.zum = 0.26;
          this.solta(
            this.ar,
            'circle',
            { r: 6, fill: this.cor2 },
            { x: 560 + (Math.random() - 0.5) * 60, y: 430, vx: (Math.random() - 0.5) * 160, vy: -180, g: 500, dur: 0.7 }
          );
        }
      }
      const v = Math.min(1, Math.round(this.mix * 25) / 25);
      if (v !== this.state.barra) this.setState({ barra: v });
      if (this.mix >= 1 && !this.caem.length) {
        this.modo = 'serve';
        this.segura = false;
        this.ts = 0;
        this.acerta(3);
        toca('sequencia');
        this.setState({ pede: '', barra: 0, prox: '' });
        this.copoG.innerHTML = this.copo(0);
      }
    }
    const br = lv ? 0 : Math.sin(T * 2) * 3;
    this.cacau.setAttribute(
      'transform',
      'translate(' +
        r1(250 + (this.susto ? Math.sin(T * 50) * 6 : 0)) +
        ' ' +
        r1(212 + br - (F === 'fim' ? Math.abs(Math.sin(T * 5)) * 22 : 0)) +
        ') scale(1.600)'
    );
    // Servindo: o copo do liquidificador levanta, vira e enche o copo do freguês
    let jx = 0,
      jy = 0,
      jr = 0,
      fio = 0;
    if (this.modo === 'serve') {
      this.ts += dt * (lv ? 2 : 1);
      const a = suave(limita(this.ts / 0.45, 0, 1)),
        b = suave(limita((this.ts - 1.75) / 0.4, 0, 1)),
        m = a * (1 - b),
        cheio = limita((this.ts - 0.5) / 1.1, 0, 1);
      jx = m * 74;
      jy = m * -150;
      jr = m * 74;
      fio = this.ts > 0.45 && this.ts < 1.65 ? 1 : 0;
      this.nivel = 82 * (1 - cheio);
      this.copoG.innerHTML = this.copo(cheio, this.ts > 1.7 ? this.enfeite() : '');
      this.copoG.setAttribute('transform', 'translate(' + COPO + ')');
      if (fio && !this.jorrou) {
        this.jorrou = true;
        toca('agua', { vol: 0.5, tom: 5 });
      }
      if (this.ts > 2.15) {
        this.jorrou = false;
        this.modo = 'bebe';
        this.ts = 0;
        q.gesto = 'bebe';
        toca('ploc', { tom: 7 });
      }
    } else if (this.modo === 'pede' || this.modo === 'bate') {
      const alvo = this.caem.length ? this.i - 1 : this.i;
      this.nivel += ((alvo / Math.max(1, this.lista.length)) * 82 - this.nivel) * (1 - Math.exp(-7 * dt));
    }
    this.liq.setAttribute('y', r1(-this.nivel));
    this.liq.setAttribute('fill', this.cor2);
    this.dentro.setAttribute('opacity', this.modo === 'pede' ? 1 : r1(Math.max(0, 1 - this.mix * 1.8) * 10) / 10);
    this.jarroI.setAttribute(
      'transform',
      'translate(' +
        r1(jx + (this.bate ? Math.sin(T * 70) * 5 : 0)) +
        ' ' +
        r1(jy + (this.bate ? Math.cos(T * 60) * 3 : 0)) +
        ') rotate(' +
        r1(jr + (this.bate ? Math.sin(T * 55) * 2.5 : 0)) +
        ')'
    );
    this.fio.setAttribute('opacity', fio);
    if (fio) {
      this.fio.setAttribute('stroke', this.cor2);
      this.fio.setAttribute('d', 'M' + r1(747 + Math.sin(T * 30)) + ' 380 Q' + r1(745 + Math.sin(T * 22) * 2) + ' 450 742 548');
    }
    // Bebendo: o copo vai até a boca e esvazia
    if (this.modo === 'bebe') {
      this.ts += dt * (lv ? 2 : 1);
      const k = suave(limita(this.ts / 0.45, 0, 1)),
        v = limita(1 - (this.ts - 0.5) / 1.2, 0, 1);
      this.copoG.innerHTML = this.copo(v, this.enfeite());
      this.copoG.setAttribute(
        'transform',
        'translate(' +
          r1(mistura(COPO[0], q.x - 42, k)) +
          ' ' +
          r1(mistura(COPO[1], 612, k)) +
          ') scale(' +
          r1((1 + k * 0.14) * 100) / 100 +
          ')'
      );
      if (this.ts > 1.8) {
        this.copoG.innerHTML = '';
        q.gesto = '';
        q.humor = q.fixo = 'feliz';
        q.passa = 0;
        q.pula();
        this.espera.forEach(b => b.sente('feliz', 1));
        this.tuca.sente('feliz', 1);
        this.nico.pula(0.8);
        this.n++;
        this.acerta(5);
        toca('conclui', { vol: 0.6 });
        this.setState({ prog: this.n / PEDIDOS });
        this.fala(sorte(VIVAS));
        this.estrelinhas(this.ar, q.x, 380, 12, ['#F07A97', '#FFD45E', '#97DDB9']);
        if (this.n % 2 === 0 && this.vida < 100) this.cura(25);
        this.modo = 'tchau';
        this.ts = 0;
      }
    } else if (this.modo === 'tchau') {
      this.ts += dt;
      if (this.ts > 0.9) {
        q.gesto = 'aceno';
        this.saindo.push(q);
        this.quem = null;
        if (this.n >= PEDIDOS) {
          this.modo = 'fim';
          this.encerra('Todo mundo provou!');
        } else this.novoPedido();
      }
    }
    // Frutas voam do Nico para o liquidificador
    this.caem = this.caem.filter(c => {
      c.t += dt / (lv ? 0.1 : 0.62);
      const k = Math.min(1, c.t);
      c.g.setAttribute(
        'transform',
        'translate(' +
          r1(mistura(170, 560, k)) +
          ' ' +
          r1(mistura(500, 440, k) - Math.sin(k * 3.14) * 330) +
          ') rotate(' +
          r1(k * 320) +
          ')'
      );
      if (k < 1) return true;
      c.g.remove();
      toca('ploc', { tom: this.i });
      this.nico.gesto = '';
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
    });
    // Bichos
    const anda = (b, x, v) => {
      const d = x - b.x;
      b.x += d * (1 - Math.exp(-(lv ? 30 : v) * dt));
      b.passo = Math.abs(d) > 8 ? Math.abs(Math.sin(T * 9 + b.t)) * 14 : 0;
    };
    if (q) {
      anda(q, 930, 3.2);
      q.esc += (1.9 - q.esc) * (1 - Math.exp(-4 * dt));
      q.y = 668;
      q.vira = -1;
      q.vai = this.modo === 'bate' && this.segura ? Math.sin(T * 16) * 4 : 0;
      q.y -= q.passo;
      q.desenha(dt, lv);
      const tr = this.susto > 0.25 ? (this.susto - 0.25) / 0.35 : 0;
      this.pedido.setAttribute(
        'transform',
        'translate(' + r1(q.x - 60 - this.larg + (tr && !lv ? Math.sin(T * 48) * 9 * tr : 0)) + ' 176)'
      );
    }
    this.pedido.setAttribute('opacity', q && q.x < 1010 && (this.modo === 'pede' || this.modo === 'bate') ? 1 : 0);
    this.espera.forEach((b, i) => {
      anda(b, 1116 + i * 150, 2.6);
      const y = b.y;
      b.y -= b.passo;
      b.desenha(dt, lv);
      b.y = y;
    });
    this.saindo = this.saindo.filter(b => {
      b.x += dt * 330;
      b.vira = 1;
      b.y = 668 - Math.abs(Math.sin(T * 9)) * 14;
      b.desenha(dt, lv);
      if (b.x < 1460) return true;
      b.tira();
      return false;
    });
    if (F === 'fim') this.nico.gesto = this.tuca.gesto = 'festa';
    this.tuca.olha = this.modo === 'pede' ? 0.8 : 0.4;
    this.tuca.desenha(dt, lv);
    this.nico.desenha(dt, lv);
    if (!lv || this.T < 1)
      this.formigas.forEach((f, i) => {
        f.x += dt * 26;
        if (f.x > 1320) f.x = -60;
        f.g.setAttribute('transform', 'translate(' + r1(f.x) + ' ' + r1(722 - Math.abs(Math.sin(T * 7 + i)) * 2) + ')');
      });
  }
  enfeite() {
    return (
      '<path d="M6 -70 L20 -112 L36 -108" fill="none" stroke="#F07A97" stroke-width="6" stroke-linecap="round"/><g transform="translate(-24 -76) scale(.5)">' +
      FRUTAS[this.lista[0]][1] +
      '</g>'
    );
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Vitaminas da Cacau',
      regra: 'Escreva o nome das frutas do pedido. Depois, segure o espaço para bater a vitamina.',
      regra2: 'O freguês seguinte só chega depois que o copo é servido. Aqui não há pressa.'
    });
  }
}
