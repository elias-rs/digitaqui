import { cria, grupo, limita, r1, sorte, semente } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';
import { compoe, tocaMusica, paraMusica, tocaNota } from '../nucleo/musica.js';

// A melodia é da criança: cada letra vem na pauta e soa a nota da música quando é apertada na hora.
const ALVO = 250,
  PASSO = 92;
const MUSICOS = [
  ['teo', 170, 'flauta', '#8FB4E8'],
  ['jaca', 400, 'sanfona', '#F2A93B'],
  ['bento', 640, 'microfone', '#EE5F92'],
  ['rita', 880, 'maracas', '#63B97C'],
  ['bia', 1110, 'tambor', '#8A5ED6']
];
export default class JogoBanda extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    const f = this.N.forca;
    this.folga = 0.36 - f * 0.12;
    this.min = f < 0.35 ? 4 : f < 0.7 ? 3 : 2;
    this.quantas = Math.round(26 + f * 22);
  }
  get semTrilha() {
    return true;
  }
  cor() {
    return 'lilas';
  }
  componentWillUnmount() {
    clearTimeout(this.tb);
    super.componentWillUnmount();
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C3F86"/><stop offset=".6" stop-color="#8A6BB8"/><stop offset="1" stop-color="#F2A58E"/></linearGradient><radialGradient id="${id}l"><stop offset="0" stop-color="#FFF2B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFF2B0" stop-opacity="0"/></radialGradient>`;
    let h = `<rect width="1280" height="760" fill="url(#${id}c)"/>`;
    for (let i = 0; i < 40; i++)
      h += `<circle class="cintilaj" style="animation-delay:-${Math.round(semente(i) * 3000)}ms" cx="${r1(semente(i) * 1280)}" cy="${r1(80 + semente(i + 60) * 230)}" r="${r1(1 + semente(i + 30) * 1.7)}" fill="#fff"/>`;
    h +=
      '<circle cx="1120" cy="170" r="46" fill="#FFF6DC"/><path d="M-20 480 C160 400 330 440 520 460 C780 400 1000 420 1300 470 V780 H-20Z" fill="#5B5A9C"/>';
    // Brejo: água, vitórias-régias e taboas
    h +=
      '<path d="M-20 560 C300 540 900 540 1300 560 V780 H-20Z" fill="#4B7FA8"/><path d="M-20 600 q40 -10 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#7FB4D4" stroke-width="4" opacity=".6"/>';
    h +=
      '<g fill="none" stroke="#3B6B58" stroke-width="8" stroke-linecap="round"><path d="M20 760 Q30 600 14 500 M52 760 Q46 640 66 560 M1262 760 Q1250 610 1268 510 M1226 760 Q1236 650 1214 580"/></g><g fill="#7A5038"><rect x="4" y="440" width="20" height="66" rx="10"/><rect x="57" y="504" width="18" height="60" rx="9"/><rect x="1258" y="452" width="20" height="64" rx="10"/><rect x="1205" y="524" width="18" height="60" rx="9"/></g>';
    // Varal de lâmpadas
    h += '<path d="M-20 300 Q320 400 640 316 Q960 400 1300 300" fill="none" stroke="#2E2F63" stroke-width="4"/>';
    grupo(S, h);
    this.lamp = Array.from({ length: 13 }, (_, i) => {
      const t = (i + 0.5) / 13,
        k = t < 0.5 ? t * 2 : t * 2 - 1,
        y = 302 + Math.sin(k * Math.PI) * 46 + 12;
      return grupo(S, `<circle r="34" fill="url(#${id}l)"/><circle r="9" fill="${['#FFE58A', '#F9B7C8', '#A5E3D0'][i % 3]}"/>`, {
        transform: `translate(${r1(t * 1280)} ${r1(y)})`,
        opacity: 0.5
      });
    });
    // Músicos, cada um na sua vitória-régia
    this.mus = MUSICOS.map(([b, x, inst, cor], i) => {
      const y = 660 + (i % 2 ? 24 : -6),
        g = cria(S, 'g');
      grupo(
        g,
        `<ellipse cx="${x}" cy="${y + 10}" rx="122" ry="30" fill="#3F8F67"/><ellipse cx="${x}" cy="${y + 3}" rx="118" ry="27" fill="#5DB583"/><path d="M${x} ${y + 3} l96 -14 l8 14Z" fill="#4B7FA8"/>`
      );
      const B = new Bicho(cria(g, 'g'), b, { esc: 1.22 });
      B.x = x;
      B.y = y + 6;
      B.t = i;
      const mesa = {
        tambor:
          '<path d="M-40 -44 V-8 Q0 12 40 -8 V-44Z" fill="#E5604E"/><path d="M-40 -38 L-20 0 L0 -36 L20 0 L40 -38" fill="none" stroke="#FFD45E" stroke-width="4"/><ellipse cy="-44" rx="40" ry="13" fill="#FFF3D6"/>',
        microfone:
          '<path d="M0 0 V-74" stroke="#2E2F63" stroke-width="6"/><ellipse cy="0" rx="24" ry="6" fill="#2E2F63"/><circle cy="-80" r="11" fill="#D9DEEE"/>',
        flauta: '<path d="M-4 -78 L44 -58" stroke="#F2D28A" stroke-width="10" stroke-linecap="round"/>',
        sanfona:
          '<g class="fole"><rect x="-38" y="-62" width="76" height="40" fill="#fff"/><path d="M-22 -62 V-22 M-10 -62 V-22 M2 -62 V-22 M14 -62 V-22 M26 -62 V-22" stroke="#E5604E" stroke-width="5"/></g><rect x="-52" y="-66" width="20" height="48" rx="6" fill="#E5604E"/><rect x="32" y="-66" width="20" height="48" rx="6" fill="#E5604E"/>',
        maracas: ''
      }[inst];
      const obj = grupo(g, mesa, { transform: `translate(${x} ${y + 8}) scale(1.22)` });
      return { B, x, y, inst, cor, obj, toca: 0 };
    });
    // A pauta
    grupo(
      S,
      '<rect x="60" y="118" width="1160" height="132" rx="40" fill="#fff"/><path d="M130 156 H1190 M130 184 H1190 M130 212 H1190" stroke="#D9D2EE" stroke-width="4" stroke-linecap="round"/>'
    );
    this.aro = grupo(S, `<circle r="46" fill="#FFF3C9" stroke="#F2B01E" stroke-width="8"/>`, { transform: `translate(${ALVO} 184)` });
    this.notasG = cria(S, 'g');
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.notasG.innerHTML = '';
    this.P = compoe('banda', this.N.forca);
    // As notas da melodia viram letras, com espaço suficiente entre elas para o nível
    const L = [...this.N.letras].sort(() => Math.random() - 0.5).slice(0, this.N.forca < 0.3 ? 4 : this.N.forca < 0.6 ? 8 : 30),
      T = [];
    let volta = 0,
      ult = -99;
    while (T.length < this.quantas && volta < 4) {
      for (const e of this.P.ev) {
        const t = e.t + volta * this.P.fim;
        if (!e.canta || t - ult < this.min) continue;
        ult = t;
        T.push({ ...e, t });
        if (T.length >= this.quantas) break;
      }
      volta++;
    }
    const ms = T.map(n => n.m),
      a = Math.min(...ms),
      b = Math.max(...ms);
    // Nos níveis altos, as letras formam palavras
    let fio = '';
    this.notas = T.map((n, i) => {
      let c;
      if (this.N.forca >= 0.5) {
        if (!fio) fio = this.palavra(3, 7);
        c = fio[0];
        fio = fio.slice(1);
      } else
        do c = sorte(L);
        while (i && L.length > 1 && c === this.antes);
      this.antes = c;
      const m = limita(Math.floor(((n.m - a) / Math.max(1, b - a + 1)) * 5), 0, 4),
        g = grupo(
          this.notasG,
          `<path d="M28 -4 V-52 q18 6 16 24" fill="none" stroke="${MUSICOS[m][3]}" stroke-width="7" stroke-linecap="round"/><circle r="34" fill="${MUSICOS[m][3]}"/><circle r="34" fill="none" stroke="#fff" stroke-width="4"/><text class="letra-b" text-anchor="middle" y="14">${c.toUpperCase()}</text>`
        );
      return { ...n, c, mus: m, g, y: 184 + (2 - m) * 9 };
    });
    this.i = 0;
    this.pos = -8;
    this.t0 = 0;
  }
  comeca() {
    super.comeca();
    // Um compasso de espera e a banda entra junto com a pauta
    const esp = 8 * this.P.seg + 0.6;
    this.t0 = performance.now() + (esp + 0.14) * 1000;
    this.ultimo = performance.now();
    tocaMusica('banda', this.N.forca, { semVoz: true, atraso: esp });
    this.conta0 = -9;
    this.fala('Prepare os dedos...');
  }
  // Depois de uma pausa, a música volta do ponto certo
  retoma(ms) {
    if (this.state.fase !== 'jogo') return;
    this.t0 += ms;
    this.ultimo = performance.now();
    const p = (performance.now() - this.t0) / 1000 / this.P.seg;
    tocaMusica('banda', this.N.forca, p > 0 ? { semVoz: true, de: p } : { semVoz: true, atraso: -p * this.P.seg });
  }
  letra(c) {
    if (c === ' ') return;
    const n = this.notas[this.i];
    if (!n) return;
    const d = (this.pos - n.t) * this.P.seg;
    // Muito cedo não conta nem como erro: a nota ainda está longe
    if (d < -this.folga * 1.9) {
      if (c !== n.c) this.errou();
      return;
    }
    if (c !== n.c) return this.errou();
    this.i++;
    const certo = Math.abs(d) < this.folga * 0.45;
    n.foi = 1;
    this.acerta(certo ? 3 : 1);
    tocaNota({ i: 'marimba', m: n.m, d: n.d, v: 0.95 }, this.P.seg);
    const M = this.mus[n.mus];
    M.toca = 0.5;
    M.B.sente('feliz', 0.7);
    M.B.pula(0.55);
    this.brilho = 1;
    if (certo) {
      this.certas = (this.certas || 0) + 1;
      this.estrelinhas(this.ar, ALVO, 184, 9, ['#FFE58A', '#fff', n.cor || '#F9A8C2']);
      if (this.certas % 8 === 0) {
        this.fala(sorte(['No ritmo!', 'Que ouvido!', 'A plateia adorou!']));
        if (this.vida < 100) this.cura(15);
      }
    }
    this.setState({ prog: this.i / this.notas.length });
  }
  // As notas certas já são o som do jogo
  get temNotas() {
    return true;
  }
  errou() {
    this.mus.forEach(m => m.B.sente('susto', 0.4));
    if (this.fere(Math.round(5 + this.N.forca * 4)) <= 0) {
      paraMusica(0.4);
      this.encerra('A banda parou para afinar', true);
    }
  }
  quadro(dt) {
    const F = this.state.fase,
      T = this.T,
      lv = this.leve,
      ag = performance.now();
    if (F === 'jogo' && this.t0) {
      // Janela escondida ou computador engasgado: a pauta espera
      if (ag - this.ultimo > 700) this.retoma(ag - this.ultimo);
      this.ultimo = ag;
      this.pos = (ag - this.t0) / 1000 / this.P.seg;
      // Contagem antes da primeira nota
      const k = Math.floor(this.pos / 2);
      if (this.pos < 0 && this.pos > -8 && k !== this.conta0) {
        this.conta0 = k;
        toca('toque', { tom: k === -1 ? 7 : 0 });
      }
    }
    const n = this.notas[this.i];
    if (F === 'jogo' && n && (this.pos - n.t) * this.P.seg > this.folga) {
      n.foi = -1;
      this.i++;
      this.fala('Escapou uma nota');
      if (this.fere(Math.round(5 + this.N.forca * 4)) <= 0) this.encerra('A banda parou para afinar', true);
    }
    if (F === 'jogo' && this.i >= this.notas.length && !this.fecha) {
      this.fecha = true;
      this.mus.forEach(m => (m.B.humor = m.B.fixo = 'feliz'));
      this.tb = setTimeout(() => {
        this.fecha = false;
        this.encerra('A plateia aplaudiu de pé!');
      }, 1100);
    }
    this.notas.forEach((o, i) => {
      const x = ALVO + (o.t - this.pos) * PASSO;
      if (o.foi === 1) {
        o.some = (o.some || 0) + dt * 3.2;
        const M = MUSICOS[o.mus];
        o.g.setAttribute(
          'transform',
          `translate(${r1(ALVO + (M[1] - ALVO) * o.some)} ${r1(184 + 300 * o.some * o.some)}) scale(${r1(Math.max(0.2, 1 - o.some * 0.7) * 100) / 100})`
        );
        o.g.setAttribute('opacity', o.some > 1 ? 0 : 1);
      } else {
        const v = x > 1210 || x < 70 ? 0 : o.foi === -1 ? 0.3 : 1;
        o.g.setAttribute('opacity', v);
        if (v) o.g.setAttribute('transform', `translate(${r1(x)} ${o.y}) scale(${i === this.i && F === 'jogo' ? 1.12 : 1})`);
      }
    });
    this.brilho = Math.max(0, (this.brilho || 0) - dt * 3);
    const pul = lv ? 0 : Math.max(0, 1 - ((((this.pos % 4) + 4) % 4) / 4) * 3) * 0.06;
    this.aro.setAttribute('transform', `translate(${ALVO} 184) scale(${r1((1 + pul + this.brilho * 0.2) * 100) / 100})`);
    this.lamp.forEach((e, i) =>
      e.setAttribute(
        'opacity',
        r1((0.45 + (Math.floor(this.pos / 2) % 3 === i % 3 && F === 'jogo' ? 0.5 : 0) + this.brilho * 0.2) * 100) / 100
      )
    );
    this.mus.forEach((m, i) => {
      m.toca = Math.max(0, m.toca - dt);
      m.B.gesto = m.toca
        ? m.inst === 'tambor' || m.inst === 'maracas'
          ? 'toca'
          : m.inst === 'microfone'
            ? 'festa'
            : 'segura'
        : m.inst === 'maracas' || m.inst === 'tambor'
          ? ''
          : 'segura';
      // Todos balançam no compasso
      m.B.vai = lv ? 0 : Math.sin((F === 'jogo' ? this.pos * 0.785 : T * 2) + i) * 5;
      m.B.desenha(dt, lv);
      const fole = m.obj.querySelector('.fole');
      if (fole) fole.setAttribute('transform', `scale(${r1((1 + (m.toca ? Math.sin(m.toca * 12) * 0.12 : 0)) * 100) / 100} 1)`);
      if (m.inst === 'maracas' && !m.fez) {
        m.fez = true;
        m.B.item.innerHTML =
          '<path d="M0 0 L10 -22" stroke="#A5714A" stroke-width="6" stroke-linecap="round"/><ellipse cx="13" cy="-34" rx="13" ry="15" fill="#F2A93B"/>';
      }
    });
    const pr = F === 'jogo' && this.notas[this.i] && ALVO + (this.notas[this.i].t - this.pos) * PASSO < 1210 ? this.notas[this.i].c : '';
    if (pr !== this.state.prox && F === 'jogo') this.setState({ prox: pr });
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Banda do brejo',
      regra: 'As letras vêm pela pauta. Aperte cada uma quando ela entrar no círculo dourado.',
      regra2: 'Na hora certa, a nota soa e o músico toca. Com o som ligado, você toca a música inteira!'
    });
  }
}
