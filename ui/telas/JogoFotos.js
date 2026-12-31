import { cria, grupo, mistura, limita, suave, r1, sorte, semente, Placa } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { MAR } from '../dados/mar.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

// A lontra Nina fotografa quem passa pelo submarino. Várias placas ao mesmo tempo: a primeira letra escolhe o alvo.
export default class JogoFotos extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    this.total = Math.round(8 + this.N.forca * 6);
  }
  cor() {
    return 'n1';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD8EE"/><stop offset=".45" stop-color="#4AA6D6"/><stop offset="1" stop-color="#2B6CAE"/></linearGradient><clipPath id="${id}v"><circle cx="0" cy="0" r="62"/></clipPath>`;
    let h = `<rect width="1280" height="760" fill="url(#${id}a)"/><g fill="#fff" opacity=".13"><path d="M160 0 H260 L90 760 H-90Z M520 0 H600 L520 760 H380Z M900 0 H1010 L1010 760 H840Z"/></g>`;
    h += '<path d="M-20 640 C180 560 330 620 520 640 C760 560 980 600 1300 630 V780 H-20Z" fill="#3B7FB4"/>';
    // Barco afundado e corais
    h +=
      '<g opacity=".75"><path d="M930 640 L960 520 H1180 L1230 600 L1210 650Z" fill="#35628F"/><path d="M1050 520 V390 M1050 420 L1120 470 H1050Z" stroke="#35628F" stroke-width="12" fill="#4A7CA8"/><circle cx="1010" cy="575" r="13" fill="#234B75"/><circle cx="1070" cy="575" r="13" fill="#234B75"/><circle cx="1130" cy="575" r="13" fill="#234B75"/></g>';
    h += '<path d="M-20 700 C240 650 460 690 700 686 C920 676 1100 690 1300 700 V790 H-20Z" fill="#F3DDA8"/>';
    [
      [90, '#F58FA9'],
      [360, '#F6B955'],
      [560, '#A48BEA'],
      [820, '#F58FA9'],
      [1190, '#63C495']
    ].forEach(([x, c], i) => {
      h += `<g transform="translate(${x} 716)" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"><path class="alga" style="transform-origin:0 0" d="${i % 2 ? 'M0 0 Q-16 -40 4 -78 M2 -30 Q22 -44 20 -70 M-4 -40 Q-28 -50 -26 -74' : 'M0 0 Q14 -34 -4 -66 M0 -24 Q-22 -36 -22 -58 M2 -34 Q24 -44 26 -66'}"/></g>`;
    });
    h += '<g fill="#fff"><path d="M250 712 l5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1Z" fill="#F07A5E"/></g>';
    grupo(S, h);
    this.bol = cria(S, 'g');
    this.nadam = cria(S, 'g');
    // Submarino
    this.sub = cria(S, 'g');
    this.casco = grupo(
      this.sub,
      `<path class="helice" d="M-186 -34 q-16 34 0 68 M-186 -34 q16 34 0 68" fill="#F2B84B" stroke="#C98A12" stroke-width="4"/><rect x="-188" y="-9" width="36" height="18" rx="6" fill="#C98A12"/><path d="M-160 0 C-160 -86 -80 -104 20 -104 C120 -104 168 -60 168 0 C168 62 110 92 10 92 C-90 92 -160 70 -160 0Z" fill="#FFD45E"/><path d="M-156 24 C-140 74 -60 92 10 92 C110 92 164 66 168 8 C130 50 60 58 0 54 C-60 52 -120 48 -156 24Z" fill="#F2B84B"/><path d="M-46 -98 L-36 -146 H46 L56 -100Z" fill="#F2B84B"/><path d="M6 -146 V-186 H44" fill="none" stroke="#C98A12" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="-186" r="13" fill="#CFEFFA" stroke="#C98A12" stroke-width="5"/><circle cx="-96" cy="-14" r="22" fill="#CFEFFA" stroke="#fff" stroke-width="8"/>`
    );
    const j = cria(this.sub, 'g', { transform: 'translate(52 -16)' });
    grupo(j, '<circle r="64" fill="#A9E0F2"/>');
    const dentro = cria(j, 'g', { 'clip-path': `url(#${id}v)` });
    this.nina = new Bicho(dentro, 'nina', { esc: 0.86 });
    this.nina.y = 86;
    this.nina.gesto = 'segura';
    grupo(
      j,
      '<circle r="64" fill="none" stroke="#fff" stroke-width="11"/><path d="M-40 -34 Q-22 -54 4 -54" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".75"/>'
    );
    // Câmera na ponta do submarino
    this.cam = grupo(
      this.sub,
      '<path d="M150 34 L186 44" stroke="#C98A12" stroke-width="12" stroke-linecap="round"/><g transform="translate(200 44)"><rect x="-26" y="-20" width="50" height="40" rx="9" fill="#46507E"/><circle cx="8" r="15" fill="#7CC3EE" stroke="#fff" stroke-width="5"/><rect x="-18" y="-29" width="18" height="11" rx="3" fill="#46507E"/></g>'
    );
    this.placas = cria(S, 'g');
    this.album = cria(S, 'g');
    this.flash = cria(S, 'rect', { width: 1280, height: 760, fill: '#fff', opacity: 0 });
    this.fotosG = cria(S, 'g');
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    (this.vivos || []).forEach(v => (v.g.remove(), v.p.tira()));
    this.vivos = [];
    this.n = 0;
    this.esp = 0.5;
    this.solto = 0;
    this.alvo = null;
    this.voam = [];
    this.album.innerHTML = '';
    this.fotosG.innerHTML = '';
    this.luz = 0;
    this.bolhas = Array.from({ length: 12 }, (_, i) => ({
      x: semente(i) * 1280,
      y: semente(i + 8) * 760,
      r: 4 + semente(i + 4) * 9,
      e: cria(this.bol, 'circle', { fill: 'none', stroke: '#fff', 'stroke-width': 2.5, opacity: 0.45 })
    }));
  }
  novo() {
    const N = this.N,
      usadas = this.vivos.map(v => v.w[0]).join(''),
      nomes = Object.keys(MAR).filter(
        k => [...k].every(c => N.letras.includes(c)) && !usadas.includes(k[0]) && !(this.vistos || []).includes(k)
      ),
      cora = this.solto > 2 && this.vida < 80 && this.solto % 4 === 3,
      bicho = nomes.length > 2 ? sorte(nomes) : sorte(Object.keys(MAR));
    this.vistos = (this.vistos || []).concat(bicho).slice(-5);
    const w = nomes.length > 2 && Math.random() < 0.75 ? bicho : this.palavra(2, 4 + Math.round(N.forca * 5), usadas),
      dir = Math.random() < 0.5 ? 1 : -1,
      faixas = [150, 270, 400, 520].filter(y => !this.vivos.some(v => Math.abs(v.y0 - y) < 90)),
      g = cria(this.nadam, 'g'),
      v = {
        w,
        bicho,
        cora,
        d: 0,
        dir,
        y0: sorte(faixas.length ? faixas : [300]),
        x: dir > 0 ? -90 : 1370,
        f: Math.random() * 6,
        g,
        i: grupo(
          g,
          MAR[bicho] +
            (cora
              ? '<path transform="translate(-6 -62)" d="M0 14 C-20 2 -15 -12 -7 -12 Q-2 -12 0 -6 Q2 -12 7 -12 C15 -12 20 2 0 14Z" fill="#F46F86" stroke="#fff" stroke-width="3"/>'
              : '')
        ),
        p: new Placa(this.placas, w, { tam: 30 }),
        vel: (54 + N.forca * 58) * (0.9 + Math.random() * 0.2)
      };
    // Palavra comprida passa mais devagar: dá tempo de escrever
    v.vel *= limita(6 / Math.max(4, w.length), 0.6, 1.2);
    this.vivos.push(v);
    this.solto++;
  }
  letra(c) {
    if (c === ' ') return;
    if (!this.alvo) {
      const v = this.vivos
        .filter(x => x.w[0] === c && x.x > 40 && x.x < 1240)
        .sort((a, b) => (a.dir > 0 ? 1280 - a.x : a.x) - (b.dir > 0 ? 1280 - b.x : b.x))[0];
      if (!v) return this.errou();
      this.alvo = v;
    }
    const v = this.alvo;
    if (c !== v.w[v.d]) return this.errou();
    v.d++;
    v.p.marca(v.d);
    this.acerta();
    if (v.d === v.w.length) this.fotografa(v);
  }
  errou() {
    this.nina.sente('susto', 0.6);
    if (this.fere(Math.round(6 + this.N.forca * 5)) <= 0) this.encerra('A câmera ficou sem pilha', true);
  }
  fotografa(v) {
    this.alvo = null;
    this.vivos = this.vivos.filter(x => x !== v);
    this.luz = 1;
    toca('estouro', { tom: 9, vol: 0.5 });
    toca('sequencia', { daqui: 0.08 });
    this.nina.sente('feliz', 0.9);
    this.n++;
    const k = this.n - 1,
      g = grupo(
        this.fotosG,
        `<rect x="-58" y="-54" width="116" height="118" rx="8" fill="#fff"/><rect x="-48" y="-44" width="96" height="78" rx="4" fill="#7CC8E6"/><g transform="scale(.56)">${MAR[v.bicho]}</g><text class="legenda-f" y="54" text-anchor="middle">${v.bicho}</text>`
      );
    this.voam.push({ g, t: 0, x: v.x, y: v.y, k });
    v.g.remove();
    v.p.tira();
    this.estrelinhas(this.ar, v.x, v.y, 10, ['#fff', '#FFE58A', '#BFE9F7']);
    if (v.cora) {
      this.cura(25);
      this.fala('Mais vida!');
    } else if (this.n % 3 === 0) this.fala(sorte(['Que foto linda!', 'Sorria!', 'Essa vai para o álbum!']));
    this.setState({ prog: this.n / this.total });
    if (this.n >= this.total) setTimeout(() => this.encerra('O álbum ficou completo!'), 700);
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve;
    this.sub.setAttribute(
      'transform',
      `translate(250 ${r1(560 + (lv ? 0 : Math.sin(T * 1.1) * 12))}) rotate(${r1(lv ? 0 : Math.sin(T * 0.8) * 2.2)}) scale(1.05)`
    );
    if (F === 'fim' && !this.state.perdeu) this.nina.humor = 'feliz';
    this.nina.desenha(dt, lv);
    this.luz = Math.max(0, this.luz - dt * 3.4);
    // Clarão leve: nunca chega a branco total
    this.flash.setAttribute('opacity', r1(this.luz * (lv ? 0 : 0.34) * 100) / 100);
    if (F === 'jogo') {
      this.esp -= dt;
      const max = this.N.forca < 0.25 ? 1 : this.N.forca < 0.65 ? 2 : 3;
      if ((this.esp < 0 || !this.vivos.length) && this.vivos.length < max && this.n < this.total) {
        this.novo();
        this.esp = 3 - this.N.forca * 1.1;
      }
    }
    this.vivos = this.vivos.filter(v => {
      v.x += v.dir * v.vel * dt * (F === 'fim' ? 3 : 1);
      v.y = v.y0 + (lv ? 0 : Math.sin(T * 1.5 + v.f) * 14);
      v.g.setAttribute('transform', `translate(${r1(v.x)} ${r1(v.y)})`);
      v.i.setAttribute('transform', `scale(${v.dir * 1.4} 1.4) rotate(${r1(lv ? 0 : Math.sin(T * 1.5 + v.f + 1) * 4)})`);
      v.p.poe(limita(v.x, v.p.w / 2 + 12, 1268 - v.p.w / 2), v.y - 88);
      if (v.x > -110 && v.x < 1390) return true;
      v.g.remove();
      v.p.tira();
      if (this.alvo === v) this.alvo = null;
      if (F === 'jogo') {
        this.fala('Passou sem foto!');
        if (this.fere(9) <= 0) this.encerra('A câmera ficou sem pilha', true);
      }
      return false;
    });
    const a = this.alvo || this.vivos[0],
      pr = F === 'jogo' && a && a.x > 40 && a.x < 1240 ? a.w[a.d] : '';
    if (pr !== this.state.prox && F === 'jogo') this.setState({ prox: pr });
    this.voam = this.voam.filter(o => {
      o.t += dt / (lv ? 0.2 : 0.95);
      const k = suave(limita((o.t - 0.35) / 0.65, 0, 1)),
        ax = 60 + o.k * Math.min(66, 800 / this.total),
        s = mistura(1.35, 0.5, k);
      o.g.setAttribute(
        'transform',
        `translate(${r1(mistura(o.x, ax, k))} ${r1(mistura(o.y, 716, k))}) rotate(${r1(mistura(-6, (o.k % 3) * 5 - 5, k))}) scale(${r1(s * 100) / 100})`
      );
      return o.t < 1;
    });
    this.bolhas.forEach(b => {
      b.y -= dt * (20 + b.r * 4);
      if (b.y < -20) b.y = 780;
      b.e.setAttribute('cx', r1(b.x + (lv ? 0 : Math.sin(T + b.r) * 8)));
      b.e.setAttribute('cy', r1(b.y));
      b.e.setAttribute('r', b.r);
    });
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Fotos do fundo do mar',
      regra: 'Escreva a palavra de quem passa para a Nina tirar a foto antes que ele vá embora.',
      regra2: 'Com mais de um na tela, a primeira letra escolhe quem você quer. Quem traz um coração devolve vida.'
    });
  }
}
