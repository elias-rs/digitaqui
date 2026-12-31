import { Peca } from '../nucleo/motor.js';

export default class Grafico extends Peca {
  constructor(p) {
    super(p);
    this.state = { i: -1 };
    this.id = 'g' + Math.random().toString(36).slice(2, 8);
    this.palco = el => {
      this.el = el;
    };
  }
  D() {
    return (
      this.props.dados || {
        r: [20, 44, 52, 40, 58, 61, 48, 55, 63, 60, 52, 66],
        m: [20, 32, 39, 39, 43, 46, 46, 47, 49, 50, 50, 52],
        e: [0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]
      }
    );
  }
  pontos(a, X, Y) {
    const n = a.length;
    if (n < 2) return [[X(0), Y(a[0] || 0)]];
    const d = [],
      t = [];
    for (let i = 0; i < n - 1; i++) d.push(a[i + 1] - a[i]);
    for (let i = 0; i < n; i++)
      t.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
    const o = [],
      k = Math.max(2, Math.min(14, Math.ceil(280 / n)));
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < k; j++) {
        const u = j / k,
          u2 = u * u,
          u3 = u2 * u;
        o.push([
          X(i + u),
          Y((2 * u3 - 3 * u2 + 1) * a[i] + (u3 - 2 * u2 + u) * t[i] + (3 * u2 - 2 * u3) * a[i + 1] + (u3 - u2) * t[i + 1])
        ]);
      }
    o.push([X(n - 1), Y(a[n - 1])]);
    return o;
  }
  renderVals() {
    const D = this.D(),
      n = D.r.length,
      sob = this.props.sobria === true,
      H = Number(this.props.altura) || (sob ? 168 : 250),
      base = H - 34,
      alto = Math.max(20, ...D.r, ...D.m),
      passo = [10, 20, 25, 50, 100, 200].find(p => alto / p <= 4) || 500,
      topo = Math.ceil(alto / passo) * passo;
    const X = i => 54 + (n < 2 ? 1 : i / (n - 1)) * 826,
      Y = v => base - (v / topo) * (base - 18),
      F = v => v.toFixed(1),
      linha = P => 'M' + P.map(p => F(p[0]) + ' ' + F(p[1])).join('L');
    const R = this.pontos(D.r, X, Y),
      M = this.pontos(D.m, X, Y);
    if (M.length === 1) M.unshift([54, M[0][1]]);
    if (R.length === 1) R.unshift([54, R[0][1]]);
    const L = M.length,
      A = [],
      B = [],
      fim = M[L - 1],
      raio = sob ? 6.5 : 8.5,
      ant = M[Math.max(0, L - 1 - Math.ceil(L * 0.03))],
      ang = Math.atan2(fim[1] - ant[1], fim[0] - ant[0]);
    M.forEach((p, i) => {
      const a = M[Math.max(0, i - 1)],
        b = M[Math.min(L - 1, i + 1)],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        h = Math.hypot(dx, dy) || 1,
        q = i / (L - 1),
        w = (sob ? 0.9 : 1.1) + q * (sob ? 1.2 : 1.9);
      A.push([p[0] - (dy / h) * w, p[1] + (dx / h) * w]);
      B.push([p[0] + (dy / h) * w, p[1] - (dx / h) * w]);
    });
    // A gota: cabeça redonda e pescoço que nasce da própria linha
    const gota = (r, x) => {
      const c = Math.cos(ang),
        s = Math.sin(ang),
        g = (a, b) => F(fim[0] + a * c - b * s) + ' ' + F(fim[1] + a * s + b * c),
        t = r * 3.1 + x;
      return (
        'M' +
        g(-t, 0) +
        'C' +
        g(-r * 1.7, -r * 0.25) +
        ' ' +
        g(-r * 1.05, -r) +
        ' ' +
        g(0, -r) +
        'A' +
        F(r) +
        ' ' +
        F(r) +
        ' 0 0 1 ' +
        g(0, r) +
        'C' +
        g(-r * 1.05, r) +
        ' ' +
        g(-r * 1.7, r * 0.25) +
        ' ' +
        g(-t, 0) +
        'Z'
      );
    };
    const ls = [];
    for (let v = 0; v <= topo; v += passo) ls.push({ v, ty: Y(v) + 5, d: 'M54 ' + F(Y(v)) + 'H880' });
    const cada = [1, 2, 3, 5, 10, 15, 20, 30, 60, 120].find(c => n / c <= 11) || 240,
      ts = [];
    for (let i = 0; i < n; i++)
      if ((i + 1) % cada === 0 || n < 3)
        ts.push({ x: X(i), v: n > 90 ? Math.floor((i + 1) / 60) + ':' + String((i + 1) % 60).padStart(2, '0') : i + 1 + ' s' });
    const i = Math.min(n - 1, this.state.i),
      mira = i >= 0,
      vai = k => this.setState({ i: Math.max(0, Math.min(n - 1, k)) });
    return {
      vb: '0 0 900 ' + H,
      baixo: H - 8,
      idA: this.id + 'a',
      idB: this.id + 'b',
      urlA: 'url(#' + this.id + 'a)',
      urlB: 'url(#' + this.id + 'b)',
      linhas: ls,
      tempos: ts,
      cru: linha(R),
      cruA: linha(R) + 'L' + F(R[R.length - 1][0]) + ' ' + base + 'L' + F(R[0][0]) + ' ' + base + 'Z',
      media:
        linha(A) +
        'L' +
        B.reverse()
          .map(p => F(p[0]) + ' ' + F(p[1]))
          .join('L') +
        'Z',
      aro: gota(raio + 2.4, 0),
      nuc: gota(raio, 0),
      lx: fim[0] - raio * 0.15,
      ly: fim[1] - raio * 0.45,
      erros: D.e
        .map((e, k) => ({ e, k }))
        .filter(x => x.e)
        .map(x => ({ x: X(x.k), y: Y(D.r[x.k]) })),
      palco: this.palco,
      mira,
      semMira: !mira,
      mx: X(Math.max(0, i)),
      my1: Y(D.r[Math.max(0, i)]),
      my2: Y(D.m[Math.max(0, i)]),
      miraD: 'M' + F(X(Math.max(0, i))) + ' 14V' + base,
      mT: i + 1 + ' s',
      mM: Math.round(D.m[Math.max(0, i)]) + ' ppm',
      mR: Math.round(D.r[Math.max(0, i)]) + ' ppm',
      mE: D.e[Math.max(0, i)] ? ', com erro' : '',
      passa: e => {
        const b = this.el.getBoundingClientRect(),
          k = Math.round(((((e.clientX - b.left) / b.width) * 900 - 54) / 826) * (n - 1));
        if (k !== this.state.i) vai(k);
      },
      sai: () => {
        if (this.state.i >= 0) this.setState({ i: -1 });
      },
      tecla: e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) {
          e.preventDefault();
          vai(this.state.i < 0 ? (d > 0 ? 0 : n - 1) : this.state.i + d);
        }
      },
      alt:
        'Velocidade ao longo do treino, em palavras por minuto. Média final: ' +
        Math.round(D.m[n - 1]) +
        '. Use as setas para ver cada segundo.',
      c: (this.props.dentro ? '' : 'app v-vidro t-auto n1') + (sob ? ' graf-s' : ''),
      pad: this.props.dentro ? '0' : '20px'
    };
  }
}
