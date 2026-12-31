import { cria, grupo, limita, r1, sorte, semente, Placa } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

// Duas etapas por tijolo: escrever a palavra e, com a arara balançando no ar, apertar espaço na hora certa.
const CHAO = 640,
  ALT = 58,
  LARG = 190,
  CX = 700;
export default class JogoTorre extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    this.total = Math.round(5 + this.N.forca * 5);
  }
  cor() {
    return 'n0';
  }
  tijolo(cor = 0) {
    const [a, b, c] = [
      ['#D98A5B', '#C27446', '#EAA67B'],
      ['#CF7F55', '#B76A41', '#E39C74'],
      ['#E09A6A', '#C98152', '#F0B58B']
    ][cor % 3];
    return `<rect x="${-LARG / 2}" y="${-ALT}" width="${LARG}" height="${ALT}" rx="17" fill="${a}"/><path d="M${-LARG / 2} -20 V-17 A17 17 0 0 0 ${-LARG / 2 + 17} 0 H${LARG / 2 - 17} A17 17 0 0 0 ${LARG / 2} -17 V-20 Q0 -4 ${-LARG / 2} -20Z" fill="${b}"/><path d="M${-LARG / 2 + 20} ${-ALT + 13} H${LARG / 2 - 60}" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M-50 -30 l12 4 M20 -34 l14 5 M54 -22 l10 4 M-14 -20 l10 3" stroke="#E9CF8E" stroke-width="4" stroke-linecap="round"/>`;
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED6F5"/><stop offset=".7" stop-color="#E4F4F2"/><stop offset="1" stop-color="#FFF1D2"/></linearGradient>`;
    cria(S, 'rect', { width: 1280, height: 760, fill: `url(#${id}c)` });
    this.ceu = cria(S, 'g');
    let h = '<circle cx="1080" cy="150" r="54" fill="#FFE9A0"/>';
    for (let i = 0; i < 16; i++)
      h += `<path transform="translate(${r1(semente(i) * 1280)} ${r1(420 - i * 92)}) scale(${r1(0.8 + semente(i + 5) * 0.9)})" d="M0 40 q4-28 34-24 q16-26 44-6 q30-8 32 30Z" fill="#fff" opacity=".8"/>`;
    this.ceu.innerHTML = h;
    // O mundo desce conforme a casa sobe
    this.mundo = cria(S, 'g');
    grupo(
      this.mundo,
      '<path d="M-20 560 C200 470 380 540 640 520 C860 460 1060 500 1300 540 V1400 H-20Z" fill="#B9E0A8"/><path d="M-20 610 C260 570 460 610 700 596 C940 580 1120 600 1300 620 V1400 H-20Z" fill="#97CF8C"/>' +
        '<g><path d="M1040 640 C1050 520 1040 440 1052 360" fill="none" stroke="#9C7048" stroke-width="40" stroke-linecap="round"/><path d="M1052 420 Q1110 400 1140 340 M1046 470 Q980 440 960 390" fill="none" stroke="#9C7048" stroke-width="18" stroke-linecap="round"/><g fill="#F7C04A"><circle cx="1050" cy="320" r="74"/><circle cx="980" cy="350" r="56"/><circle cx="1130" cy="330" r="60"/><circle cx="1090" cy="262" r="58"/><circle cx="1000" cy="280" r="54"/></g><g fill="#FFDB85"><circle cx="1030" cy="290" r="24"/><circle cx="1110" cy="300" r="20"/><circle cx="970" cy="340" r="18"/></g></g>' +
        '<path d="M-20 636 C300 622 900 626 1300 638 V1400 H-20Z" fill="#7FBE78"/><path d="M520 640 C540 612 860 612 884 640Z" fill="#C9A06A"/>' +
        Array.from(
          { length: 16 },
          (_, i) =>
            `<path d="M${i * 86 + 10} 652 q4 -20 -4 -28 M${i * 86 + 18} 652 q2 -16 8 -22" stroke="#5FA35C" stroke-width="5" stroke-linecap="round" fill="none"/>`
        ).join('')
    );
    this.torre = cria(this.mundo, 'g');
    this.joao = new Bicho(cria(this.mundo, 'g'), 'joao', { esc: 1.2 });
    this.joao.x = 380;
    this.joao.y = 668;
    this.barro = grupo(
      this.mundo,
      '<ellipse cx="500" cy="672" rx="62" ry="17" fill="#A86F48"/><ellipse cx="500" cy="667" rx="46" ry="10" fill="#C68B60"/>'
    );
    this.solto = cria(this.mundo, 'g');
    // A Rita carrega o tijolo pendurado em uma corda
    this.ritaG = cria(S, 'g');
    this.corda = cria(this.ritaG, 'path', { stroke: '#8A6A4C', 'stroke-width': 5, fill: 'none' });
    this.carga = cria(this.ritaG, 'g');
    this.rita = new Bicho(cria(this.ritaG, 'g'), 'rita', { esc: 0.95 });
    this.rita.sombra.remove();
    this.rita.voa = true;
    this.placas = cria(S, 'g');
    this.mira = grupo(
      S,
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M0 0 V40 M-13 28 L0 42 L13 28" stroke="#fff" stroke-width="15"/><path d="M0 0 V40 M-13 28 L0 42 L13 28" stroke="#EE5F92" stroke-width="7"/></g>'
    );
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.torre.innerHTML = '';
    this.solto.innerHTML = '';
    if (this.pl) this.pl.tira();
    this.pilha = [];
    this.cai = null;
    this.tremor = 0;
    this.cam = 0;
    this.f = 0;
    this.telhado = false;
    this.nova();
  }
  nova() {
    this.modo = 'escreve';
    this.w = this.palavra(2, 3 + Math.round(this.N.forca * 6 + this.pilha.length * 0.2));
    this.d = 0;
    if (this.pl) this.pl.tira();
    this.pl = new Placa(this.placas, this.w, { tam: 36 });
    this.carga.innerHTML = '';
    this.setState({ prox: this.w[0], pede: '', barra: -1 });
  }
  letra(c) {
    if (this.modo === 'escreve') {
      if (c === ' ') return;
      if (c !== this.w[this.d]) return this.errou();
      this.d++;
      this.pl.marca(this.d);
      this.acerta();
      this.joao.pula(0.35);
      if (this.d < this.w.length) return this.setState({ prox: this.w[this.d] });
      this.modo = 'mira';
      this.pl.tira();
      this.pl = null;
      this.carga.innerHTML = this.tijolo(this.pilha.length);
      toca('ploc', { tom: 2 });
      this.setState({ prox: ' ', pede: 'Solte o tijolo em cima da casa' });
      return;
    }
    if (this.modo === 'mira' && c === ' ') {
      this.modo = 'cai';
      this.cai = { x: this.px, y: this.py, v: 0, g: grupo(this.solto, this.tijolo(this.pilha.length)), r: 0 };
      this.carga.innerHTML = '';
      toca('lanca', { vol: 0.7 });
      this.setState({ prox: '', pede: '' });
    }
  }
  errou() {
    this.joao.sente('susto', 0.6);
    if (this.fere(Math.round(6 + this.N.forca * 6)) <= 0) this.encerra('O barro secou', true);
  }
  topo() {
    return this.pilha.length ? this.pilha[this.pilha.length - 1].x : CX;
  }
  chega(c) {
    const dx = c.x - this.topo();
    if (Math.abs(dx) > LARG * 0.56) {
      // Errou a torre: o tijolo tomba para o lado e o João faz outro igual
      c.tomba = Math.sign(dx) || 1;
      c.v = -180;
      this.fala('Quase! Pegue outro.');
      this.joao.sente('susto', 1);
      if (this.fere(Math.round(12 + this.N.forca * 6)) <= 0) return this.encerra('O barro secou', true);
      return;
    }
    const certo = Math.abs(dx) < 17,
      x = certo ? this.topo() : c.x,
      k = this.pilha.length;
    c.g.remove();
    this.cai = null;
    this.pilha.push({
      x,
      g: grupo(
        this.torre,
        this.tijolo(k) +
          (k === 1
            ? '<path d="M-24 0 V-26 A24 24 0 0 1 24 -26 V0Z" fill="#6B3E26"/>'
            : k % 3 === 0 && k
              ? '<circle cy="-29" r="14" fill="#6B3E26"/>'
              : '')
      ),
      am: 0.25
    });
    toca('dano', { tom: 9, vol: 0.5 });
    this.tremor = 0.25;
    this.acerta(certo ? 5 : 2);
    if (certo) {
      toca('sequencia');
      this.fala('Na mosca!');
      this.estrelinhas(this.ar, x, CHAO - k * ALT + this.cam, 12, ['#FFE58A', '#fff', '#F9B94E']);
      if (this.vida < 100) this.cura(15);
    }
    this.joao.sente('feliz', 0.8);
    this.setState({ prog: this.pilha.length / this.total });
    if (this.pilha.length >= this.total) this.termina();
    else this.nova();
  }
  termina() {
    this.modo = 'fim';
    const u = this.pilha[this.pilha.length - 1],
      y = CHAO - this.pilha.length * ALT;
    // Telhado e a família na janela
    this.casa = grupo(
      this.torre,
      `<path d="M${-LARG / 2 - 22} 0 C-70 -96 70 -96 ${LARG / 2 + 22} 0Z" fill="#B0603A"/><path d="M-70 -34 Q0 -66 70 -34" fill="none" stroke="#CF8A60" stroke-width="7" stroke-linecap="round"/><path d="M0 -70 V-104" stroke="#8A5636" stroke-width="6"/><path d="M0 -104 L34 -94 L0 -82Z" fill="#F07A97"/>`,
      { transform: `translate(${u.x} ${y})`, class: 'surge' }
    );
    toca('conclui');
    setTimeout(() => this.encerra('A casa ficou pronta!'), 1500);
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve,
      f = this.N.forca;
    // Câmera sobe quando a casa passa da metade da tela
    const alvo = Math.max(0, (this.pilha.length - 2) * ALT);
    this.cam += (alvo - this.cam) * (1 - Math.exp(-3 * dt));
    this.tremor = Math.max(0, this.tremor - dt);
    this.mundo.setAttribute(
      'transform',
      `translate(0 ${r1(this.cam + (this.tremor && !lv ? Math.sin(T * 60) * 3 * this.tremor * 4 : 0))})`
    );
    this.ceu.setAttribute('transform', `translate(0 ${r1(this.cam * 0.35)})`);
    // Rita vai e volta; o balanço cresce com o nível
    this.f += dt * (0.8 + f * 0.75 + this.pilha.length * 0.025);
    const larg = 210 + f * 120,
      mira = this.modo === 'mira',
      rx = mira ? CX + Math.sin(this.f * 1.35) * larg : 930 + Math.sin(T * 0.9) * 26,
      ry = 176 + (lv ? 0 : Math.sin(T * 3) * 8),
      ang = mira ? Math.cos(this.f * 1.35) * (0.1 + f * 0.16) : 0,
      c = 108;
    this.px = rx + Math.sin(ang) * c;
    const ty = ry + Math.cos(ang) * c + ALT;
    this.py = ty - this.cam;
    this.rita.x = rx;
    this.rita.y = ry + 40;
    this.rita.vai = mira ? Math.cos(this.f * 1.35) * 8 : 0;
    if (F === 'fim' && !this.state.perdeu) this.rita.humor = this.joao.humor = 'feliz';
    this.rita.desenha(dt, lv);
    this.corda.setAttribute('opacity', mira ? 1 : 0);
    if (mira) {
      this.corda.setAttribute(
        'd',
        `M${r1(rx)} ${r1(ry + 34)} L${r1(this.px - 60)} ${r1(ty - ALT)} M${r1(rx)} ${r1(ry + 34)} L${r1(this.px + 60)} ${r1(ty - ALT)}`
      );
      this.carga.setAttribute('transform', `translate(${r1(this.px)} ${r1(ty)}) rotate(${r1(-ang * 30)})`);
    }
    // Uma setinha mostra onde fica o meio da casa
    this.mira.setAttribute('opacity', mira ? 1 : 0);
    this.mira.setAttribute(
      'transform',
      `translate(${r1(this.topo())} ${r1(CHAO - this.pilha.length * ALT + this.cam - 62 + (lv ? 0 : Math.sin(T * 5) * 5))})`
    );
    if (this.cai) {
      const k = this.cai;
      k.v += 1500 * dt;
      k.y += k.v * dt;
      if (k.tomba) {
        k.x += k.tomba * 210 * dt;
        k.r += k.tomba * 260 * dt;
        if (k.y > 900) {
          k.g.remove();
          this.cai = null;
          if (F === 'jogo') {
            this.modo = 'mira';
            this.carga.innerHTML = this.tijolo(this.pilha.length);
            this.setState({ prox: ' ', pede: 'Solte o tijolo em cima da casa' });
          }
        }
      } else if (k.y >= CHAO - this.pilha.length * ALT) {
        k.y = CHAO - this.pilha.length * ALT;
        this.chega(k);
      }
      if (this.cai) k.g.setAttribute('transform', `translate(${r1(k.x)} ${r1(k.y)}) rotate(${r1(k.r)})`);
    }
    this.pilha.forEach((t, i) => {
      t.am = Math.max(0, t.am - dt);
      const a = lv ? 0 : Math.sin((t.am / 0.25) * Math.PI) * 0.12;
      t.g.setAttribute('transform', `translate(${r1(t.x)} ${CHAO - i * ALT}) scale(${r1((1 + a) * 100) / 100} ${r1((1 - a) * 100) / 100})`);
    });
    // João amassa o barro no chão e, com a casa pronta, voa até o telhado
    if (this.modo === 'fim') {
      const u = this.pilha[this.pilha.length - 1] || { x: CX },
        q = 1 - Math.exp(-3 * dt);
      this.joao.voa = true;
      this.joao.x += (u.x + 128 - this.joao.x) * q;
      this.joao.y += (CHAO - (this.pilha.length - 1.6) * ALT - this.joao.y) * q;
    } else {
      this.joao.voa = false;
      this.joao.x = 380;
      this.joao.y = 668;
      this.joao.gesto = this.modo === 'escreve' && this.joao.humor === 'sorri' && F === 'jogo' ? 'toca' : '';
    }
    this.joao.desenha(dt, lv);
    if (this.pl) this.pl.poe(this.modo === 'escreve' && this.cam < 40 ? 430 : 640, this.cam < 40 ? 440 : 300);
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'A casa do João-de-barro',
      regra: 'Escreva a palavra para fazer um tijolo. Depois aperte espaço quando a Rita passar por cima da casa.',
      regra2: 'Quanto mais no meio, melhor: acertar na mosca devolve vida.'
    });
  }
}
