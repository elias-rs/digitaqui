// Motor de telas do Digitaqui: lê um modelo HTML com {{valores}}, <se>, <repete> e <peca>, e atualiza só o que mudou.
// Feito para ser pequeno: sem dependências, sem compilação e sem eval.
const SVG = 'http://www.w3.org/2000/svg';
const VAZIAS = new Set(['img', 'input', 'br', 'hr', 'link', 'meta']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
const solta = s => s.replace(/&(\w+);/g, (m, e) => ENT[e] ?? m);

// ----- Leitura do modelo -----
const valor = t => {
  t = t.trim();
  if (t === 'true') return () => true;
  if (t === 'false') return () => false;
  if (/^-?\d+(\.\d+)?$/.test(t)) return () => Number(t);
  const p = t.split('.');
  return e => {
    let v = e[p[0]];
    for (let i = 1; i < p.length && v != null; i++) v = v[p[i]];
    return v;
  };
};
// Um {{valor}} sozinho mantém o tipo (função, lista, número); misturado com texto, vira texto
const expressao = s => {
  if (!s.includes('{{')) return solta(s);
  const so = /^\s*\{\{([^}]*)\}\}\s*$/.exec(s);
  if (so) return valor(so[1]);
  const L = s.split(/\{\{([^}]*)\}\}/).map((x, i) => (i % 2 ? valor(x) : solta(x)));
  return e => L.map(x => (typeof x === 'function' ? (x(e) ?? '') : x)).join('');
};
export function lerModelo(html) {
  const raiz = { tag: '', filhos: [] },
    pilha = [raiz];
  const re = /<!--[\s\S]*?-->|<\/([\w-]+)\s*>|<([\w-]+)((?:\s+[\w:@-]+(?:\s*=\s*"[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const topo = pilha[pilha.length - 1];
    if (m[1]) {
      if (topo.tag !== m[1]) throw new Error(`modelo: </${m[1]}> fecha <${topo.tag}>`);
      pilha.pop();
    } else if (m[2]) {
      const no = { tag: m[2], at: [], filhos: [] };
      for (const a of m[3].matchAll(/([\w:@-]+)(?:\s*=\s*"([^"]*)")?/g)) no.at.push([a[1], expressao(a[2] ?? '')]);
      topo.filhos.push(no);
      if (!m[4] && !VAZIAS.has(m[2])) pilha.push(no);
    } else if (m[5]) {
      if (!m[5].trim() && m[5].includes('\n')) continue;
      m[5].split(/(\{\{[^}]*\}\})/).forEach(t => {
        if (t) topo.filhos.push({ texto: t.startsWith('{{') ? valor(t.slice(2, -2)) : solta(t.replace(/\s*\n\s*/g, ' ')) });
      });
    }
  }
  if (pilha.length > 1) throw new Error(`modelo: faltou fechar <${pilha.at(-1).tag}>`);
  return raiz.filhos;
}

// ----- Do modelo para uma árvore leve -----
const pega = (no, nome, e) => {
  const a = no.at.find(x => x[0] === nome);
  return a && (typeof a[1] === 'function' ? a[1](e) : a[1]);
};
const planta = (lista, e) =>
  lista.map(no => {
    if (no.texto !== undefined) {
      const v = typeof no.texto === 'function' ? no.texto(e) : no.texto;
      return { t: '#', v: v == null || v === true || v === false ? '' : String(v) };
    }
    if (no.tag === 'se') return { t: '…', f: pega(no, 'value', e) ? planta(no.filhos, e) : [] };
    if (no.tag === 'repete') {
      const nome = pega(no, 'as', e);
      return { t: '…', f: (pega(no, 'list', e) || []).map(x => ({ t: '…', f: planta(no.filhos, { ...e, [nome]: x }) })) };
    }
    const at = {};
    for (const [k, v] of no.at) at[k] = typeof v === 'function' ? v(e) : v;
    if (no.tag === 'peca') {
      const { nome, ...props } = at;
      return { t: '@' + nome, nome, props };
    }
    const { ref, ...resto } = at;
    return { t: no.tag, at: resto, ref, f: planta(no.filhos, e) };
  });

// ----- Da árvore para a página -----
const poe = (el, k, v, antes) => {
  if (v === antes) return;
  if (/^on[A-Z]/.test(k)) {
    const ev = k.slice(2).toLowerCase();
    el.__ev ||= {};
    if (!(ev in el.__ev))
      el.addEventListener(ev, e => {
        const f = el.__ev[ev];
        if (typeof f === 'function') {
          if (!e.nativeEvent) e.nativeEvent = e;
          f(e);
        }
      });
    el.__ev[ev] = v;
    return;
  }
  if (k === 'value' && 'value' in el) {
    if (el.value !== String(v ?? '')) el.value = v ?? '';
    return;
  }
  if (k.startsWith('aria-') && typeof v === 'boolean') v = String(v);
  if (v == null || v === false || typeof v === 'function') el.removeAttribute(k);
  else el.setAttribute(k, v === true ? '' : v);
};
const primeiro = n =>
  n.t === '…' ? n.fim && (n.f.map(primeiro).find(Boolean) || n.fim) : n.t[0] === '@' ? primeiro(n.peca.__arvore) : n.el;
const chama = (ref, el) => {
  if (typeof ref === 'function') ref(el);
};

function nasce(n, pai, antes, svg) {
  if (n.t === '#') {
    n.el = document.createTextNode(n.v);
    pai.insertBefore(n.el, antes);
    return;
  }
  if (n.t === '…') {
    n.fim = document.createComment('');
    pai.insertBefore(n.fim, antes);
    n.svg = svg;
    n.f.forEach(x => nasce(x, pai, n.fim, svg));
    return;
  }
  if (n.t[0] === '@') {
    const C = pecas[n.nome];
    if (!C) throw new Error('peça desconhecida: ' + n.nome);
    const p = (n.peca = new C.classe(n.props));
    p.props = n.props;
    p.__modelo = C.modelo;
    p.__pai = pai;
    p.__svg = svg;
    p.__viva = true;
    p.__arvore = { t: '…', f: planta(p.__modelo, p.renderVals()) };
    nasce(p.__arvore, pai, antes, svg);
    if (p.componentDidMount) p.componentDidMount();
    return;
  }
  const meu = svg || n.t === 'svg',
    el = (n.el = meu ? document.createElementNS(SVG, n.t) : document.createElement(n.t));
  for (const k in n.at) poe(el, k, n.at[k]);
  n.f.forEach(x => nasce(x, el, null, meu));
  pai.insertBefore(el, antes);
  chama(n.ref, el);
}
function morre(n, tira = true) {
  if (n.t === '#') {
    if (tira) n.el.remove();
    return;
  }
  if (n.t === '…') {
    n.f.forEach(x => morre(x, tira));
    if (tira) n.fim.remove();
    return;
  }
  if (n.t[0] === '@') {
    const p = n.peca;
    p.__viva = false;
    if (p.componentWillUnmount) p.componentWillUnmount();
    morre(p.__arvore, tira);
    return;
  }
  chama(n.ref, null);
  n.f.forEach(x => morre(x, false));
  if (tira) n.el.remove();
}
function muda(a, b, pai, svg) {
  if (b.t === '#') {
    b.el = a.el;
    if (a.v !== b.v) b.el.data = b.v;
    return;
  }
  if (b.t === '…') {
    b.fim = a.fim;
    filhos(a.f, b.f, pai, a.fim, svg);
    return;
  }
  if (b.t[0] === '@') {
    const p = (b.peca = a.peca);
    p.props = b.props;
    p.__pinta();
    return;
  }
  const el = (b.el = a.el);
  for (const k in a.at) if (!(k in b.at)) poe(el, k, undefined, a.at[k]);
  for (const k in b.at) poe(el, k, b.at[k], a.at[k]);
  filhos(a.f, b.f, el, null, svg || b.t === 'svg');
  if (a.ref !== b.ref) {
    chama(a.ref, null);
    chama(b.ref, el);
  }
}
function filhos(A, B, pai, fim, svg) {
  for (let i = 0; i < Math.max(A.length, B.length); i++) {
    const a = A[i],
      b = B[i];
    if (!b) morre(a);
    else if (!a) nasce(b, pai, fim, svg);
    else if (a.t === b.t) muda(a, b, pai, svg);
    else {
      const onde = primeiro(a);
      nasce(b, pai, onde, svg);
      morre(a);
    }
  }
}

// ----- Peças -----
export const pecas = {};
export const registra = (nome, classe, html) => {
  pecas[nome] = { classe, modelo: lerModelo(html) };
};
export class Peca {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this.__fila = [];
  }
  setState(m) {
    this.__fila.push(m);
    if (this.__marcada || (!this.__viva && this.__viva !== undefined)) return;
    this.__marcada = true;
    queueMicrotask(() => {
      this.__marcada = false;
      if (this.__viva) this.__pinta();
    });
  }
  __pinta() {
    const F = this.__fila;
    this.__fila = [];
    for (const m of F) {
      const x = typeof m === 'function' ? m(this.state) : m;
      if (x) this.state = { ...this.state, ...x };
    }
    const nova = { t: '…', f: planta(this.__modelo, this.renderVals()) };
    muda(this.__arvore, nova, this.__pai, this.__svg);
    this.__arvore = nova;
    if (this.componentDidUpdate) this.componentDidUpdate();
  }
}
let atual = null;
export function mostra(nome, props, onde) {
  if (atual) morre(atual);
  atual = { t: '@' + nome, nome, props: props || {} };
  nasce(atual, onde, null, false);
  return atual.peca;
}
