// ===== Motor dos minigames: desenho em SVG, sem biblioteca. O mesmo motor serve a todos. =====
export const NS = 'http://www.w3.org/2000/svg';
export const cria = (pai, tag, at, txt) => {
  const e = document.createElementNS(NS, tag);
  for (const k in at || {}) e.setAttribute(k, at[k]);
  if (txt !== undefined) e.textContent = txt;
  if (pai) pai.appendChild(e);
  return e;
};
export const grupo = (pai, html, at) => {
  const g = cria(pai, 'g', at);
  if (html) g.innerHTML = html;
  return g;
};
export const poe = (e, at) => {
  for (const k in at) e.setAttribute(k, at[k]);
};
export const mistura = (a, b, t) => a + (b - a) * t,
  limita = (v, a, b) => Math.max(a, Math.min(b, v)),
  suave = t => t * t * (3 - 2 * t),
  r1 = v => Math.round(v * 10) / 10;
export const sorte = a => a[Math.floor(Math.random() * a.length)],
  semente = n => {
    const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
    return x - Math.floor(x);
  };
export const PELES = {
  claro: ['#F2C7A8', '#E0A987'],
  medio: ['#D49C76', '#BC8059'],
  moreno: ['#A8714E', '#8D5A3B'],
  escuro: ['#7A5039', '#613D2A']
};
export const DEDO = {
  q: 'mínimo esquerdo',
  a: 'mínimo esquerdo',
  z: 'mínimo esquerdo',
  w: 'anelar esquerdo',
  s: 'anelar esquerdo',
  x: 'anelar esquerdo',
  e: 'médio esquerdo',
  d: 'médio esquerdo',
  c: 'médio esquerdo',
  r: 'indicador esquerdo',
  f: 'indicador esquerdo',
  v: 'indicador esquerdo',
  t: 'indicador esquerdo',
  g: 'indicador esquerdo',
  b: 'indicador esquerdo',
  y: 'indicador direito',
  h: 'indicador direito',
  n: 'indicador direito',
  u: 'indicador direito',
  j: 'indicador direito',
  m: 'indicador direito',
  i: 'médio direito',
  k: 'médio direito',
  o: 'anelar direito',
  l: 'anelar direito',
  p: 'mínimo direito',
  ' ': 'polegar'
};
export const CORD = { mínimo: 'f5', anelar: 'f4', médio: 'f3', 'indicador esquerdo': 'f2e', 'indicador direito': 'f2d', polegar: 'f1' };
export const corDedo = l => {
  const d = DEDO[l] || '';
  return CORD[d] || CORD[d.split(' ')[0]] || '';
};

// ----- Criança com esqueleto: quadril, tronco, ombros, cotovelos, joelhos e pés. A pose persegue o alvo, por isso nada trava. -----
export class Boneco {
  constructor(pai, o) {
    this.g = cria(pai, 'g');
    this.sombra = cria(this.g, 'ellipse', { rx: 26, ry: 6, fill: '#0b2a23', opacity: 0.16 });
    this.x = 0;
    this.y = 0;
    this.alt = 0;
    this.esc = 1;
    this.vira = 1;
    this.rosto = 'sorri';
    this.t = Math.random() * 9;
    this.p = { hy: 0, hx: 0, lean: 0, cab: 0, ax: -6, ay: 42, bx: 8, by: 42, ex: -9, ey: 0, dx: 9, dy: 0 };
    this.v = {};
    this.mola = { x: 0, y: 0, vx: 0, vy: 0 };
    this.veste(o);
  }
  veste(o) {
    this.o = o;
    const [pe, pe2] = PELES[o.pele] || PELES.moreno,
      menina = o.quem !== 'menino',
      blusa = menina ? '#F9B94E' : '#4FBE86',
      blusa2 = menina ? '#F4A02E' : '#37A672',
      cal = menina ? '#5A8FE0' : '#E98A63',
      cab = '#3A2620',
      cab2 = '#553A30',
      tenis = menina ? '#F07A97' : '#5A8FE0';
    if (this.c) this.c.remove();
    const c = (this.c = cria(this.g, 'g')),
      L = (cor, w) =>
        cria(c, 'path', { fill: 'none', stroke: cor, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    this.puxoes = menina ? [cria(c, 'circle', { r: 15, fill: cab })] : [];
    this.bTras = L(pe2, 10);
    this.mTras = L(blusa2, 15);
    this.pTras = L(pe2, 12);
    this.sTras = grupo(
      c,
      '<path d="M-9 -3 Q-9 -11 -1 -11 Q8 -10 13 -5 Q15 1 11 2 H-8 Q-11 1 -9 -3Z" fill="' +
        tenis +
        '"/><path d="M-9 1 H12" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
    );
    this.cTras = L(cal, 19);
    this.cTras.style.filter = 'brightness(.88)';
    this.pFren = L(pe, 12);
    this.sFren = grupo(c, this.sTras.innerHTML);
    this.cFren = L(cal, 19);
    this.tronco = cria(c, 'path', { fill: blusa });
    this.faixa = L(menina ? '#FFF3D6' : '#DDF6E6', 5);
    this.cabeca = cria(c, 'g');
    this.cabeca.innerHTML =
      '<path d="M-5 14 H6 V30 H-5Z" fill="' +
      pe2 +
      '"/><circle r="26" fill="' +
      pe +
      '"/><path d="M-11 -1 C-20 -4 -20 10 -11 9" fill="' +
      pe +
      '" stroke="' +
      pe2 +
      '" stroke-width="2.200" stroke-linecap="round"/>' +
      (menina
        ? '<path d="M-26 2 C-30 -26 -8 -36 10 -30 C24 -26 29 -12 25 -4 C18 -10 8 -16 -4 -14 C-10 -12 -14 -4 -20 -4 Q-24 2 -26 2Z" fill="' +
          cab +
          '"/><path d="M-20 -16 Q-6 -28 12 -23" fill="none" stroke="' +
          cab2 +
          '" stroke-width="3" stroke-linecap="round"/>'
        : '<path d="M-26 -2 C-30 -26 -12 -36 6 -33 C22 -32 30 -16 25 -7 Q8 -15 -8 -11 Q-18 -8 -20 0Z" fill="' +
          cab +
          '"/><g fill="' +
          cab +
          '"><circle cx="-18" cy="-20" r="9"/><circle cx="-6" cy="-29" r="9"/><circle cx="8" cy="-29" r="9"/><circle cx="20" cy="-20" r="8"/></g><path d="M-14 -25 q4 -5 8 -1 M4 -31 q5 -4 8 1" fill="none" stroke="' +
          cab2 +
          '" stroke-width="3" stroke-linecap="round"/>');
    this.olhos = grupo(
      this.cabeca,
      '<ellipse cx="6" cy="0" rx="3.4" ry="4.6" fill="#2A1A14"/><ellipse cx="18" cy="0" rx="3" ry="4.6" fill="#2A1A14"/><circle cx="7.4" cy="-1.800" r="1.300" fill="#fff"/><circle cx="19" cy="-1.800" r="1.200" fill="#fff"/>'
    );
    this.sobr = L(cab2, 2.6);
    this.cabeca.appendChild(this.sobr);
    cria(this.cabeca, 'circle', { cx: 1, cy: 10, r: 4.6, fill: '#F07A7A', opacity: 0.35 });
    this.boca = cria(this.cabeca, 'path', { 'stroke-linecap': 'round', 'stroke-width': 2.8, stroke: '#5A2A24' });
    if (menina) {
      this.puxoes.push(
        cria(this.cabeca, 'circle', { r: 14, fill: cab }),
        cria(this.cabeca, 'circle', { cx: -14, cy: -26, r: 5, fill: '#F07A97' })
      );
    }
    this.bFren = L(pe, 10);
    this.mFren = L(blusa2, 15);
    this.mao = cria(c, 'circle', { r: 6.6, fill: pe });
    this.item = cria(c, 'g');
  }
  alvo(p, forca) {
    for (const k in p) this.v[k] = p[k];
    if (forca) this.forca = forca;
  }
  dobra(ax, ay, bx, by, l1, l2, lado) {
    let dx = bx - ax,
      dy = by - ay,
      d = Math.hypot(dx, dy) || 0.01;
    const m = l1 + l2 - 0.5;
    if (d > m) {
      bx = ax + (dx / d) * m;
      by = ay + (dy / d) * m;
      dx = bx - ax;
      dy = by - ay;
      d = m;
    }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return [ax + (dx / d) * a - (dy / d) * h * lado, ay + (dy / d) * a + (dx / d) * h * lado, bx, by];
  }
  desenha(dt) {
    this.t += dt;
    const q = 1 - Math.exp(-(this.forca || 16) * dt),
      p = this.p;
    for (const k in this.v) p[k] += (this.v[k] - p[k]) * q;
    const resp = Math.sin(this.t * 2.1),
      qx = p.hx,
      qy = -62 + p.hy + resp * 0.7,
      sn = Math.sin(p.lean),
      cs = Math.cos(p.lean),
      tx = qx + sn * 44,
      ty = qy - cs * 44 - resp * 0.8,
      P = (e, a, b, cx, cy, d, f) =>
        e.setAttribute(
          'd',
          'M' + r1(a) + ' ' + r1(b) + 'Q' + r1(cx) + ' ' + r1(cy) + ' ' + r1(cx) + ' ' + r1(cy) + 'L' + r1(d) + ' ' + r1(f)
        );
    const perna = (pp, cc, ss, ox, fx, fy) => {
      const ax = qx + ox,
        ay = qy,
        [jx, jy, bx, by] = this.dobra(ax, ay, fx, fy - 9, 29, 29, -1);
      P(pp, ax, ay, jx, jy, bx, by);
      cc.setAttribute('d', 'M' + r1(ax) + ' ' + r1(ay) + 'L' + r1(mistura(ax, jx, 0.78)) + ' ' + r1(mistura(ay, jy, 0.78)));
      const ang = limita((fy < -4 ? 22 : 0) + (jx - bx) * -0.5, -30, 40);
      ss.setAttribute('transform', 'translate(' + r1(bx) + ' ' + r1(by + 9) + ') rotate(' + r1(ang) + ')');
    };
    perna(this.pTras, this.cTras, this.sTras, -5, p.ex, p.ey);
    perna(this.pFren, this.cFren, this.sFren, 6, p.dx, p.dy);
    const px = cs,
      py = sn,
      W = (u, w) => r1(qx + sn * u + px * w) + ' ' + r1(qy - cs * u + py * w);
    this.tronco.setAttribute(
      'd',
      'M' +
        W(-7, -15) +
        'Q' +
        W(20, -18) +
        ' ' +
        W(42, -13) +
        'Q' +
        W(51, 0) +
        ' ' +
        W(42, 14) +
        'Q' +
        W(20, 19) +
        ' ' +
        W(-7, 17) +
        'Q' +
        W(-12, 1) +
        ' ' +
        W(-7, -15) +
        'Z'
    );
    this.faixa.setAttribute('d', 'M' + W(20, -15) + 'Q' + W(17, 1) + ' ' + W(20, 16));
    const braco = (pp, mm, ox, hx, hy) => {
      const ax = tx + ox * cs,
        ay = ty + 6 + ox * sn,
        [jx, jy, bx, by] = this.dobra(ax, ay, ax + hx, ay + hy, 23, 23, hx < 0 ? Math.tanh(hy / 14) : 1);
      P(pp, ax, ay, jx, jy, bx, by);
      mm.setAttribute('d', 'M' + r1(ax) + ' ' + r1(ay) + 'L' + r1(mistura(ax, jx, 0.55)) + ' ' + r1(mistura(ay, jy, 0.55)));
      return [bx, by];
    };
    braco(this.bTras, this.mTras, 10, p.ax, p.ay);
    const [mx, my] = braco(this.bFren, this.mFren, -8, p.bx, p.by);
    poe(this.mao, { cx: r1(mx), cy: r1(my) });
    this.maoX = mx;
    this.maoY = my;
    this.item.setAttribute('transform', 'translate(' + r1(mx) + ' ' + r1(my) + ')');
    const cx = tx + Math.sin(p.lean + p.cab) * 30 + 2,
      cy = ty - Math.cos(p.lean + p.cab) * 30 + 2;
    this.cabeca.setAttribute('transform', 'translate(' + r1(cx) + ' ' + r1(cy) + ') rotate(' + r1((p.lean * 0.5 + p.cab) * 57) + ')');
    const gx = this.x + cx,
      gy = this.y - this.alt + cy,
      m = this.mola;
    if (this.ux === undefined) {
      this.ux = gx;
      this.uy = gy;
    }
    const ax = (gx - this.ux) / Math.max(dt, 0.008),
      ay = (gy - this.uy) / Math.max(dt, 0.008);
    this.ux = gx;
    this.uy = gy;
    m.vx += (-m.x * 190 - m.vx * 13 - ax * 2.2) * dt;
    m.vy += (-m.y * 190 - m.vy * 13 - ay * 2.2) * dt;
    m.x = limita(m.x + m.vx * dt, -13, 13);
    m.y = limita(m.y + m.vy * dt, -13, 13);
    if (this.puxoes[0]) {
      poe(this.puxoes[0], { cx: r1(cx - 20 + m.x), cy: r1(cy - 24 + m.y) });
      poe(this.puxoes[1], { cx: r1(-19 + m.x), cy: r1(-32 + m.y) });
    }
    const pis = this.t % 3.7 < 0.12 ? 0.12 : 1;
    this.olhos.setAttribute(
      'transform',
      this.rosto === 'feliz'
        ? 'scale(1 .35) translate(0 2)'
        : this.rosto === 'susto'
          ? 'translate(-1 -1) scale(1.18)'
          : 'scale(1 ' + pis + ')'
    );
    poe(
      this.boca,
      {
        sorri: { d: 'M5 11 Q12 17 19 10', fill: 'none' },
        feliz: { d: 'M4 9 Q12 11 20 8 Q18 20 11 19 Q5 18 4 9Z', fill: '#8A3A34' },
        susto: { d: 'M9 14 Q12 9 15 14 Q12 19 9 14Z', fill: '#8A3A34' },
        foco: { d: 'M8 13 Q12 14 16 12', fill: 'none' }
      }[this.rosto]
    );
    this.sobr.setAttribute(
      'd',
      this.rosto === 'susto' ? 'M1 -10 Q6 -14 10 -11 M15 -12 Q19 -13 22 -9' : 'M1 -8 Q6 -11 10 -9 M15 -9 Q19 -10 22 -7'
    );
    this.g.setAttribute(
      'transform',
      'translate(' +
        r1(this.x) +
        ' ' +
        r1(this.y) +
        ') scale(' +
        (r1(this.esc * 100) / 100) * this.vira +
        ' ' +
        r1(this.esc * 100) / 100 +
        ')'
    );
    this.c.setAttribute('transform', 'translate(0 ' + r1(-this.alt / this.esc) + ')');
    poe(this.sombra, { opacity: r1(Math.max(0, 0.18 - this.alt / 700) * 100) / 100, rx: r1(26 - Math.min(12, this.alt / 9)) });
  }
  parado() {
    const s = Math.sin(this.t * 1.1);
    this.alvo(
      {
        hy: -3,
        hx: s * 1.6,
        lean: s * 0.015,
        cab: Math.sin(this.t * 0.7) * 0.05,
        ax: -8 + s,
        ay: 43,
        bx: 10 - s,
        by: 43,
        ex: -10,
        ey: 0,
        dx: 10,
        dy: 0
      },
      11
    );
  }
  agacha() {
    this.alvo({ hy: 20, hx: -4, lean: 0.34, cab: -0.12, ax: -30, ay: 26, bx: -26, by: 30, ex: -11, ey: 0, dx: 10, dy: 0 }, 26);
  }
  voa(u) {
    this.alvo(
      u < 0.55
        ? { hy: -4, hx: 0, lean: 0.2, cab: -0.08, ax: 26, ay: -30, bx: -28, by: -14, ex: -26, ey: -8, dx: 24, dy: -20 }
        : { hy: 0, hx: 0, lean: 0.02, cab: 0.06, ax: 38, ay: -12, bx: -36, by: -14, ex: -12, ey: -6, dx: 20, dy: -3 },
      20
    );
  }
  pousa() {
    this.alvo({ hy: 21, hx: 2, lean: 0.28, cab: -0.1, ax: 34, ay: 14, bx: 24, by: 22, ex: -12, ey: 0, dx: 12, dy: 0 }, 30);
  }
  balanca() {
    const s = Math.sin(this.t * 13);
    this.alvo(
      {
        hy: 5,
        hx: s * 5,
        lean: s * 0.24,
        cab: -s * 0.15,
        ax: 40,
        ay: -10 - s * 18,
        bx: -40,
        by: -10 + s * 18,
        ex: -4,
        ey: 0,
        dx: 20,
        dy: -16 + s * 5
      },
      18
    );
  }
  festeja() {
    const s = Math.abs(Math.sin(this.t * 5.4));
    this.alt = s * 26;
    this.alvo(
      {
        hy: (1 - s) * 13,
        hx: 0,
        lean: 0,
        cab: Math.sin(this.t * 5.4) * 0.1,
        ax: 25,
        ay: -36 + (1 - s) * 14,
        bx: -25,
        by: -36 + (1 - s) * 14,
        ex: -12,
        ey: -s * 7,
        dx: 12,
        dy: -s * 7
      },
      22
    );
  }
}

// Placa branca com a palavra a digitar: acompanha o personagem e marca as letras já feitas
export class Placa {
  constructor(pai, palavra, { seta = true, tam = 33 } = {}) {
    const w = (this.w = palavra.length * tam * 0.63 + 34),
      h = tam * 1.62;
    this.h = h;
    this.g = cria(pai, 'g');
    this.i = grupo(
      this.g,
      (seta ? `<path d="M-9 ${h / 2 - 3} L0 ${h / 2 + 12} L9 ${h / 2 - 3}Z" fill="#fff"/>` : '') +
        `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="17" fill="#fff"/>`
    );
    this.i.setAttribute('class', 'surge');
    const t = cria(this.i, 'text', { x: 0, y: tam * 0.34, 'text-anchor': 'middle', class: 'palavra-j', style: 'font-size:' + tam + 'px' });
    this.l = [...palavra].map(c => cria(t, 'tspan', {}, c));
    this.marca(0);
  }
  marca(n, viva = true) {
    this.l.forEach((e, i) => e.setAttribute('class', i < n ? 'feita' : i === n && viva ? 'vez' : ''));
  }
  poe(x, y) {
    this.g.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y) + ')');
  }
  tira() {
    this.g.remove();
  }
}
