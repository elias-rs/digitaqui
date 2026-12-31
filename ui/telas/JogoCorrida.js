import { cria, grupo, mistura, limita, r1, sorte, semente, Boneco, Placa } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

// Cada letra certa é um passo da ema Filó. Os rivais andam sempre no mesmo ritmo, que cresce com o nível.
const PX = 34,
  PISTA = 640;
const CORES = ['#E5604E', '#4E9BE0', '#63B97C'];
export default class JogoCorrida extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    this.dist = Math.round(56 + this.N.forca * 74);
  }
  // O mapa da pista já mostra o caminho
  get semJornada() {
    return true;
  }
  cor() {
    return 'n2';
  }
  ema(pai) {
    const g = cria(pai, 'g'),
      L = (c, w) => cria(g, 'path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const e = { g, pt: L('#C9925A', 8), pf: null };
    e.rabo = grupo(g, '<path d="M-34 -104 C-70 -124 -86 -92 -74 -78 C-84 -66 -62 -52 -36 -66Z" fill="#7A6A60"/>');
    e.corpo = grupo(
      g,
      '<path d="M-46 -92 C-48 -132 44 -140 50 -98 C52 -64 20 -54 -8 -56 C-36 -58 -46 -70 -46 -92Z" fill="#8E7D72"/><path d="M-40 -84 q10 12 22 4 q8 14 24 4 q10 10 24 -2" fill="none" stroke="#A89A90" stroke-width="7" stroke-linecap="round"/>'
    );
    e.asa = grupo(
      g,
      '<path d="M-28 -98 C-24 -122 24 -122 26 -96 C20 -74 -12 -68 -28 -98Z" fill="#A89A90"/><path d="M-14 -92 q14 10 30 -2" fill="none" stroke="#C4B8AF" stroke-width="5" stroke-linecap="round"/>'
    );
    e.pf = L('#E2AA6E', 9);
    e.lenco = L('#EE5F92', 11);
    e.pesc = cria(g, 'path', { fill: 'none', stroke: '#B9ABA1', 'stroke-width': 17, 'stroke-linecap': 'round' });
    g.insertBefore(e.pesc, e.corpo);
    e.cab = grupo(
      g,
      '<path d="M-14 -4 C-16 -26 16 -30 22 -12 C26 2 14 12 0 12 C-10 12 -14 6 -14 -4Z" fill="#B9ABA1"/><path d="M20 -12 L48 -4 Q34 6 18 4Z" fill="#F2A93B"/><path d="M-12 -12 q-14 -10 -10 -20 M-6 -18 q-8 -12 0 -20 M2 -20 q0 -12 8 -16" fill="none" stroke="#7A6A60" stroke-width="5" stroke-linecap="round"/><g class="olho-e"><circle cx="8" cy="-8" r="7" fill="#fff"/><circle cx="10" cy="-8" r="3.800" fill="#2A1F2B"/><circle cx="11.500" cy="-9.500" r="1.300" fill="#fff"/></g><circle cx="2" cy="3" r="4" fill="#F7A99A"/>'
    );
    return e;
  }
  poeEma(e, dt, v) {
    // Pernas em ciclo: quanto mais rápido, maior o passo
    const c = (this.ciclo = (this.ciclo || 0) + dt * (3 + v * 1.5)),
      a = limita(v / 5, 0.12, 1),
      alt = this.alt || 0,
      bob = this.leve ? 0 : Math.abs(Math.sin(c)) * 7 * a,
      perna = (p, f) => {
        const s = Math.sin(c + f),
          k = Math.cos(c + f),
          fx = alt > 4 ? (f ? -26 : 30) : s * 46 * a,
          fy = alt > 4 ? -26 : -Math.max(0, k) * 34 * a,
          [jx, jy, bx, by] = Boneco.prototype.dobra(0, -66 - bob, fx, fy, 38, 40, 1);
        p.setAttribute('d', `M0 ${r1(-66 - bob)} L${r1(jx)} ${r1(jy)} L${r1(bx)} ${r1(by)} L${r1(bx + 16)} ${r1(by)}`);
      };
    perna(e.pt, Math.PI);
    perna(e.pf, 0);
    const T = this.T,
      lean = a * 14,
      hx = 74 + lean + Math.sin(c * 2) * 3 * a,
      hy = -212 + a * 22 - bob * 0.6 + (this.tropeca ? 34 : 0) + Math.sin(T * 2) * 2;
    e.corpo.setAttribute('transform', `translate(0 ${r1(-bob)}) rotate(${r1(a * 4)} 0 -90)`);
    e.asa.setAttribute('transform', `translate(0 ${r1(-bob)}) rotate(${r1(alt > 4 ? -38 : Math.sin(c * 2) * 5 * a)} 20 -100)`);
    e.rabo.setAttribute('transform', `translate(0 ${r1(-bob)}) rotate(${r1(Math.sin(c * 2) * 6 * a)} -34 -90)`);
    e.pesc.setAttribute(
      'd',
      `M34 ${r1(-104 - bob)} C${r1(66 + lean)} ${r1(-120 - bob)} ${r1(48 + lean * 0.4)} ${r1(hy + 50)} ${r1(hx)} ${r1(hy + 6)}`
    );
    e.lenco.setAttribute(
      'd',
      `M44 ${r1(-122 - bob)} L68 ${r1(-116 - bob)} M46 ${r1(-120 - bob)} Q${r1(20 - a * 30)} ${r1(-134 - bob + Math.sin(T * 14) * 6 * a)} ${r1(2 - a * 44)} ${r1(-126 - bob + Math.sin(T * 14 + 1) * 10 * a)}`
    );
    e.cab.setAttribute('transform', `translate(${r1(hx)} ${r1(hy)}) rotate(${r1(this.tropeca ? 24 : -a * 3)})`);
    const pis = T % 3.9 < 0.12 ? 0.15 : 1;
    e.cab.querySelector('.olho-e').setAttribute('transform', `translate(0 ${-8 * (1 - pis)}) scale(1 ${pis})`);
    e.g.setAttribute('transform', `translate(${r1(this.telaX)} ${r1(PISTA + 26 - alt)}) scale(1.12)`);
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB88A"/><stop offset=".55" stop-color="#FFE0AE"/><stop offset="1" stop-color="#FFF3D6"/></linearGradient>`;
    grupo(
      S,
      `<rect width="1280" height="760" fill="url(#${id}c)"/><circle cx="930" cy="250" r="78" fill="#FFF3C4"/><circle cx="930" cy="250" r="112" fill="#FFF3C4" opacity=".35"/>`
    );
    // Camadas que correm em velocidades diferentes
    const faixa = (html, v, w) => {
      const g = cria(S, 'g');
      grupo(g, html);
      grupo(g, html, { transform: `translate(${w} 0)` });
      return { g, v, w };
    };
    let a =
        '<path d="M0 430 L90 350 H250 L330 430 L420 390 L520 430 L640 330 H820 L930 430 L1040 400 L1130 430 L1280 430 V560 H0Z" fill="#F0A184"/>',
      b = '<path d="M0 490 C200 440 330 480 520 470 C760 440 980 470 1280 490 V620 H0Z" fill="#DDB45F"/>',
      c = '';
    for (let i = 0; i < 7; i++) {
      const x = i * 184 + 60,
        h = 90 + semente(i + 2) * 60;
      b += `<g transform="translate(${r1(x)} 520)"><path d="M0 0 C6 ${-h * 0.3} -14 ${-h * 0.5} -4 ${-h * 0.8} M-3 ${-h * 0.45} Q22 ${-h * 0.6} 26 ${-h * 0.85}" fill="none" stroke="#8A5F43" stroke-width="11" stroke-linecap="round"/><g fill="${i % 2 ? '#7FA653' : '#93B65C'}"><ellipse cx="-8" cy="${r1(-h)}" rx="40" ry="25"/><ellipse cx="30" cy="${r1(-h * 0.98)}" rx="30" ry="19"/></g></g>`;
    }
    for (let i = 0; i < 9; i++) {
      const x = i * 142 + 20;
      c +=
        i % 3 === 1
          ? `<path d="M${x} 600 C${x + 2} 548 ${x + 46} 536 ${x + 62} 600Z" fill="#B96F4A"/><path d="M${x + 16} 580 q8 -20 20 -24" fill="none" stroke="#D08B64" stroke-width="5" stroke-linecap="round"/>`
          : `<path d="M${x} 604 q-4 -34 -20 -44 M${x + 6} 604 q0 -40 6 -54 M${x + 12} 604 q6 -30 22 -38" fill="none" stroke="#C9A045" stroke-width="6" stroke-linecap="round"/>`;
    }
    this.camadas = [faixa(a, 0.12, 1280), faixa(b, 0.36, 1280)];
    grupo(S, '<path d="M0 588 H1280 V760 H0Z" fill="#E3A46C"/><path d="M0 588 H1280 V600 H0Z" fill="#C98552"/>');
    this.camadas.push(faixa(c, 0.8, 1278));
    this.camadas.push(
      faixa(
        Array.from(
          { length: 8 },
          (_, i) => `<path d="M${i * 160 + 20} 628 h72 M${i * 160 + 70} 742 h84" stroke="#F3C796" stroke-width="7" stroke-linecap="round"/>`
        ).join(''),
        1,
        1280
      )
    );
    this.linhaG = cria(S, 'g');
    this.obs = cria(S, 'g');
    // Rivais: o sapo de skate e a preguiça com foguete nas costas
    const skate = (cor, extra = '') =>
      `<g>${extra}<path d="M-58 -16 Q-66 -26 -74 -28 M-58 -16 H58 Q66 -20 74 -28" fill="none" stroke="${cor}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><circle class="gira" cx="-36" cy="0" r="10" fill="#4A4F63"/><circle cx="36" cy="0" r="10" fill="#4A4F63"/><circle cx="-36" r="4" fill="#fff"/><circle cx="36" r="4" fill="#fff"/></g>`;
    this.riv = [
      ['lele', '#8A5ED6', 0, 'Lelê'],
      ['bento', '#F2A93B', 1, 'Bento']
    ].map(([b, cor, k, nome]) => {
      const g = cria(S, 'g'),
        tras = grupo(
          g,
          k
            ? ''
            : '<g transform="translate(-50 -78) rotate(-90)"><path d="M0 -46 C14 -34 14 -6 10 14 H-10 C-14 -6 -14 -34 0 -46Z" fill="#EE5F92"/><path class="fogo-r" d="M-8 16 H8 L0 48Z" fill="#FFB03A"/></g>'
        ),
        B = new Bicho(cria(g, 'g'), b, { esc: 0.98 });
      B.y = -20;
      B.sombra.remove();
      grupo(g, skate(cor));
      return { g, tras, B, nome, k, y: k ? 726 : 612, s: 0, v: 0 };
    });
    // A ema fica entre os dois
    this.emaG = this.ema(S);
    S.insertBefore(this.emaG.g, this.riv[1].g);
    this.pl = null;
    this.placas = cria(S, 'g');
    // Mapa da corrida
    this.mapa = grupo(
      S,
      '<rect x="390" y="92" width="500" height="12" rx="6" fill="#fff" opacity=".85"/><g transform="translate(890 98)"><path d="M0 14 V-34" stroke="#5A4A5E" stroke-width="5" stroke-linecap="round"/><path d="M2 -34 H34 V-14 H2Z" fill="#fff"/><path d="M2 -34 H13 V-24 H2Z M24 -34 H34 V-24 H24Z M13 -24 H24 V-14 H13Z" fill="#5A4A5E"/></g>'
    );
    this.pinos = ['#EE5F92', '#8A5ED6', '#F2A93B']
      .map((c, i) => grupo(this.mapa, `<circle r="${i ? 10 : 14}" fill="${c}" stroke="#fff" stroke-width="4"/>`))
      .reverse();
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.linhaG.innerHTML = '';
    this.obs.innerHTML = '';
    if (this.pl) this.pl.tira();
    this.letras = 0;
    this.pos = 0;
    this.vel = 0;
    this.alt = 0;
    this.vy = 0;
    this.telaX = 420;
    this.tropeca = 0;
    this.chegou = 0;
    this.lugar = 0;
    this.larga = 0;
    const f = this.N.forca;
    // Letras por segundo dos rivais: do passeio à corrida de verdade
    this.riv[0].alvo = 0.42 + f * 1.05;
    this.riv[1].alvo = 0.62 + f * 1.5;
    this.riv.forEach(r => {
      r.s = 0;
      r.v = 0;
      r.chegou = 0;
      r.B.fixo = '';
      r.B.humor = 'sorri';
      r.B.gesto = '';
    });
    this.portico(this.dist, 'CHEGADA');
    this.portico(0, 'LARGADA');
    this.nova();
  }
  portico(s, t) {
    grupo(
      this.linhaG,
      `<path d="M0 590 V356 M0 590" stroke="#fff" stroke-width="12"/><path d="M-26 756 V340" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M190 590 V322" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M-40 330 L204 300 V368 L-40 402Z" fill="${t === 'CHEGADA' ? '#EE5F92' : '#63B97C'}"/><text class="lugar-t" x="82" y="362" text-anchor="middle" transform="rotate(-7 82 352)" style="font-size:30px">${t}</text><path d="M-26 750 L190 594 h26 L6 750Z" fill="#fff" opacity=".65"/>`,
      { 'data-s': s }
    );
  }
  nova() {
    if (this.pl) this.pl.tira();
    this.w = this.palavra(2, 4 + Math.round(this.N.forca * 6));
    this.d = 0;
    this.pl = new Placa(this.placas, this.w, { tam: 38 });
    // No fim de cada palavra há um obstáculo para pular
    const s = this.letras + this.w.length;
    if (s < this.dist - 1)
      this.cerca = {
        s,
        g: grupo(
          this.obs,
          sorte([
            '<path d="M-34 0 H34 V-26 Q34 -40 20 -40 H-20 Q-34 -40 -34 -26Z" fill="#A5714A"/><ellipse cx="0" cy="-34" rx="30" ry="10" fill="#C6935F"/>',
            '<path d="M-30 0 C-30 -46 34 -52 36 0Z" fill="#B96F4A"/><path d="M-14 -14 q6 -18 18 -20" fill="none" stroke="#D08B64" stroke-width="5" stroke-linecap="round"/>',
            '<g fill="#6FA653"><path d="M-10 0 V-46 q10 -12 20 0 V0Z"/><path d="M-32 -12 V-32 q8 -9 16 0 V-22 H-6 V-6 H-26 q-6 0 -6 -6Z"/></g><circle cy="-54" r="6" fill="#F78FA8"/>'
          ])
        )
      };
    this.setState({ prox: this.w[0] });
  }
  letra(c) {
    if (c === ' ' || this.chegou || this.larga < 0.9) return;
    if (c !== this.w[this.d]) {
      this.tropeca = 0.55;
      this.vel *= 0.4;
      if (this.fere(Math.round(6 + this.N.forca * 5)) <= 0) {
        this.riv.forEach(r => (r.B.humor = r.B.fixo = 'triste'));
        this.encerra('A Filó precisa descansar', true);
      }
      return;
    }
    this.d++;
    this.letras++;
    this.pl.marca(this.d);
    this.acerta();
    this.setState({ prog: Math.min(1, this.letras / this.dist) });
    if (this.letras >= this.dist) {
      this.pl.tira();
      this.pl = null;
      this.chegou = 0.01;
      this.setState({ prox: '' });
      return;
    }
    if (this.d === this.w.length) {
      this.pula = true;
      if (this.letras % 30 < this.w.length && this.vida < 100) {
        this.cura(20);
        this.fala('Água fresca: mais vida!');
      }
      this.nova();
    } else this.setState({ prox: this.w[this.d] });
  }
  quadro(dt) {
    const F = this.state.fase,
      T = this.T,
      lv = this.leve;
    if (F === 'jogo') {
      const antes = this.larga;
      this.larga += dt;
      if (antes < 0.9 && this.larga >= 0.9) {
        this.fala('Já!');
        toca('sequencia');
      } else if (!antes) this.fala('Preparar...');
    }
    const corre = F === 'jogo' && this.larga >= 0.9;
    this.tropeca = Math.max(0, this.tropeca - dt);
    // A ema persegue o ponto onde as letras já chegaram
    const alvo = this.chegou ? this.dist + 9 : this.letras,
      nv = (alvo - this.pos) * (1 - Math.exp(-(this.tropeca ? 1.2 : 3) * dt));
    this.vel = mistura(this.vel, nv / Math.max(dt, 0.004), 1 - Math.exp(-6 * dt));
    this.pos += nv;
    if (this.cerca && this.pos > this.cerca.s - 1.6 && this.alt <= 0) {
      this.vy = 430;
      this.cerca = null;
      toca('pula', { vol: 0.6 });
    }
    if (this.vy || this.alt > 0) {
      this.alt += this.vy * dt;
      this.vy -= 1250 * dt;
      if (this.alt <= 0) this.alt = this.vy = 0;
    }
    this.riv.forEach((r, i) => {
      if (corre || (F === 'fim' && r.s < this.dist + 6 && !this.state.perdeu)) {
        // Quem dispara espera um pouco; quem fica para trás aperta o passo
        const dif = r.s - this.pos,
          el = dif > 12 ? 0.55 : dif > 6 ? 0.8 : dif < -14 ? 1.2 : 1;
        r.v = mistura(r.v, r.s > this.dist + 5 - i * 2 ? 0 : r.alvo * el * (1 + Math.sin(T * 0.9 + i * 2) * 0.18), 1 - Math.exp(-2 * dt));
        r.s += r.v * dt;
      }
      if (!r.chegou && r.s >= this.dist) {
        r.chegou = ++this.lugar;
        r.B.humor = r.B.fixo = 'feliz';
      }
      const x = this.telaX + (r.s - this.pos) * PX + (i ? 40 : -60);
      r.g.setAttribute(
        'transform',
        `translate(${r1(limita(x, -260, 1540))} ${r1(r.y + (lv ? 0 : Math.abs(Math.sin(T * 11 + i)) * -3 * limita(r.v, 0, 1)))}) scale(${i ? 1.08 : 0.9})`
      );
      r.B.vai = limita(r.v * 5, 0, 10);
      r.B.olha = this.pos > r.s ? 0.8 : -0.8;
      r.B.desenha(dt, lv);
      const fogo = r.tras.querySelector('.fogo-r');
      if (fogo)
        fogo.setAttribute('transform', `scale(1 ${r1((0.4 + limita(r.v, 0, 1.4) * (lv ? 0.8 : 0.7 + Math.random() * 0.5)) * 100) / 100})`);
    });
    if (this.chegou) {
      if (!this.meuLugar && this.pos >= this.dist - 0.5) {
        this.meuLugar = ++this.lugar;
        // A colocação também conta nas estrelas
        this.teto = 6 - this.meuLugar;
        this.estrelinhas(this.ar, 520, 380, 18, CORES.concat('#FFE58A'));
      }
      this.chegou += dt;
      if (this.chegou > 2.1 && this.meuLugar && F === 'jogo')
        this.encerra(['', 'Filó chegou em 1º lugar!', 'Filó chegou em 2º lugar!', 'Filó chegou em 3º lugar!'][this.meuLugar]);
    } else this.meuLugar = 0;
    if (!lv && this.vel > 3 && this.alt <= 0 && Math.random() < dt * 14)
      this.solta(
        this.ar,
        'circle',
        { r: 7, fill: '#F6D9B4' },
        { x: this.telaX - 30, y: PISTA + 24, vx: -120, vy: -40 - Math.random() * 40, g: 60, dur: 0.5, cresce: 1.4 }
      );
    this.poeEma(this.emaG, dt, this.vel);
    const cx = this.pos * PX;
    this.camadas.forEach(k => k.g.setAttribute('transform', `translate(${r1(-((cx * k.v) % k.w))} 0)`));
    [...this.linhaG.children].forEach(e =>
      e.setAttribute('transform', `translate(${r1(this.telaX + 30 + (e.dataset.s - this.pos) * PX)} 0)`)
    );
    [...this.obs.children].forEach(e => {
      if (!e.dataset.s) e.dataset.s = this.letras - this.d + this.w.length;
      const x = this.telaX + 30 + (e.dataset.s - this.pos) * PX;
      if (x < -80) e.remove();
      else e.setAttribute('transform', `translate(${r1(x)} ${PISTA + 30})`);
    });
    const q = s => 390 + 500 * limita(s / this.dist, 0, 1);
    this.pinos[2].setAttribute('transform', `translate(${r1(q(this.pos))} 98)`);
    this.pinos[1].setAttribute('transform', `translate(${r1(q(this.riv[0].s))} 98)`);
    this.pinos[0].setAttribute('transform', `translate(${r1(q(this.riv[1].s))} 98)`);
    if (this.pl) this.pl.poe(this.telaX + 70, 352 - this.alt * 0.3);
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Corrida do cerrado',
      regra: 'Escreva sem parar: cada letra certa é um passo da Filó. No fim de cada palavra, ela pula.',
      regra2: 'O Bento e a Lelê correm no ritmo do seu nível. Errar faz tropeçar, então vá com calma.'
    });
  }
}
