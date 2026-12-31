import { loja, sessao, livre, concluiLivre } from '../nucleo/loja.js';
import { pista, velocidade, duracao, fonte, centena } from '../dados/semfreios.js';
import { cria, grupo, limita, r1, Boneco } from '../nucleo/desenho.js';
import { Comum } from '../nucleo/comum.js';
import { toca, tecla, degrau } from '../nucleo/som.js';
import { tocaMusica, paraMusica } from '../nucleo/musica.js';
import { premia } from '../nucleo/premios.js';
import { logo } from '../nucleo/festa.js';

// Uma pista de palavras que não para. Quem ficar para trás perde a palavra; ninguém precisa acertar tudo.
const MIN = 70;
export default class SemFreios extends Comum {
  constructor(p) {
    super(p);
    let q = {};
    try {
      q = JSON.parse(sessao.getItem('digitaqui-livre')) || {};
    } catch (e) {}
    this.modo = q.modo || 'basico';
    this.n = Math.max(151, Math.min(q.n || livre(this.modo).ate + 1, livre(this.modo).ate + 1));
    this.k = this.modo === 'infantil';
    this.campoEl = null;
    this.campo = el => {
      this.campoEl = el;
    };
    this.fita = el => {
      this.fitaEl = el;
      if (el) this.mede();
    };
    this.cenario = el => {
      if (el && el !== this.cenaEl) this.monta(el);
      this.cenaEl = el;
    };
    // Demora de propósito: quem ainda está digitando não pode apertar o botão sem querer
    this.focar = el => {
      if (el) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 1600);
    };
    this.state = Object.assign({ ap: this.lerAp(p) }, this.prepara());
  }
  doce() {
    return this.k;
  }
  cor() {
    return this.k ? 'n0' : 'n' + (centena(this.n) % 3);
  }
  alvoTecla() {
    return this.state.fim ? null : this.campoEl;
  }
  prepara() {
    this.P = pista(this.n);
    this.vel = velocidade(this.modo, this.n);
    this.dur = duracao(this.modo, this.n);
    this.fonte = fonte(this.modo, this.n);
    this.W = [];
    this.i = 0;
    this.borda = -16;
    this.certos = this.total = this.pontos = this.boas = this.perdidas = 0;
    this.combo = this.melhor = this.toques = this.errosT = 0;
    this.seg = 0;
    this.enche();
    return { cur: '', i: 0, comecou: false, fim: false, resta: this.dur, pct: 100, combo: 0, pontos: 0, res: null };
  }
  enche() {
    let c = this.W.length ? this.W[this.W.length - 1].f + 2 : 0;
    while (this.W.length < this.i + 26) {
      const w = this.fonte();
      this.W.push({ w, c, f: c + w.length, d: null });
      c += w.length + 1.6;
    }
  }
  componentDidMount() {
    super.componentDidMount();
    if (this.k) tocaMusica('semfreios', Math.min(1, 0.25 + centena(this.n) * 0.25));
    let u = performance.now();
    const laco = t => {
      this.raf = requestAnimationFrame(laco);
      const dt = Math.max(0, Math.min(0.1, (t - u) / 1000));
      u = t;
      if (!this.state.apAberta) this.quadro(dt);
    };
    this.raf = requestAnimationFrame(laco);
    this.redim = () => this.mede();
    window.addEventListener('resize', this.redim);
  }
  componentWillUnmount() {
    this.desligaTeclas();
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.redim);
    paraMusica();
  }
  mede() {
    if (!this.fitaEl) return;
    const m = this.fitaEl.querySelector('.medida-r');
    this.cw = m.getBoundingClientRect().width / 10 || 20;
    this.larg = this.fitaEl.parentNode.clientWidth / this.cw;
  }
  // ----- O que a pessoa digita -----
  digita(v) {
    const s = this.state;
    if (s.fim) return;
    if (!s.comecou && v.trim()) {
      this.setState({ comecou: true });
      toca('lanca');
    }
    const W = this.W[this.i],
      antes = this.cur || '';
    if (/\s$/.test(v)) {
      const d = v.trim();
      this.campoEl.value = '';
      if (d) this.fecha(d, true);
      return;
    }
    v = v.slice(0, W.w.length + 3);
    if (this.campoEl.value !== v) this.campoEl.value = v;
    if (v.length > antes.length)
      for (let k = antes.length; k < v.length; k++) {
        this.toques++;
        if (v[k] === W.w[k]) {
          this.combo++;
          this.melhor = Math.max(this.melhor, this.combo);
          this.pontos += Math.round(10 * Math.min(3, 1 + Math.floor(this.combo / 25) * 0.25));
          this.k ? toca('acerto', { tom: degrau((this.combo - 1) % 8), vol: 0.8 }) : tecla(v[k]);
          if (this.combo % 50 === 0) toca('sequencia');
        } else {
          this.errosT++;
          this.combo = 0;
          this.susto = 0.4;
          toca('erro');
        }
      }
    else if (v.length < antes.length) toca('apaga');
    this.cur = v;
    this.setState({ cur: v, combo: this.combo, pontos: this.pontos });
  }
  // A palavra saiu da vez: por espaço ou porque a pista passou
  fecha(d, porEspaco) {
    const W = this.W[this.i];
    let c = 0;
    for (let k = 0; k < W.w.length; k++) if (d[k] === W.w[k]) c++;
    const inteira = d === W.w;
    W.d = d;
    this.certos += c + (porEspaco && c ? 1 : 0);
    this.total += W.w.length + 1;
    if (inteira) {
      this.boas++;
      if (porEspaco && !this.k) tecla(' ');
      this.pulo = true;
    } else {
      this.perdidas++;
      if (!porEspaco) {
        this.combo = 0;
        this.susto = 0.5;
        toca('volta', { vol: 0.8 });
      } else if (c < W.w.length) this.combo = 0;
    }
    this.i++;
    this.cur = '';
    if (this.campoEl) this.campoEl.value = '';
    this.enche();
    this.setState({ i: this.i, cur: '', combo: this.combo, pct: this.pct() });
  }
  pct() {
    return this.total ? Math.round((this.certos / this.total) * 100) : 100;
  }
  quadro(dt) {
    const s = this.state,
      corre = s.comecou && !s.fim;
    let v = 0;
    if (corre) {
      this.seg += dt;
      const p = this.seg / this.dur,
        vento = this.P.vento ? 1 + 0.42 * Math.sin(this.seg * 0.9) : 1;
      // A lição começa um pouco abaixo da velocidade e termina um pouco acima
      v = ((this.vel * 5) / 60) * (0.86 + 0.26 * p) * vento;
      this.borda += v * dt;
      const c = this.W[this.i].c + (this.cur || '').length,
        folga = (this.larg || 45) * 0.52;
      // Quem está muito na frente puxa a pista: mais palavras e mais pontos
      if (c - this.borda > folga) this.borda += (c - this.borda - folga) * (1 - Math.exp(-5 * dt));
      while (this.borda > this.W[this.i].f + 0.6) this.fecha(this.cur || '', false);
      const resta = Math.max(0, Math.ceil(this.dur - this.seg));
      if (resta !== s.resta) {
        this.setState({ resta });
        if (resta <= 5 && resta) toca('passo');
      }
      if (this.seg >= this.dur) return this.termina();
    }
    if (this.fitaEl) this.fitaEl.style.transform = 'translate3d(' + r1(-(this.borda - 1.5) * (this.cw || 20)) + 'px,0,0)';
    this.pinta(dt, v);
  }
  termina() {
    // A palavra pela metade não conta nem a favor nem contra
    const pct = this.pct(),
      ppm = Math.round(this.certos / 5 / (this.dur / 60)),
      r = concluiLivre(this.modo, this.n, { pct, pontos: this.pontos, palavras: this.boas });
    paraMusica(0.8);
    if (!this.k) toca(!r.ok ? 'quase' : r.bate ? 'recorde' : 'conclui');
    const res = { pct, ppm, ok: r.ok, bate: r.bate, boas: this.boas, perdidas: this.perdidas, melhor: this.melhor, pontos: this.pontos };
    this.setState({ fim: true, res });
    if (this.k) {
      premia({ livre: true, pct, ppm, prec: pct, seguidos: this.melhor, recorde: r.bate });
      logo();
    }
  }
  // ----- A pista desenhada: criança correndo da Nuvem Soneca, ou uma estrada sóbria nos outros modos -----
  monta(el) {
    el.innerHTML = '';
    const S = cria(el, 'svg', {
      viewBox: '0 0 1280 210',
      preserveAspectRatio: 'xMidYMax slice',
      width: '100%',
      height: '100%',
      'aria-hidden': 'true'
    });
    this.cam = [];
    const faixa = (html, k, w) => {
      const g = cria(S, 'g');
      grupo(g, html);
      grupo(g, html, { transform: `translate(${w} 0)` });
      this.cam.push({ g, k, w });
    };
    this.x = 0;
    this.T = 0;
    if (this.k) {
      cria(S, 'rect', { width: 1280, height: 210, fill: ['#BDE6F7', '#FFD9B8', '#C9B9F5', '#3E4A8C'][centena(this.n) % 4] });
      faixa(
        '<path d="M0 150 C160 90 300 110 420 136 C600 80 800 90 940 130 C1080 90 1200 110 1280 150 V210 H0Z" fill="#fff" opacity=".4"/>',
        0.15,
        1280
      );
      let a = '';
      for (let i = 0; i < 7; i++)
        a += `<g transform="translate(${i * 183 + 40} 172)"><path d="M0 0 V-46" stroke="#8A6A4C" stroke-width="12"/><circle cy="-66" r="${30 + (i % 3) * 6}" fill="${['#6FBF8B', '#F9B94E', '#F58FA9'][i % 3]}"/></g>`;
      faixa(a, 0.5, 1281);
      cria(S, 'path', { d: 'M0 172 H1280 V210 H0Z', fill: '#7FBE78' });
      faixa(
        Array.from(
          { length: 10 },
          (_, i) => `<path d="M${i * 128 + 14} 190 h60" stroke="#A9DB9A" stroke-width="7" stroke-linecap="round"/>`
        ).join(''),
        1,
        1280
      );
      let h = { quem: 'menina', pele: 'moreno' };
      try {
        Object.assign(h, JSON.parse(loja.getItem('digitaqui-heroi') || '{}'));
      } catch (e) {}
      this.b = new Boneco(cria(S, 'g'), h);
      this.b.y = 186;
      this.nuvem = grupo(
        S,
        '<path d="M-150 60 C-196 60 -200 4 -150 0 C-146 -50 -72 -62 -46 -26 C-8 -60 62 -40 56 8 C92 20 82 62 44 62Z" fill="#8E93D6"/><path d="M-130 44 C-120 60 20 60 40 46" fill="none" stroke="#7378BE" stroke-width="8" stroke-linecap="round"/><path d="M-34 4 q10 8 20 0 M10 4 q10 8 20 0" fill="none" stroke="#2B2B5A" stroke-width="5" stroke-linecap="round"/><ellipse cx="0" cy="24" rx="9" ry="11" fill="#2B2B5A"/><g class="zes" fill="#fff" font-family="sans-serif" font-weight="800"><text x="58" y="-14" font-size="26">z</text><text x="78" y="-34" font-size="19">z</text></g>'
      );
    } else {
      const c = i => `var(--${i})`;
      cria(S, 'rect', { width: 1280, height: 210, style: `fill: ${c('c2')}; opacity: .55` });
      faixa(
        Array.from(
          { length: 16 },
          (_, i) =>
            `<path d="M${i * 80 + 20} 150 V${150 - 24 - ((i * 37) % 60)}" style="stroke: var(--marca); opacity: .2" stroke-width="34"/>`
        ).join(''),
        0.3,
        1280
      );
      cria(S, 'path', { d: 'M0 150 H1280 V210 H0Z', style: 'fill: var(--marca); opacity: .9' });
      faixa(
        Array.from(
          { length: 10 },
          (_, i) =>
            `<path d="M${i * 128 + 14} 180 h64" style="stroke: var(--na-marca)" stroke-width="6" stroke-linecap="round" opacity=".7"/>`
        ).join(''),
        1,
        1280
      );
      // O marcador é uma tecla; atrás vem a faixa que apaga a pista
      this.carro = grupo(
        S,
        '<g class="rastro-r"><path d="M-150 2 H-52 M-120 -16 H-52 M-104 20 H-52" style="stroke: var(--marca)" stroke-width="5" stroke-linecap="round" opacity=".5"/></g><rect x="-40" y="-38" width="80" height="76" rx="17" style="fill: var(--g2)"/><rect x="-40" y="-44" width="80" height="72" rx="17" style="fill: var(--cartao); stroke: var(--g-linha)" stroke-width="2"/><path d="M-14 -20 L2 -8 -14 4 M6 -20 L22 -8 6 4" fill="none" style="stroke: var(--marca)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'
      );
      this.nuvem = grupo(
        S,
        '<path d="M-1400 -130 H0 V40 H-1400Z" style="fill: var(--erro-f)" opacity=".2"/><path d="M0 -130 V40" style="stroke: var(--erro-f)" stroke-width="6"/>'
      );
    }
  }
  pinta(dt, v) {
    if (!this.cam) return;
    const s = this.state,
      lv = s.ap.visual === 'leve' || (this.calmo ??= window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.T += dt;
    this.x += v * dt * 34;
    if (!lv || s.comecou)
      this.cam.forEach(c => c.g.setAttribute('transform', `translate(${r1(-((this.x * (lv ? c.k * 0.3 : c.k)) % c.w))} 0)`));
    // Vantagem sobre a pista: 0 é o limite, 1 é bem na frente
    const W = this.W[this.i],
      f = s.comecou ? limita((W.c + (this.cur || '').length - this.borda) / ((this.larg || 45) * 0.52), 0, 1) : 0.6;
    this.f = (this.f ?? f) + (f - (this.f ?? f)) * (1 - Math.exp(-4 * dt));
    this.susto = Math.max(0, (this.susto || 0) - dt);
    const x = 430 + this.f * 420;
    if (this.k) {
      const b = this.b,
        t = this.T * (6 + v * 1.1);
      if (this.pulo && b.alt <= 0) this.vy = 270;
      this.pulo = false;
      if (this.vy || b.alt > 0) {
        b.alt += this.vy * dt;
        this.vy -= 900 * dt;
        if (b.alt <= 0) b.alt = this.vy = 0;
      }
      b.x = x;
      b.rosto = this.susto ? 'susto' : s.fim ? (s.res && s.res.ok ? 'feliz' : 'foco') : s.combo > 30 ? 'feliz' : 'sorri';
      if (s.fim) s.res.ok ? b.festeja() : b.parado();
      else if (!s.comecou) b.parado();
      else if (b.alt > 2) b.voa(0.3);
      else
        b.alvo(
          {
            hy: Math.abs(Math.sin(t)) * 5,
            hx: 0,
            lean: 0.24,
            cab: -0.1,
            ax: Math.sin(t) * 30,
            ay: 22,
            bx: -Math.sin(t) * 30,
            by: 22,
            ex: Math.sin(t) * 30,
            ey: -Math.max(0, Math.cos(t)) * 22,
            dx: -Math.sin(t) * 30,
            dy: -Math.max(0, -Math.cos(t)) * 22
          },
          30
        );
      b.desenha(dt);
      this.nuvem.setAttribute('transform', `translate(${r1(x - 150 - this.f * 330)} ${r1(118 + (lv ? 0 : Math.sin(this.T * 2) * 6))})`);
    } else {
      this.carro.setAttribute('transform', `translate(${r1(x)} ${r1(140 + (this.susto && !lv ? Math.sin(this.T * 60) * 4 : 0))})`);
      this.nuvem.setAttribute('transform', `translate(${r1(x - 90 - this.f * 420)} 170)`);
    }
  }
  de(n) {
    this.n = n;
    sessao.setItem('digitaqui-livre', JSON.stringify({ modo: this.modo, n }));
    this.cenaEl && this.monta(this.cenaEl);
    this.cur = '';
    this.f = undefined;
    this.setState(this.prepara());
    if (this.k) tocaMusica('semfreios', Math.min(1, 0.25 + centena(this.n) * 0.25));
    setTimeout(() => {
      this.mede();
      if (this.campoEl) {
        this.campoEl.value = '';
        this.campoEl.focus({ preventScroll: true });
      }
    }, 60);
  }
  renderVals() {
    const s = this.state,
      R = s.res || {},
      pct = s.pct,
      cor = (w, d, vez) => {
        const o = [];
        for (let k = 0; k < Math.max(w.length, (d || '').length); k++)
          o.push({
            t: w[k] || d[k],
            c: k < (d || '').length ? (d[k] === w[k] ? 'ok' : 'mal') : vez && k === d.length ? 'at' : d !== null && !vez ? 'foi' : ''
          });
        if (vez && d.length >= w.length) o.push({ t: '\u00a0', c: 'at' });
        return o;
      };
    return {
      ...this.valsAp(),
      titulo: 'Lição ' + this.n + ': ' + this.P.nome,
      sub: 'Sem freios, ' + this.vel + ' palavras por minuto',
      oq: this.P.oq,
      crianca: this.k,
      adulto: !this.k,
      jogando: !s.fim,
      fim: s.fim,
      fimC: s.fim && this.k,
      fimA: s.fim && !this.k,
      espera: !s.comecou && !s.fim,
      resta: s.resta,
      urg: 'conta-r' + (s.resta <= 10 && s.comecou ? ' pouca' : ''),
      pct,
      pctW: pct + '%',
      pctC: 'medidor' + (pct >= MIN ? ' bom' : ''),
      combo: s.combo,
      temCombo: s.combo >= 10,
      pontos: s.pontos,
      cenario: this.cenario,
      fita: this.fita,
      campo: this.campo,
      falar: this.W.slice(s.i, s.i + 4)
        .map(x => x.w)
        .join(' '),
      palavras: this.W.slice(Math.max(0, s.i - 4), s.i + 22).map((x, j) => {
        const k = Math.max(0, s.i - 4) + j,
          vez = k === s.i;
        return { x: 'left: ' + x.c + 'ch', c: 'pal-r' + (vez ? ' vez' : ''), l: cor(x.w, vez ? s.cur : x.d, vez) };
      }),
      aoDigitar: e => {
        if (e.nativeEvent && e.nativeEvent.isComposing) return;
        this.digita(e.target.value);
      },
      aoCompor: e => this.digita(e.target.value),
      tecla: e => {
        this.detecta(e);
        if (e.key === 'Enter') e.preventDefault();
      },
      refocar: () => this.campoEl && this.campoEl.focus({ preventScroll: true }),
      // Resultado
      passou: !!R.ok,
      naoPassou: s.fim && !R.ok,
      recorde: !!R.bate,
      leveE: s.ap.visual === 'leve',
      est: R.pct >= 95 ? 5 : R.pct >= 85 ? 4 : R.pct >= MIN ? 3 : R.pct >= 50 ? 2 : 1,
      total: R.pontos || 0,
      fimT: R.ok ? (R.pct >= 95 ? 'Impressionante!' : R.pct >= 85 ? 'Que corrida!' : 'Passou!') : 'Quase lá',
      fimS: R.ok
        ? 'A lição ' + (this.n + 1) + ' está aberta.'
        : 'Faltaram ' + (MIN - (R.pct || 0)) + ' pontos para os 70%. Deixe a palavra difícil passar e siga em frente.',
      pctF: R.pct || 0,
      medC: [
        { n: 'Acertos', v: R.pct || 0, u: '%' },
        { n: 'Palavras', v: R.boas || 0, u: 'certas' },
        { n: 'Seguidos', v: R.melhor || 0, u: 'acertos' }
      ],
      medA: [
        [R.ppm || 0, 'palavras por minuto'],
        [R.boas || 0, 'palavras certas'],
        [R.perdidas || 0, 'escaparam'],
        [R.melhor || 0, 'acertos seguidos'],
        [R.pontos || 0, 'pontos']
      ].map(x => ({ v: x[0], n: x[1] })),
      proxT: 'Lição ' + (this.n + 1),
      proxima: () => this.de(this.n + 1),
      repetir: () => this.de(this.n),
      focar: this.focar
    };
  }
}
