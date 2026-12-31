import { MAOS } from '../dados/maos.js';
import { Peca } from '../nucleo/motor.js';

export default class Teclado extends Peca {
  montar(lay) {
    this.M = MAOS;
    this.lay = lay;
    const L = [
      [
        ["'", "'", '"', 1],
        ['1', '1', '!', 1],
        ['2', '2', '@', 1],
        ['3', '3', '#', 1],
        ['4', '4', '$', 1],
        ['5', '5', '%', 1],
        ['6', '6', '¨', 1],
        ['7', '7', '&', 1],
        ['8', '8', '*', 1],
        ['9', '9', '(', 1],
        ['0', '0', ')', 1],
        ['-', '-', '_', 1],
        ['=', '=', '+', 1],
        ['apagar', 'Apagar', '', 2]
      ],
      [
        ['tab', 'Tab', '', 1.5],
        ['q', 'Q', '', 1],
        ['w', 'W', '', 1],
        ['e', 'E', '', 1],
        ['r', 'R', '', 1],
        ['t', 'T', '', 1],
        ['y', 'Y', '', 1],
        ['u', 'U', '', 1],
        ['i', 'I', '', 1],
        ['o', 'O', '', 1],
        ['p', 'P', '', 1],
        ['´', '´', '`', 1],
        ['[', '[', '{', 1],
        ['enter0', '', '', 1.5]
      ],
      [
        ['caps', 'Fixa', '', 1.75],
        ['a', 'A', '', 1],
        ['s', 'S', '', 1],
        ['d', 'D', '', 1],
        ['f', 'F', '', 1],
        ['g', 'G', '', 1],
        ['h', 'H', '', 1],
        ['j', 'J', '', 1],
        ['k', 'K', '', 1],
        ['l', 'L', '', 1],
        ['ç', 'Ç', '', 1],
        ['~', '~', '^', 1],
        [']', ']', '}', 1],
        ['enter', 'Enter', '', 1.25]
      ],
      [
        ['shiftE', 'Shift', '', 1.25],
        ['\\', '\\', '|', 1],
        ['z', 'Z', '', 1],
        ['x', 'X', '', 1],
        ['c', 'C', '', 1],
        ['v', 'V', '', 1],
        ['b', 'B', '', 1],
        ['n', 'N', '', 1],
        ['m', 'M', '', 1],
        [',', ',', '<', 1],
        ['.', '.', '>', 1],
        [';', ';', ':', 1],
        ['/', '/', '?', 1],
        ['shiftD', 'Shift', '', 1.75]
      ],
      [
        ['ctrlE', 'Ctrl', '', 1.25],
        ['sis', 'Sis', '', 1.25],
        ['alt', 'Alt', '', 1.25],
        [' ', 'Espaço', '', 6.25],
        ['altgr', 'AltGr', '', 1.25],
        ['fn', 'Fn', '', 1.25],
        ['menu', 'Menu', '', 1.25],
        ['ctrlD', 'Ctrl', '', 1.25]
      ]
    ];
    // Só os rótulos e a largura de algumas teclas mudam. A posição dos dedos é a mesma em todos os teclados.
    const M = {
      usint: {
        "'": '`~',
        6: '6^',
        '´': '[{',
        '[': ']}',
        enter0: ['\\', '|', 1.5],
        ç: ';:',
        '~': '\'"',
        ']': 0,
        enter: ['Enter', '', 2.25],
        shiftE: ['Shift', '', 2.25],
        '\\': 0,
        ';': '/?',
        '/': 0,
        shiftD: ['Shift', '', 2.75]
      },
      pt: {
        "'": '\\|',
        2: '2"',
        6: '6&',
        7: '7/',
        8: '8(',
        9: '9)',
        0: '0=',
        '-': "'?",
        '=': '«»',
        '´': '+*',
        '[': '´`',
        '~': 'ºª',
        ']': '~^',
        '\\': '<>',
        ',': ',;',
        '.': '.:',
        ';': '-_',
        '/': 0,
        shiftD: ['Shift', '', 2.75]
      }
    };
    M.us = M.usint;
    M.apple = Object.assign({}, M.usint, {
      apagar: ['delete', '', 2],
      tab: ['tab', '', 1.5],
      caps: ['caps lock', '', 1.75],
      enter: ['return', '', 2.25],
      shiftE: ['shift', '', 2.25],
      shiftD: ['shift', '', 2.75]
    });
    const troca = M[lay];
    if (troca)
      L.forEach((r, i) => {
        L[i] = r
          .map(k => {
            const n = troca[k[0]];
            return n === undefined ? k : n === 0 ? null : typeof n === 'string' ? [k[0], n[0], n[1], k[3]] : [k[0], n[0], n[1], n[2]];
          })
          .filter(Boolean);
      });
    if (lay === 'apple')
      L[4] = [
        ['fn', 'fn', '', 1],
        ['ctrlE', 'control', '', 1],
        ['alt', 'option', '', 1],
        ['sis', 'command', '', 1.3],
        [' ', '', '', 5.1],
        ['cmdD', 'command', '', 1.3],
        ['altgr', 'option', '', 1],
        ['seta1', '◀', '', 1.1],
        ['seta2', '▲▼', '', 1.1],
        ['seta3', '▶', '', 1.1]
      ];
    this.ansi = !!troca && lay !== 'pt';
    const D = {};
    const p = (f, s) =>
      s.split('').forEach(c => {
        D[c] = f;
      });
    p('E5', "'1qaz\\");
    p('E4', '2wsx');
    p('E3', '3edc');
    p('E2', '45rtfgvb');
    p('D2', '67yuhjnm');
    p('D3', '8ik,');
    p('D4', '9ol.');
    p('D5', '0-=p´[ç~];/');
    D[' '] = 'D1';
    D.enter = D.enter0 = D.apagar = D.shiftD = 'D5';
    D.shiftE = 'E5';
    const pos = {};
    L.forEach((r, i) => {
      let u = 0;
      r.forEach(k => {
        pos[k[0]] = { x: u * 62, y: i * 62, w: k[3] * 62 - 6, label: k[1], top: k[2] };
        u += k[3];
      });
    });
    this.pos = pos;
    this.D = D;
    this.mapa = {};
    Object.keys(pos).forEach(id => {
      const k = pos[id];
      if (id === 'enter0' && !this.ansi) return;
      if (k.label.length === 1 && !id.startsWith('seta')) this.mapa[k.label.toLowerCase()] = { k: id };
      if (k.top) this.mapa[k.top] = { k: id, s: true };
    });
    this.mapa[' '] = { k: ' ' };
    if (this.ansi) D.enter0 = 'D5';
  }
  toques(ch) {
    if (!ch) return [];
    if (this.lay !== 'abnt2') {
      if (ch === '\n') return [{ k: 'enter' }];
      const lo = ch.toLowerCase(),
        S = lo !== ch,
        m = this.mapa[lo],
        n = lo.normalize('NFD');
      const base = m ? [Object.assign({}, m, S ? { s: true } : {})] : null;
      if (base) return base;
      const mortas = {
        usint: {
          '\u0301': { k: '~' },
          '\u0327': { k: '~' },
          '\u0300': { k: "'" },
          '\u0303': { k: "'", s: true },
          '\u0302': { k: '6', s: true },
          '\u0308': { k: '~', s: true }
        },
        pt: { '\u0301': { k: '[' }, '\u0300': { k: '[', s: true }, '\u0303': { k: ']' }, '\u0302': { k: ']', s: true } },
        apple: {
          '\u0301': { k: 'e', o: true },
          '\u0300': { k: "'", o: true },
          '\u0303': { k: 'n', o: true },
          '\u0302': { k: 'i', o: true },
          '\u0308': { k: 'u', o: true }
        }
      }[this.lay];
      if (this.lay === 'apple' && lo === 'ç') return [{ k: 'c', o: true, s: S }];
      const a = mortas && mortas[n[1]];
      return a && this.mapa[n[0]] ? [a, { k: n[0], s: S }] : [];
    }
    const up = {
      '!': '1',
      '@': '2',
      '#': '3',
      $: '4',
      '%': '5',
      '&': '7',
      '*': '8',
      '(': '9',
      ')': '0',
      _: '-',
      '+': '=',
      '"': "'",
      '{': '[',
      '}': ']',
      '|': '\\',
      '<': ',',
      '>': '.',
      ':': ';',
      '?': '/'
    };
    if (ch === '\n') return [{ k: 'enter' }];
    if (up[ch]) return [{ k: up[ch], s: true }];
    const low = ch.toLowerCase(),
      s = low !== ch;
    if (this.pos[low]) return [{ k: low, s }];
    const n = low.normalize('NFD');
    const ac = {
      '\u0301': { k: '´' },
      '\u0300': { k: '´', s: true },
      '\u0303': { k: '~' },
      '\u0302': { k: '~', s: true },
      '\u0308': { k: '6', s: true }
    }[n[1]];
    if (ac && this.pos[n[0]]) return [ac, { k: n[0], s }];
    return [];
  }
  fechado(a) {
    const n = a.length / 2,
      m = i => {
        const k = (i + 1) % n;
        return ((a[2 * i] + a[2 * k]) / 20).toFixed(1) + ' ' + ((a[2 * i + 1] + a[2 * k + 1]) / 20).toFixed(1);
      };
    let s = 'M' + m(n - 1);
    for (let i = 0; i < n; i++) s += 'Q' + a[2 * i] / 10 + ' ' + a[2 * i + 1] / 10 + ' ' + m(i);
    return s + 'Z';
  }
  aberto(a) {
    const n = a.length / 2;
    let s = 'M' + a[0] / 10 + ' ' + a[1] / 10;
    for (let i = 1; i < n - 1; i++)
      s +=
        'Q' +
        a[2 * i] / 10 +
        ' ' +
        a[2 * i + 1] / 10 +
        ' ' +
        ((a[2 * i] + a[2 * i + 2]) / 20).toFixed(1) +
        ' ' +
        ((a[2 * i + 1] + a[2 * i + 3]) / 20).toFixed(1);
    return s + 'L' + a[2 * n - 2] / 10 + ' ' + a[2 * n - 1] / 10;
  }
  mao(l, k) {
    const o = this.M[l][k] || this.M[l].casa,
      d = this.D[k] || '',
      ac = o.a && d[0] === l;
    return {
      id: 'dedo' + l,
      corpo: this.aberto(o.c),
      unhas: o.u.map(u => ({ d: this.fechado(u) })),
      dobras: o.d.map(q => ({
        d: 'M' + q[0] / 10 + ' ' + q[1] / 10 + 'Q' + q[2] / 10 + ' ' + q[3] / 10 + ' ' + q[4] / 10 + ' ' + q[5] / 10
      })),
      acao: ac ? this.fechado(o.a.p) : 'M0 0',
      url: 'url(#dedo' + l + ')',
      x1: ac ? o.a.t[0] / 10 : 0,
      y1: ac ? o.a.t[1] / 10 : 0,
      x2: ac ? o.a.b[0] / 10 : 1,
      y2: ac ? o.a.b[1] / 10 : 1,
      cor: { 5: '#F07A97', 4: '#F2B84B', 3: '#4FBE86', 2: l === 'E' ? '#56A8F0' : '#9A80EA', 1: '#3DBBA9' }[d[1]] || '#3DBBA9'
    };
  }
  renderVals() {
    const lay = ['usint', 'us', 'pt', 'apple'].includes(this.props.layout) ? this.props.layout : 'abnt2';
    if (!this.pos || this.lay !== lay) this.montar(lay);
    const P = this.pos,
      D = this.D,
      ch = this.props.ch ?? 'ã';
    const nome = {
      E5: 'mínimo esquerdo',
      E4: 'anelar esquerdo',
      E3: 'médio esquerdo',
      E2: 'indicador esquerdo',
      D1: 'polegar',
      D2: 'indicador direito',
      D3: 'médio direito',
      D4: 'anelar direito',
      D5: 'mínimo direito'
    };
    const cor = f => 'f' + f[1] + (f[1] === '2' ? (f[0] === 'E' ? 'e' : 'd') : '');
    const rot = (k, sh) => (k === ' ' ? 'Espaço' : k === 'enter' ? 'Enter' : (sh && P[k].top) || P[k].label);
    const T = this.toques(ch),
      ativa = {},
      mao = { E: 'casa', D: 'casa' },
      vez = [];
    const passos = T.map((t, i) => {
      const f = D[t.k],
        l = f[0],
        o = l === 'E' ? 'D' : 'E';
      ativa[t.k] = 1;
      if (mao[l] === 'casa') mao[l] = t.k;
      if (t.s) {
        const sh = o === 'D' ? 'shiftD' : 'shiftE';
        ativa[sh] = 1;
        if (mao[o] === 'casa') mao[o] = sh;
      }
      if (t.o) ativa[l === 'E' ? 'altgr' : 'alt'] = 1;
      if (T.length > 1) {
        const k = P[t.k];
        vez.push({ n: i + 1, x: k.x + k.w - 4, y: k.y + 5, ty: k.y + 10 });
      }
      return {
        antes: i ? 'depois' : T.length > 1 ? 'primeiro' : '',
        shift: !!t.s,
        dedoShift: l === 'E' ? 'mínimo direito' : 'mínimo esquerdo',
        opt: !!t.o,
        tecla: rot(t.k, t.s && lay !== 'abnt2'),
        c: 'cap ' + cor(f),
        dedo: nome[f]
      };
    });
    if (this.antes !== ch) {
      const u = this.antes ? this.toques(this.antes) : [];
      this.foi = u.length ? u[u.length - 1].k : '';
      this.antes = ch;
    }
    const teclas = Object.keys(P)
      .filter(id => this.ansi || (id !== 'enter0' && id !== 'enter'))
      .map(id => {
        const so = this.props.so,
          k = P[id],
          on = !!ativa[id],
          muda = !!so && !so.includes(id),
          f = D[id] || '',
          esp = (id.length > 1 && !(this.ansi && id === 'enter0')) || (muda && !on);
        return {
          x: k.x,
          y: k.y,
          y3: k.y + 4,
          w: k.w,
          label: muda && !on ? '' : k.label,
          top: so ? '' : k.top,
          lc: esp || id === ' ' ? 'p' : '',
          c:
            'tk ' +
            (f ? cor(f) : '') +
            (esp ? ' esp' : '') +
            (on ? ' on' : id === this.foi ? ' foi' : '') +
            (id === 'f' || id === 'j' ? ' casa' : ''),
          tx: k.x + k.w / 2 + (k.top && !so ? 7 : 0),
          ty: k.y + 21,
          ux: k.x + 15,
          uy: k.y + 18
        };
      });
    const dentro = this.props.dentro === true,
      repouso =
        ch && !T.length ? 'Este teclado não tem uma tecla para "' + ch + '"' : 'Descanse os dedos em A S D F e J K L ' + P['ç'].label;
    const dica = passos.length
      ? passos.map(p => (p.antes ? p.antes + ' ' : '') + (p.shift ? 'Shift mais ' : '') + p.tecla + ' com o ' + p.dedo).join(', ')
      : repouso;
    return {
      teclas,
      relevos: ['f', 'j'].map(i => ({ x: P[i].x + P[i].w / 2 - 10, y: P[i].y + 46, y2: P[i].y + 47.5 })),
      dica,
      repouso,
      iso: !this.ansi,
      rotEnter: this.props.so ? '' : 'Enter',
      falante: this.props.calado !== true,
      passos,
      parado: !passos.length,
      vez,
      m: [this.mao('E', mao.E), this.mao('D', mao.D)],
      maos: this.props.maos !== false,
      enter: 'tk f5 esp' + (ativa.enter ? ' on' : ''),
      c: (dentro ? '' : 'app v-vidro t-auto n1 ') + 'tom-' + (this.props.tom || 'neutra') + (this.props.sobrio === true ? ' sobrio' : ''),
      min: dentro ? '0' : '100vh',
      pad: dentro ? '0' : '18px 24px'
    };
  }
}
