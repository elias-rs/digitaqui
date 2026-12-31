import { noPrograma } from '../nucleo/ponte.js';
import { loja, sessao, conclui, ate, perfil } from '../nucleo/loja.js';
import { infoExpert, documento, modeloLivre, comErros } from '../nucleo/licoes.js';
import { Comum } from '../nucleo/comum.js';
import { toca, tecla } from '../nucleo/som.js';

const ESQ = {
  pt: {
    bold: 'Ctrl+N',
    italic: 'Ctrl+I',
    underline: 'Ctrl+S',
    justifyLeft: 'Ctrl+Q',
    justifyCenter: 'Ctrl+E',
    justifyRight: 'Ctrl+G',
    insertUnorderedList: 'Ctrl+Shift+L',
    normal: 'Ctrl+Shift+N',
    titulo: 'Ctrl+Alt+1'
  },
  en: {
    bold: 'Ctrl+B',
    italic: 'Ctrl+I',
    underline: 'Ctrl+U',
    justifyLeft: 'Ctrl+L',
    justifyCenter: 'Ctrl+E',
    justifyRight: 'Ctrl+R',
    insertUnorderedList: 'Ctrl+Shift+L',
    normal: 'Ctrl+Shift+N',
    titulo: 'Ctrl+Alt+1'
  }
};
const NOMES = {
  bold: 'Negrito',
  italic: 'Itálico',
  underline: 'Sublinhado',
  justifyLeft: 'Alinhar à esquerda',
  justifyCenter: 'Centralizar',
  justifyRight: 'Alinhar à direita',
  insertUnorderedList: 'Lista com marcadores',
  normal: 'Estilo Normal',
  titulo: 'Estilo Título'
};
const NAVEGADOR = { 'Ctrl+N': 'Ctrl+B', 'Ctrl+Shift+N': 'Alt e depois 8' };
const CMD = { normal: ['formatBlock', 'div'], titulo: ['formatBlock', 'h2'] };
const CORRIGE = {
  'use o estilo Título': 'titulo',
  'use o estilo Normal': 'normal',
  'use a lista com marcadores': 'insertUnorderedList',
  'retire o marcador': 'insertUnorderedList',
  'alinhe à esquerda': 'justifyLeft',
  'alinhe ao centro': 'justifyCenter',
  'alinhe à direita': 'justifyRight',
  'confira o negrito': 'bold',
  'confira o itálico': 'italic',
  'confira o sublinhado': 'underline'
};
export default class Expert extends Comum {
  constructor(p) {
    super(p);
    this.el = null;
    let q = {};
    try {
      q = JSON.parse(sessao.getItem('digitaqui-sessao')) || {};
    } catch (e) {}
    this.i = infoExpert(q.modo === 'expert' && q.n ? q.n : Math.min(150, ate('expert') + 1));
    this.esqIni = 'pt';
    try {
      this.esqIni = loja.getItem('digitaqui-atalhos') === 'en' ? 'en' : 'pt';
    } catch (e) {}
    this.setEl = el => {
      if (!el || this.el === el) return;
      this.el = el;
      el.contentEditable = 'true';
      el.spellcheck = false;
      try {
        document.execCommand('defaultParagraphSeparator', false, 'div');
      } catch (e) {}
      this.enche();
    };
    this.bat = [];
    this.state = Object.assign(
      {
        ap: this.lerAp(p),
        tipo: -1,
        doc: documento(this.i.n),
        aba: 0,
        limite: this.i.limite,
        teclado: false,
        esq: this.esqIni,
        dicas: false,
        ajuda: false,
        vazia: true,
        fs: 18,
        foco: false,
        cmd: {}
      },
      this.zero()
    );
  }
  doce() {
    return false;
  }
  cor() {
    return 'sobria';
  }
  alvoTecla() {
    return this.state.fim || this.state.dicas ? null : this.el;
  }
  formatar(c, v, porTecla) {
    if (!this.el) return;
    porTecla = porTecla || !!this.viaTecla;
    // Pelo mouse, o próprio botão já faz o som
    if (porTecla) toca('toque');
    this.el.focus();
    document.execCommand(c, false, v);
    this.sinc();
    this.setState(s => ({ cmdTotal: s.cmdTotal + 1, cmdTecla: s.cmdTecla + (porTecla ? 1 : 0) }));
    if (this.state.tam) this.ler();
  }
  atalho(e) {
    this.ultima = e.key;
    if (e.key === 'Enter' && !e.ctrlKey && !this.state.fim) toca('enter');
    if (this.i.semApagar && this.state.tipo < 0 && (e.key === 'Backspace' || e.key === 'Delete')) {
      e.preventDefault();
      return;
    }
    if (!e.ctrlKey || e.metaKey || this.state.fim) return;
    const dig = /^(?:Digit|Numpad)(\d)$/.exec(e.code || ''),
      k = dig ? dig[1] : e.key.toUpperCase();
    const combo = 'Ctrl+' + (e.altKey ? 'Alt+' : '') + (e.shiftKey ? 'Shift+' : '') + k,
      E = ESQ[this.state.esq];
    let id = Object.keys(E).find(x => E[x] === combo);
    if (!id && (combo === 'Ctrl+B' || combo === 'Ctrl+Shift+B')) id = 'bold';
    if (!id && combo === 'Ctrl+ ') {
      e.preventDefault();
      if (!e.repeat) this.formatar('removeFormat', null, true);
      return;
    }
    if (!id && combo === 'Ctrl+J') {
      e.preventDefault();
      if (!e.repeat) this.formatar('justifyFull', null, true);
      return;
    }
    if (!id) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) {
      const c = CMD[id] || [id];
      this.formatar(c[0], c[1], true);
    }
  }
  teclaBaixo(e) {
    if (e.key === 'F1') {
      e.preventDefault();
      this.setState(s => ({ ajuda: !s.ajuda, dicas: false }));
      return;
    }
    if (e.key === 'Alt') {
      e.preventDefault();
      if (!e.repeat) this.altSo = !e.ctrlKey && !e.shiftKey;
      return;
    }
    this.altSo = false;
    if (this.state.ajuda && e.key === 'Enter') {
      e.preventDefault();
      this.fechaAjuda();
      return;
    }
    if (!this.state.dicas || e.ctrlKey || e.metaKey || e.key === 'Shift') return;
    e.preventDefault();
    e.stopPropagation();
    const dg = /^(?:Digit|Numpad)(\d)$/.exec(e.code || ''),
      ir = (this.alvos || {})[dg ? dg[1] : e.key.toUpperCase()];
    if (!ir) {
      this.setState({ dicas: false });
      return;
    }
    this.viaTecla = true;
    const fica = ir();
    this.viaTecla = false;
    if (fica !== true) this.setState({ dicas: false });
  }
  teclaCima(e) {
    if (e.key !== 'Alt') return;
    e.preventDefault();
    if (this.altSo && !this.state.fim && !this.state.ajuda) this.setState(s => ({ dicas: !s.dicas }));
    this.altSo = false;
  }
  fechaAjuda() {
    this.setState({ ajuda: false });
    setTimeout(() => this.el && this.el.focus(), 60);
  }
  guia() {
    const s = this.state,
      D = s.doc,
      L = s.lido,
      C = s.cmd,
      nova = s.vazia || !L.length,
      i = nova ? L.length : L.length - 1,
      m = D[i];
    if (!m) return null;
    const alvo = m.s.reduce((a, x) => a + x[0].length, 0),
      j = nova ? 0 : L[i] ? L[i].n : 0,
      k = (id, txt) => ({ id, txt });
    if (m.k === 'h' && !C.h) return k('titulo', 'Estilo Título');
    if (m.k !== 'h' && C.h) return k('normal', 'Estilo Normal');
    if (m.k === 'li' && !C.insertUnorderedList) return k('insertUnorderedList', 'Começar a lista');
    if (m.k !== 'li' && C.insertUnorderedList) return k('insertUnorderedList', 'Sair da lista');
    const al = C.justifyCenter ? 'center' : C.justifyRight ? 'right' : 'left';
    if (al !== m.a)
      return k(
        { left: 'justifyLeft', center: 'justifyCenter', right: 'justifyRight' }[m.a],
        { left: 'Alinhar à esquerda', center: 'Centralizar', right: 'Alinhar à direita' }[m.a]
      );
    if (j >= alvo) return i < D.length - 1 ? { combo: 'Enter', txt: 'Próxima linha' } : null;
    let p = 0,
      seg = m.s[0];
    for (const x of m.s) {
      if (j < p + x[0].length) {
        seg = x;
        break;
      }
      p += x[0].length;
    }
    if (m.k !== 'h' && !!seg[1] !== !!C.bold) return k('bold', seg[1] ? 'Ligar o negrito' : 'Desligar o negrito');
    if (!!seg[2] !== !!C.italic) return k('italic', seg[2] ? 'Ligar o itálico' : 'Desligar o itálico');
    if (!!seg[3] !== !!C.underline) return k('underline', seg[3] ? 'Ligar o sublinhado' : 'Desligar o sublinhado');
    return null;
  }
  zero() {
    return {
      cmd: {},
      vazia: true,
      cmdTotal: 0,
      cmdTecla: 0,
      ini: null,
      agora: 0,
      pausa: 0,
      toques: 0,
      erros: 0,
      mis: 0,
      tam: 0,
      lido: [],
      fim: false,
      termo: false,
      quase: false,
      exemplo: false
    };
  }
  componentWillUnmount() {
    this.desligaTeclas();
    clearInterval(this.t);
    clearTimeout(this.tf);
  }
  gerar(tipo) {
    return tipo < 0 ? documento(this.i.n) : modeloLivre(tipo);
  }
  // Nas sessões de edição, o documento já começa escrito, com algo para corrigir
  enche() {
    const el = this.el;
    if (!el) return;
    el.textContent = '';
    if (this.state && (this.state.tipo >= 0 || !this.i.edita)) return;
    let ul = null;
    for (const m of comErros(this.state ? this.state.doc : [], (this.i.n - 1) % 10)) {
      const x = document.createElement(m.k === 'h' ? 'h2' : m.k === 'li' ? 'li' : 'div');
      x.style.textAlign = m.a;
      m.s.forEach(t => {
        const y = document.createElement(t[1] && m.k !== 'h' ? 'b' : t[2] ? 'i' : t[3] ? 'u' : 'span');
        y.textContent = t[0];
        x.appendChild(y);
      });
      if (m.k === 'li') {
        if (!ul) {
          ul = document.createElement('ul');
          el.appendChild(ul);
        }
        ul.appendChild(x);
      } else {
        ul = null;
        el.appendChild(x);
      }
    }
    setTimeout(() => {
      this.ler(true);
      this.sinc();
    }, 0);
  }
  blocos() {
    const out = [],
      el = this.el;
    if (!el) return out;
    const novo = (dom, li) => ({ dom, li, h: dom !== el && dom.tagName === 'H2', a: getComputedStyle(dom).textAlign, c: [] });
    let solto = null;
    const texto = (no, b) => {
      const st = getComputedStyle(no.parentElement),
        bo = parseInt(st.fontWeight) >= 600,
        it = st.fontStyle === 'italic';
      // O sublinhado não passa para os filhos no estilo calculado: sobe até a folha
      let su = false;
      for (let p = no.parentElement; p && p !== el && !su; p = p.parentElement)
        su = getComputedStyle(p).textDecorationLine.includes('underline');
      for (let i = 0; i < no.data.length; i++) {
        const ch = no.data[i] === '\u00a0' ? ' ' : no.data[i];
        if (ch !== '\n' && ch !== '\u200b') b.c.push({ ch, b: bo, i: it, u: su, no, o: i });
      }
    };
    const anda = (no, b) => {
      if (no.nodeType === 3) texto(no, b);
      else no.childNodes.forEach(x => anda(x, b));
    };
    const nivel = (pai, li) =>
      pai.childNodes.forEach(x => {
        const t = x.tagName;
        if (t === 'UL') {
          solto = null;
          nivel(x, true);
        } else if ((t === 'DIV' || t === 'P') && x.querySelector('ul,div,p,h2')) {
          solto = null;
          nivel(x, li);
        } else if (t === 'DIV' || t === 'P' || t === 'H2' || t === 'LI') {
          solto = null;
          if (t === 'LI' && x.querySelector('ul')) {
            nivel(x, true);
            return;
          }
          const b = novo(x, t === 'LI' || li);
          anda(x, b);
          out.push(b);
        } else if (t === 'BR') solto = null;
        else {
          if (!solto) {
            solto = novo(pai, li);
            out.push(solto);
          }
          anda(x, solto);
        }
      });
    nivel(el, false);
    return out.filter(b => b.c.length);
  }
  ler(inicial) {
    const s = this.state,
      B = this.blocos(),
      D = s.doc,
      falhas = [];
    let mis = 0,
      tam = 0,
      certos = 0;
    const lido = B.map((b, i) => {
      const m = D[i];
      tam += b.c.length;
      if (!m) {
        mis += b.c.length;
        b.c.forEach(c => falhas.push(c));
        return null;
      }
      const alvo = m.s.map(x => x[0]).join(''),
        bo = [],
        it = [],
        su = [];
      m.s.forEach(x => {
        for (let j = 0; j < x[0].length; j++) {
          bo.push(m.k === 'h' || !!x[1]);
          it.push(!!x[2]);
          su.push(!!x[3]);
        }
      });
      const ok = b.c.map((c, j) => {
        const r = c.ch === alvo[j];
        if (r) certos++;
        else {
          mis++;
          falhas.push(c);
        }
        return r;
      });
      const al = b.a === 'center' ? 'center' : b.a === 'right' || b.a === 'end' ? 'right' : 'left';
      let f = '';
      if (m.k === 'h' && !b.h) f = 'use o estilo Título';
      else if (m.k !== 'h' && b.h) f = 'use o estilo Normal';
      else if (m.k === 'li' && !b.li) f = 'use a lista com marcadores';
      else if (m.k !== 'li' && b.li) f = 'retire o marcador';
      else if (al !== m.a) f = 'alinhe ' + { left: 'à esquerda', center: 'ao centro', right: 'à direita' }[m.a];
      else if (b.c.some((c, j) => ok[j] && c.ch !== ' ' && c.b !== bo[j])) f = 'confira o negrito';
      else if (b.c.some((c, j) => ok[j] && c.ch !== ' ' && c.i !== it[j])) f = 'confira o itálico';
      else if (b.c.some((c, j) => ok[j] && c.ch !== ' ' && c.u !== su[j])) f = 'confira o sublinhado';
      return { ok, n: b.c.length, cheio: b.c.length === alvo.length && ok.every(Boolean), f };
    });
    try {
      if (window.CSS && CSS.highlights) {
        const rs = falhas.slice(0, 200).map(c => {
          const r = document.createRange();
          r.setStart(c.no, c.o);
          r.setEnd(c.no, c.o + 1);
          return r;
        });
        CSS.highlights.set('erro-digitacao', new Highlight(...rs));
      }
    } catch (e) {}
    const n = { lido, mis, tam, certos };
    if (!inicial) {
      if (s.ini === null && tam) {
        n.ini = Date.now();
        n.agora = n.ini;
        this.ligar();
      }
      if (mis > s.mis) toca('erro');
      else if (tam > s.tam) tecla(this.ultima);
      else if (tam < s.tam) toca('apaga');
      if (tam > s.tam) {
        n.toques = s.toques + tam - s.tam;
        for (let i = s.tam; i < tam; i++) this.bat.push({ t: Date.now() - (n.ini ?? s.ini), ok: i < tam - 1 || mis <= s.mis });
      }
      if (mis > s.mis) {
        n.erros = s.erros + mis - s.mis;
        if (this.i.custa && s.tipo < 0) n.ini = (n.ini ?? s.ini) - 2000 * (mis - s.mis);
      }
      // Nada mais a digitar: tudo certo fecha na hora; com algo a corrigir, espera um instante sem teclas
      clearTimeout(this.tf);
      const tudo = lido.length >= D.length && D.every((m, i) => lido[i] && lido[i].n >= m.s.reduce((a, x) => a + x[0].length, 0)),
        certo = tudo && lido.length === D.length && lido.every(x => x && x.cheio && !x.f);
      const corrige = this.i.edita && s.tipo < 0;
      n.quase = tudo && !certo && !corrige;
      if (certo) {
        n.fim = true;
        n.termo = true;
        n.agora = Date.now();
        clearInterval(this.t);
      } else if (tudo && !corrige) {
        const h = Date.now();
        this.tf = setTimeout(() => {
          if (!this.state.fim) {
            clearInterval(this.t);
            this.setState({ fim: true, termo: true, quase: false, agora: h, parou: h });
          }
        }, 1800);
      }
    }
    this.setState(n);
  }
  ligar() {
    clearInterval(this.t);
    this.t = setInterval(() => {
      const s = this.state,
        a = Date.now();
      if (s.apAberta) return;
      if (s.limite && a - s.ini >= s.limite * 60000) {
        clearInterval(this.t);
        this.setState({ agora: s.ini + s.limite * 60000, fim: true, acabou: true });
      } else this.setState({ agora: a });
    }, 250);
  }
  componentDidMount() {
    super.componentDidMount();
    if (this.i.edita && this.el) this.enche();
  }
  componentDidUpdate() {
    const s = this.state;
    if (!s.fim) {
      this.contou = this.tocou = false;
      return;
    }
    if (!this.tocou) {
      this.tocou = true;
      toca(s.termo || s.acabou ? 'conclui' : 'parou');
    }
    if (this.contou || s.tipo >= 0 || s.ini === null) return;
    this.contou = true;
    const ms = Math.max(1, s.agora - s.ini),
      ppm = ms > 1500 ? Math.round((s.certos || 0) / 5 / (ms / 60000)) : 0,
      prec = s.toques ? Math.max(0, Math.round(((s.toques - s.erros) / s.toques) * 100)) : 100,
      tot = s.doc.reduce((a, m) => a + m.s.reduce((x, y) => x + y[0].length, 0), 0),
      inteiro = s.termo || (s.acabou && (this.i.longo ? ppm >= this.i.meta * 0.5 : (s.certos || 0) >= tot * 0.6));
    conclui('expert', this.i.n, {
      ppm,
      prec,
      inteiro,
      est: !inteiro || prec < this.i.min ? 1 : ppm >= this.i.meta || this.i.edita ? 3 : 2
    });
  }
  novo(tipo, mais) {
    clearInterval(this.t);
    clearTimeout(this.tf);
    this.bat = [];
    if (this.el) {
      this.el.textContent = '';
      setTimeout(() => {
        if (this.el) {
          this.enche();
          this.el.focus();
          this.sinc();
        }
      }, 60);
    }
    try {
      CSS.highlights.delete('erro-digitacao');
    } catch (e) {}
    this.setState(Object.assign(this.zero(), { tipo, doc: this.gerar(tipo), acabou: false, certos: 0 }, mais || {}));
  }
  sinc() {
    const q = c => {
      try {
        return document.queryCommandState(c);
      } catch (e) {
        return false;
      }
    };
    let vazia = true;
    try {
      const S = getSelection();
      let n = S.anchorNode,
        c;
      if (n && this.el && this.el.contains(n)) {
        if (n.nodeType === 1 && (c = n.childNodes[Math.min(S.anchorOffset, n.childNodes.length - 1)])) n = c;
        if (n.tagName === 'BR') vazia = !n.previousSibling || /^(UL|DIV|H2|P)$/.test(n.previousSibling.tagName || '');
        else {
          while (n !== this.el && n.parentNode !== this.el && !/^(LI|DIV|H2|P)$/.test(n.tagName || '')) n = n.parentNode;
          vazia = !(n.textContent || '').length;
        }
      }
    } catch (e) {}
    let h = false;
    try {
      h = document.queryCommandValue('formatBlock') === 'h2';
    } catch (e) {}
    this.setState({
      vazia,
      cmd: {
        bold: q('bold'),
        italic: q('italic'),
        underline: q('underline'),
        justifyLeft: q('justifyLeft'),
        justifyCenter: q('justifyCenter'),
        justifyRight: q('justifyRight'),
        insertUnorderedList: q('insertUnorderedList'),
        h
      }
    });
  }
  renderVals() {
    const s = this.state,
      D = s.doc,
      tipos = ['Ofício', 'E-mail', 'Ata', 'Relatório'];
    const ms = s.ini === null ? 0 : Math.max(0, s.agora - s.ini),
      rest = s.limite ? Math.max(0, s.limite * 60000 - ms) : ms,
      sg = s.limite ? Math.ceil(rest / 1000) : Math.floor(rest / 1000);
    const mm = x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
    const certos = s.certos || 0,
      ppm = ms > 1500 ? Math.round(certos / 5 / (ms / 60000)) : 0,
      prec = s.toques ? Math.max(0, Math.round(((s.toques - s.erros) / s.toques) * 100)) : 100;
    const total = D.reduce((a, m) => a + m.s.reduce((x, y) => x + y[0].length, 0), 0),
      L = s.lido;
    const cmd = (c, v) => () => this.formatar(c, v, false);
    const E = ESQ[s.esq],
      ID = Object.keys(NOMES).reduce((a, k) => {
        a[NOMES[k]] = k;
        return a;
      }, {});
    const bt = (rot, txt, on, ir, x) =>
      Object.assign(
        {
          rot,
          dica: ID[rot] ? rot + ' (' + E[ID[rot]] + ')' : rot,
          txt,
          on: !!on,
          ir,
          d: '',
          fs: '16px',
          peso: 400,
          estilo: 'normal',
          risco: 'none'
        },
        x || {}
      );
    const C = s.cmd;
    const abas = [
      [
        {
          nome: 'Fonte',
          itens: [
            bt('Negrito', 'N', C.bold, cmd('bold'), { peso: 700, fs: '19px' }),
            bt('Itálico', 'I', C.italic, cmd('italic'), { estilo: 'italic', fs: '19px' }),
            bt('Sublinhado', 'S', C.underline, cmd('underline'), { risco: 'underline', fs: '19px' })
          ]
        },
        {
          nome: 'Parágrafo',
          itens: [
            bt('Alinhar à esquerda', '', C.justifyLeft, cmd('justifyLeft'), { d: 'M4 6h16M4 10h10M4 14h16M4 18h10' }),
            bt('Centralizar', '', C.justifyCenter, cmd('justifyCenter'), { d: 'M4 6h16M7 10h10M4 14h16M7 18h10' }),
            bt('Alinhar à direita', '', C.justifyRight, cmd('justifyRight'), { d: 'M4 6h16M10 10h10M4 14h16M10 18h10' }),
            bt('Lista com marcadores', '', C.insertUnorderedList, cmd('insertUnorderedList'), {
              d: 'M10 6h10M10 12h10M10 18h10M4.500 6h.01M4.500 12h.01M4.500 18h.01'
            })
          ]
        },
        {
          nome: 'Estilo',
          itens: [
            bt('Estilo Normal', 'Normal', !C.h, cmd('formatBlock', 'div')),
            bt('Estilo Título', 'Título', C.h, cmd('formatBlock', 'h2'), { peso: 700, fs: '19px' })
          ]
        }
      ],
      [
        {
          nome: 'Documento',
          itens: tipos
            .map((t, i) => bt(t, t, s.tipo === i, () => this.novo(i)))
            .concat(bt('Texto da sessão', 'Da sessão', s.tipo < 0, () => this.novo(-1, { limite: this.i.limite })))
        },
        {
          nome: 'Tempo em minutos',
          itens: [1, 3, 5, 10, 0].map(m =>
            bt(m ? m + ' minutos' : 'Sem limite', m ? String(m) : 'Livre', s.limite === m, () => this.novo(s.tipo, { limite: m }))
          )
        },
        { nome: 'Texto', itens: [bt('Gerar outro texto', 'Gerar outro', false, () => this.novo(s.tipo), { peso: 700 })] }
      ],
      [
        { nome: 'Ajuda', itens: [bt('Mostrar teclado e mãos', 'Teclado e mãos', s.teclado, () => this.setState({ teclado: !s.teclado }))] },
        {
          nome: 'Tamanho do texto',
          itens: [16, 18, 22].map((f, i) =>
            bt(['Menor', 'Médio', 'Maior'][i], 'A', s.fs === f, () => this.setState({ fs: f }), { fs: [15, 19, 24][i] + 'px' })
          )
        },
        {
          nome: 'Atalhos do Office',
          itens: [
            ['pt', 'Em português'],
            ['en', 'Em inglês']
          ]
            .map(x =>
              bt('Atalhos do Office ' + x[1].toLowerCase(), x[1], s.esq === x[0], () => {
                this.setState({ esq: x[0] });
                try {
                  loja.setItem('digitaqui-atalhos', x[0]);
                } catch (e) {}
              })
            )
            .concat(bt('Lista de atalhos (F1)', 'Ver lista', s.ajuda, () => this.setState({ ajuda: true })))
        },
        {
          nome: 'Folha',
          itens: [
            ['tema', 'Segue o tema'],
            ['clara', 'Sempre clara']
          ].map(x =>
            bt('Folha: ' + x[1].toLowerCase(), x[1], (s.ap.folha || 'tema') === x[0], () => this.valsAp().mudarAp({ folha: x[0] }))
          )
        }
      ]
    ];
    const nomesAba = ['Início', 'Treino', 'Exibir'],
      letras = ['C', 'T', 'X'],
      alvos = {};
    let nb = 0;
    abas[s.aba].forEach(g =>
      g.itens.forEach(b => {
        nb++;
        b.sel = nb < 10 ? String(nb) : nb === 10 ? '0' : '';
        b.temSel = s.dicas && !!b.sel;
        if (b.sel) alvos[b.sel] = b.ir;
      })
    );
    letras.forEach((l, i) => {
      alvos[l] = () => {
        this.setState({ aba: i });
        return true;
      };
    });
    const encerrar = () => {
        clearInterval(this.t);
        clearTimeout(this.tf);
        this.setState({ fim: true, termo: false, quase: false, parou: Date.now() });
      },
      outro = () => this.novo(s.tipo);
    alvos.E = encerrar;
    alvos.R = outro;
    this.alvos = alvos;
    const g = s.fim ? null : this.guia(),
      gc = g ? g.combo || E[g.id] : '';
    let prox = '',
      aviso = '',
      fi = L.findIndex(x => x && x.f),
      ei = L.findIndex(x => !x || x.ok.includes(false));
    const ult = L.length - 1,
      at = L[ult];
    if (!L.length) prox = D[0].s[0][0][0];
    else if (at) {
      const a = D[ult].s.map(x => x[0]).join('');
      prox = at.n < a.length ? a[at.n] : ult < D.length - 1 ? '\n' : '';
    }
    if (s.quase) aviso = 'Você chegou ao fim do texto. Abrindo o resultado...';
    else if (ei >= 0) aviso = 'Linha ' + (ei + 1) + ': há uma letra diferente do modelo.';
    else if (fi >= 0) aviso = 'Linha ' + (fi + 1) + ': ' + L[fi].f + ' (' + E[CORRIGE[L[fi].f]] + ')' + '.';
    else aviso = L.length ? 'Texto e formatação conferem até aqui.' : 'Pronto para começar.';
    const completo = L.length === D.length && L.every(x => x && x.cheio),
      perfeito = completo && L.every(x => !x.f),
      volta = !perfeito && !s.acabou;
    const fmtOk = L.filter(x => x && !x.f).length;
    return {
      ...this.valsAp(),
      titulo: s.tipo < 0 ? 'Sessão ' + this.i.n + ': ' + this.i.foco : tipos[s.tipo] + ' com formatação',
      sub:
        s.tipo < 0
          ? this.i.unidade + ', meta de ' + this.i.meta + ' palavras por minuto e ' + this.i.min + '% de precisão'
          : 'Treino livre',
      ppm,
      precisao: prec,
      relogio: mm(sg),
      relogioTxt: s.limite ? 'restantes' : 'de tempo',
      dicas: s.dicas,
      baixo: e => this.teclaBaixo(e),
      cima: e => this.teclaCima(e),
      temGuia: !!g,
      guiaK: gc.split('+').map(t => ({ t })),
      guiaT: g ? g.txt : '',
      guiaN: !noPrograma && NAVEGADOR[gc] && s.esq === 'pt' ? 'No navegador: ' + NAVEGADOR[gc] : '',
      semGuia: s.tam ? 'Digite o texto' : '',
      ajuda: s.ajuda,
      fechaAjuda: () => this.fechaAjuda(),
      esqNome: s.esq === 'pt' ? 'Office em português' : 'Office em inglês',
      lista: Object.keys(NOMES)
        .map(id => ({ n: NOMES[id], k: E[id].split('+').map(t => ({ t })) }))
        .concat(
          [
            ['Limpar a formatação', 'Ctrl+Espaço'],
            ['Desfazer', 'Ctrl+Z'],
            ['Refazer', 'Ctrl+Y'],
            ['Comandos da faixa', 'Alt'],
            ['Esta lista', 'F1']
          ].map(x => ({ n: x[0], k: x[1].split('+').map(t => ({ t })) }))
        ),
      focar:
        this.focar ||
        (this.focar = el => {
          if (el) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 60);
        }),
      focarR:
        this.focarR ||
        (this.focarR = el => {
          if (el) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 900);
        }),

      abas: nomesAba.map((nome, i) => ({ nome, l: letras[i], on: s.aba === i, pegar: () => this.setState({ aba: i }) })),
      grupos: abas[s.aba],
      segurar: e => e.preventDefault(),
      editor: this.setEl,
      aoEditar: e => {
        if (e.nativeEvent && e.nativeEvent.isComposing) return;
        this.ler();
        this.sinc();
      },
      sincronizar: () => this.sinc(),
      atalho: e => this.atalho(e),
      porAtalho: s.cmdTecla,
      formatacoes: s.cmdTotal,
      barrar: e => {
        if (!this.i.edita || s.tipo >= 0) {
          e.preventDefault();
          return;
        }
        if (e.clipboardData) {
          e.preventDefault();
          document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
        }
      },
      foco: () => this.setState({ foco: true }),
      semFoco: () => this.setState({ foco: false }),
      folha: 'folha' + (s.ap.folha === 'clara' ? ' clara' : '') + (s.foco ? ' foco' : ''),
      modeloC: 'folha modelo' + (s.ap.folha === 'clara' ? ' clara' : '') + (this.i.cursiva && s.tipo < 0 ? ' cursiva' : ''),
      fonte: s.fs + 'px',
      vazio: !s.tam,
      teclado: s.teclado && !(this.i.semTeclado && s.tipo < 0),
      proxima: prox,
      modelo: D.map((m, i) => {
        const l = L[i],
          runs = [];
        let p = 0;
        if (m.k === 'li') runs.push({ t: '•   ', peso: 400, it: 'normal', u: 'none', c: '' });
        m.s.forEach(x => {
          let ac = '',
            es = null;
          const fecha = () => {
            if (ac)
              runs.push({
                t: ac,
                peso: m.k === 'h' || x[1] ? 700 : 400,
                it: x[2] ? 'italic' : 'normal',
                u: x[3] ? 'underline' : 'none',
                c: es ? 'r' + es : ''
              });
            ac = '';
          };
          for (const ch of x[0]) {
            const e = !l || p >= l.n ? 0 : l.ok[p] ? 1 : 2;
            if (e !== es) {
              fecha();
              es = e;
            }
            ac += ch;
            p++;
          }
          fecha();
        });
        const onde = Math.max(0, L.length - (s.vazia ? 0 : 1));
        return {
          c: this.i.linhas && s.tipo < 0 && !s.fim && (i < onde || i > onde + 1) ? 'longe' : '',
          a: m.a,
          fs: m.k === 'h' ? '1.35em' : '1em',
          recuo: m.k === 'li' ? '1.5em' : '0',
          ind: m.k === 'li' ? '-1.05em' : '0',
          runs
        };
      }),
      aviso,
      avisoC: ei >= 0 || fi >= 0 ? 'mal-t' : '',
      erros: s.erros,
      palavras: this.el && s.tam ? this.contar() : 0,
      fmtOk,
      fmtTotal: D.length,
      pct: Math.min(100, Math.round((certos / total) * 100)),
      encerrar,
      fim: s.fim,
      some: s.fim ? 'display: none' : '',
      fimTitulo: perfeito ? 'Desafio concluído' : s.termo ? 'Texto terminado' : s.acabou ? 'O tempo acabou' : 'Seu resultado até aqui',
      fimSub:
        prec < this.i.min && s.tipo < 0 && (perfeito || s.termo)
          ? 'Para avançar, a precisão precisa chegar a ' + this.i.min + '%.'
          : perfeito
            ? 'Texto e formatação iguais ao modelo.'
            : s.termo
              ? 'Veja o que ainda difere do modelo. Dá para voltar e corrigir.'
              : 'O que você digitou já conta no seu histórico.',
      podeVoltar: volta,
      semVolta: !volta,
      voltaTxt: s.termo ? 'Voltar e corrigir' : 'Continuar digitando',
      serie: this.serie(this.bat, ms),
      leveE: s.ap.visual === 'leve',
      cmdW: (s.cmdTotal ? Math.round((s.cmdTecla / s.cmdTotal) * 100) : 0) + '%',
      cmdT: s.cmdTotal ? s.cmdTecla + ' de ' + s.cmdTotal + ' comandos' : 'Nenhum comando usado',
      confere: D.map((m, i) => {
        const l = L[i],
          t = m.s.map(x => x[0]).join(''),
          er = l ? l.ok.filter(x => !x).length : 0,
          e = !l ? 'nao' : er || l.f || l.n < t.length ? 'ver' : 'ok';
        return {
          t: t.length > 46 ? t.slice(0, 44).trim() + '…' : t,
          c: 'conf ' + e,
          ok: e === 'ok',
          nota: !l
            ? 'não digitada'
            : er
              ? er === 1
                ? '1 letra diferente'
                : er + ' letras diferentes'
              : l.f
                ? l.f + ' (' + E[CORRIGE[l.f]] + ')'
                : l.n < t.length
                  ? 'incompleta'
                  : 'certa'
        };
      }),
      continuar: () => {
        if (s.ini !== null) {
          this.setState({ fim: false, termo: false, ini: s.ini + (Date.now() - (s.parou || Date.now())), agora: Date.now() });
          this.ligar();
        } else this.setState({ fim: false });
        setTimeout(() => this.el && this.el.focus(), 60);
      },
      outro,
      repetir: () => this.novo(s.tipo, { doc: s.doc }),
      resumo: [
        [ppm, 'palavras por minuto'],
        [prec + '%', 'precisão'],
        [mm(Math.floor(ms / 1000)), 'de treino'],
        [s.tam ? this.contar() : 0, 'palavras']
      ].map(x => ({ v: x[0], n: x[1] }))
    };
  }
  contar() {
    return this.blocos()
      .map(b =>
        b.c
          .map(c => c.ch)
          .join('')
          .trim()
      )
      .filter(Boolean)
      .join(' ')
      .split(/\s+/).length;
  }
}
