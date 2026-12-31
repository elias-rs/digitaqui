import { cria, grupo, r1, sorte, semente } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

// Cada esconderijo tem uma letra. Aparece um bicho: aperte a letra. Aparece o ouriço: deixe em paz.
const LUGARES = [
  [210, 430, 'moita'],
  [460, 372, 'toco'],
  [720, 418, 'pedra'],
  [980, 366, 'moita'],
  [1160, 520, 'toco'],
  [330, 610, 'pedra'],
  [600, 580, 'moita'],
  [870, 618, 'toco'],
  [1096, 664, 'moita']
];
const TURMA = ['nico', 'tuca', 'bento', 'olivia', 'teo', 'lele', 'guara', 'nina', 'mimi', 'bia', 'joao', 'rita', 'jaca'];
const MOVEIS = {
  moita:
    '<path d="M-92 44 C-112 8 -84 -18 -58 -14 C-52 -48 -8 -54 4 -28 C22 -50 66 -40 62 -10 C96 -14 108 22 88 44Z" fill="#4FA868"/><path d="M-70 40 C-84 14 -62 -2 -44 2 C-36 -24 -2 -24 6 -6 C24 -22 52 -10 50 10 C74 8 80 30 68 42Z" fill="#69BF7D"/><g fill="#F58FA9"><circle cx="-54" cy="10" r="5"/><circle cx="34" cy="-8" r="5"/><circle cx="62" cy="22" r="5"/></g>',
  toco: '<path d="M-66 46 C-58 24 -62 0 -56 -16 H56 C62 0 58 24 70 46 Q0 58 -66 46Z" fill="#A5714A"/><ellipse cy="-16" rx="56" ry="15" fill="#E2B98A"/><ellipse cy="-16" rx="34" ry="8" fill="none" stroke="#C6935F" stroke-width="3.500"/><path d="M-30 4 q4 18 -2 36 M22 6 q-6 16 0 34" fill="none" stroke="#8A5A38" stroke-width="4" stroke-linecap="round"/><path d="M58 22 q20 -14 30 0 q-12 10 -30 0Z" fill="#69BF7D"/>',
  pedra:
    '<path d="M-84 46 C-92 6 -58 -24 -14 -24 C34 -30 84 -2 84 46Z" fill="#9FB0B8"/><path d="M-60 24 C-58 0 -34 -10 -8 -12" fill="none" stroke="#C6D3D9" stroke-width="8" stroke-linecap="round"/><path d="M84 46 C82 20 66 0 44 -12 C52 10 50 30 40 46Z" fill="#8798A2"/><path d="M-84 46 q10 -14 22 0 M44 46 q10 -16 26 0" fill="#69BF7D"/>'
};
export default class JogoEsconde extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    const f = this.N.forca;
    this.total = Math.round(14 + f * 12);
    this.q = Math.round(4 + f * 5);
  }
  cor() {
    return 'n1';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDEFD8"/><stop offset="1" stop-color="#F3F7D0"/></linearGradient>` +
      LUGARES.map(
        (l, i) => `<clipPath id="${id}b${i}"><rect x="-120" y="-330" width="240" height="${l[2] === 'toco' ? 314 : 345}"/></clipPath>`
      ).join('');
    let h = `<rect width="1280" height="760" fill="url(#${id}c)"/><circle cx="640" cy="60" r="190" fill="#FFF6C4" opacity=".55"/>`;
    // Mata em três camadas
    [
      [250, '#A9DDB4', 46, 60],
      [300, '#86CB9A', 60, 0]
    ].forEach(([y, c, w, d], k) => {
      for (let i = 0; i < 12; i++) {
        const x = i * 118 - 20 + d,
          a = 150 + semente(i + k * 20) * 90;
        h += `<path d="M${r1(x)} ${y + 50} V${r1(y - a * 0.4)}" stroke="${k ? '#8A6A4C' : '#A58E72'}" stroke-width="${k ? 20 : 13}"/><circle cx="${r1(x)}" cy="${r1(y - a * 0.6)}" r="${w}" fill="${c}"/><circle cx="${r1(x - w * 0.6)}" cy="${r1(y - a * 0.4)}" r="${w * 0.7}" fill="${c}"/><circle cx="${r1(x + w * 0.6)}" cy="${r1(y - a * 0.42)}" r="${w * 0.72}" fill="${c}"/>`;
      }
    });
    h +=
      '<path d="M-20 330 C240 280 520 320 760 306 C980 296 1120 310 1300 330 V780 H-20Z" fill="#A9DB9A"/><path d="M-20 520 C300 470 620 520 900 500 C1060 494 1180 500 1300 520 V780 H-20Z" fill="#93CE88"/>';
    // Cipós e flores
    h +=
      '<g fill="none" stroke="#5FAE72" stroke-width="8" stroke-linecap="round"><path class="alga" style="transform-origin:90px 0" d="M90 -10 Q120 110 80 200"/><path class="alga a2" style="transform-origin:1200px 0" d="M1200 -10 Q1166 90 1206 170"/></g>';
    for (let i = 0; i < 26; i++) {
      const x = semente(i) * 1280,
        y = 350 + semente(i + 30) * 390,
        c = ['#F9B7C8', '#FFE08A', '#fff', '#C9B9F5'][i % 4];
      h += `<g transform="translate(${r1(x)} ${r1(y)})"><path d="M0 0 v10" stroke="#5FAE72" stroke-width="3"/><circle cx="-4" r="4" fill="${c}"/><circle cx="4" r="4" fill="${c}"/><circle cy="-4" r="4" fill="${c}"/><circle cy="3" r="4" fill="${c}"/><circle r="2.500" fill="#F2A72B"/></g>`;
    }
    grupo(S, h);
    this.borb = [0, 1, 2].map(i => ({
      f: i * 2.1,
      g: grupo(
        S,
        `<g class="asinha"><path d="M0 0 C-18 -18 -24 4 -4 6Z M0 0 C18 -18 24 4 4 6Z" fill="${['#F9A8C2', '#FFD45E', '#A5D2FA'][i]}"/></g><path d="M0 -4 V8" stroke="#5A4A5E" stroke-width="3" stroke-linecap="round"/>`
      )
    }));
    const ordem = [2, 0, 3, 6, 5, 1, 7, 4, 8].slice(0, this.q);
    this.lug = LUGARES.map((l, i) => ({ l, i }))
      .filter(o => ordem.includes(o.i))
      .map(({ l: [x, y, t], i }) => {
        const e = 0.94 + (y - 366) / 1500,
          g = cria(S, 'g', { transform: `translate(${x} ${y}) scale(${r1(e * 100) / 100})` }),
          tras = cria(g, 'g', { 'clip-path': `url(#${id}b${i})` });
        const frente = grupo(g, MOVEIS[t]);
        const placa = grupo(
          g,
          `<path d="M0 60 V20" stroke="#A5714A" stroke-width="8"/><rect x="-31" y="-13" width="62" height="54" rx="14" fill="#fff"/><text class="letra-b escura" text-anchor="middle" y="26"></text>`,
          { transform: 'translate(0 26)' }
        );
        return { x, y, t, g, tras, frente, letra: placa.querySelector('text'), b: null };
      });
    this.pit = new Bicho(cria(S, 'g'), 'pitanga', { esc: 1.28 });
    this.pit.x = 92;
    this.pit.y = 742;
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.lug.forEach(l => {
      if (l.b) l.b.tira();
      l.b = null;
    });
    this.achados = 0;
    this.vez = 0;
    this.esp = 0.7;
    this.ondem = [];
    this.letras();
  }
  letras() {
    const L = [...this.N.letras].sort(() => Math.random() - 0.5);
    // Nas primeiras lições há poucas letras: usa só os esconderijos que couberem
    this.lug.forEach((l, i) => {
      l.c = L[i] || '';
      l.letra.textContent = l.c.toUpperCase();
      l.g.setAttribute('opacity', 1);
      l.letra.parentNode.setAttribute('display', l.c ? 'inline' : 'none');
    });
  }
  aparece() {
    const livres = this.lug.filter(l => !l.b && l.c && l !== this.ultimo);
    if (!livres.length) return;
    const l = sorte(livres),
      f = this.N.forca,
      ourico = this.vez > 2 && !this.lug.some(x => x.b && x.mau) && Math.random() < 0.16 + f * 0.1;
    this.ultimo = l;
    this.vez++;
    let id = ourico ? 'espinho' : sorte(TURMA.filter(t => !this.ondem.includes(t)));
    this.ondem = this.ondem.concat(id).slice(-6);
    l.mau = ourico;
    l.b = new Bicho(l.tras, id, { esc: 1.02 });
    l.b.sombra.remove();
    l.cor = !ourico && this.vida < 75 && this.vez % 5 === 0;
    if (l.cor)
      l.b.chapeu.innerHTML =
        '<path transform="translate(0 -178) scale(1.3)" d="M0 14 C-20 2 -15 -12 -7 -12 Q-2 -12 0 -6 Q2 -12 7 -12 C15 -12 20 2 0 14Z" fill="#F46F86" stroke="#fff" stroke-width="3"/>';
    l.up = 0;
    l.tempo = (ourico ? 1.5 : 3.1 - f * 1.55) * (this.vez < 4 ? 1.25 : 1);
    l.sai = false;
    toca('pula', { vol: 0.55, tom: Math.random() * 4 });
  }
  letra(c) {
    if (c === ' ') return;
    const l = this.lug.find(x => x.c === c && x.b && !x.sai);
    if (l && !l.mau) {
      l.sai = true;
      l.achou = true;
      l.b.humor = l.b.fixo = 'feliz';
      this.acerta();
      this.achados++;
      this.pit.sente('feliz', 0.8);
      this.pit.pula(0.7);
      this.estrelinhas(this.ar, l.x, l.y - 90, 9, ['#FFE58A', '#fff', '#F9A8C2']);
      if (l.cor) {
        this.cura(20);
        this.fala('Mais vida!');
      } else if (this.achados % 5 === 0) this.fala(sorte(['Achei você!', 'Olho vivo!', 'Te vi!']));
      this.setState({ prog: this.achados / this.total });
      if (this.achados >= this.total) return void setTimeout(() => this.encerra('Todo mundo foi achado!'), 500);
      // Com mais nível, as placas trocam no meio da brincadeira
      if (this.N.forca > 0.4 && this.achados % 7 === 0) this.troca = 0.6;
      return;
    }
    if (l && l.mau) {
      this.fala('Ai! O Espinho espeta!');
      l.b.sente('susto', 0.6);
      l.sai = true;
      this.pit.sente('susto', 1);
      if (this.fere(16) <= 0) this.encerra('A brincadeira cansou', true);
      return;
    }
    this.pit.sente('susto', 0.5);
    if (this.fere(Math.round(6 + this.N.forca * 5)) <= 0) this.encerra('A brincadeira cansou', true);
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve;
    if (F === 'jogo' && this.achados < this.total) {
      if (this.troca > 0) {
        this.troca -= dt;
        if (this.troca <= 0) {
          if (this.lug.some(l => l.b)) this.troca = 0.2;
          else {
            this.letras();
            this.fala('As placas trocaram!');
            toca('lanca');
            this.esp = 0.9;
          }
        }
      } else {
        this.esp -= dt;
        const fora = this.lug.filter(l => l.b && !l.sai).length;
        if (this.esp < 0 && fora < (this.N.forca > 0.55 ? 2 : 1)) {
          this.aparece();
          this.esp = 1.5 - this.N.forca * 0.75;
        }
      }
    }
    this.lug.forEach(l => {
      if (!l.b) return;
      l.up += ((l.sai && !l.achou ? 0 : 1) - l.up) * (1 - Math.exp(-(lv ? 40 : 12) * dt));
      l.tempo -= dt;
      const base = l.t === 'toco' ? 0 : 26;
      l.b.y = base + 178 * (1 - l.up) - (l.t === 'toco' ? 16 : 0) + 14;
      l.b.olha = Math.sin(T * 2 + l.x);
      l.b.desenha(dt, lv);
      if (l.achou) {
        l.fica = (l.fica || 0) + dt;
        if (l.fica > 0.75) {
          l.achou = false;
          l.fica = 0;
        }
      } else if (!l.sai && l.tempo < 0 && F === 'jogo') {
        l.sai = true;
        if (l.mau) {
          this.acerta(2);
          this.fala('Muito bem! Esse não se toca.');
        } else if (this.fere(Math.round(6 + this.N.forca * 5)) <= 0) this.encerra('A brincadeira cansou', true);
      }
      if (l.sai && !l.achou && l.up < 0.05) {
        l.b.tira();
        l.b = null;
      }
    });
    const v = this.lug.filter(l => l.b && !l.sai && !l.mau).sort((a, b) => a.tempo - b.tempo)[0],
      pr = F === 'jogo' && v ? v.c : '';
    if (pr !== this.state.prox && F === 'jogo') this.setState({ prox: pr });
    if (F === 'fim' && !this.state.perdeu) this.pit.humor = 'feliz';
    this.pit.olha = v ? (v.x - 640) / 640 : 0;
    this.pit.gesto = F === 'jogo' && v && this.pit.humor === 'sorri' ? 'aponta' : '';
    this.pit.desenha(dt, lv);
    this.borb.forEach(b => {
      const t = (lv ? 1 : T) * 0.5 + b.f;
      b.g.setAttribute('transform', `translate(${r1(640 + Math.sin(t) * 480)} ${r1(330 + Math.sin(t * 2.3) * 120)})`);
    });
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Esconde-esconde na mata',
      regra: 'Quando um bicho aparecer, aperte a letra da placa dele antes que ele se esconda.',
      regra2: 'Cuidado com o Espinho, o ouriço: quando ele aparecer, não aperte nada!'
    });
  }
}
