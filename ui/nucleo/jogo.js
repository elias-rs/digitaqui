import { loja, sessao, treinou, conclui } from './loja.js';
import { TOTAL, nivelDoJogo, telaInfantil, preparaInfantil } from './infantil.js';
import { cria, r1, DEDO, corDedo, PELES } from './desenho.js';
import { Comum } from './comum.js';
import { toca, degrau } from './som.js';
import { tocaMusica, paraMusica } from './musica.js';
import { premia } from './premios.js';
import { logo } from './festa.js';
import { JOGOS } from '../dados/jogos.js';

// Partes iguais em todos os minigames: vida, teclas, laço de desenho, começo e fim
export class Jogo extends Comum {
  iniciaJogo(p) {
    let h = { quem: 'menina', pele: 'moreno' };
    try {
      Object.assign(h, JSON.parse(loja.getItem('digitaqui-heroi') || '{}'));
    } catch (e) {}
    // Aberto pela trilha, o jogo é uma lição; aberto pelo cartaz, é só diversão, no nível da criança
    this.licao = Number(sessao.getItem('digitaqui-jogo')) || 0;
    this.N = nivelDoJogo(this.licao);
    this.campoEl = null;
    this.campo = el => {
      this.campoEl = el;
    };
    this.state = {
      ap: this.lerAp(p),
      h,
      fase: 'inicio',
      vida: 100,
      pontos: 0,
      seg: 0,
      melhor: 0,
      erros: 0,
      toques: 0,
      prog: 0,
      pocoes: 0,
      prox: '',
      msg: '',
      msgN: 0,
      tec: false,
      barra: 0
    };
    this.palco = el => {
      if (el === this.svgPai) return;
      cancelAnimationFrame(this.raf);
      if (this.olho) this.olho.disconnect();
      this.svgPai = el;
      if (!el) return;
      el.innerHTML = '';
      this.id = 'j' + Math.random().toString(36).slice(2, 7);
      this.svg = cria(el, 'svg', {
        viewBox: '0 0 1280 760',
        preserveAspectRatio: 'xMidYMax slice',
        width: '100%',
        height: '100%',
        'aria-hidden': 'true'
      });
      this.calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.leve = this.state.ap.visual === 'leve' || this.calmo;
      this.T = 0;
      this.parts = [];
      this.monta(this.svg);
      this.visivel = true;
      try {
        this.olho = new IntersectionObserver(v => {
          this.visivel = v[0].isIntersecting;
        });
        this.olho.observe(el);
      } catch (e) {}
      let u = performance.now();
      const laco = n => {
        this.raf = requestAnimationFrame(laco);
        const dt = Math.max(0, Math.min(0.04, (n - u) / 1000));
        u = n;
        if (!this.visivel || this.state.apAberta) return;
        this.leve = this.state.ap.visual === 'leve' || this.calmo;
        this.T += dt;
        this.quadro(dt);
        this.particulas(dt);
      };
      this.raf = requestAnimationFrame(laco);
    };
  }
  componentDidMount() {
    super.componentDidMount();
    if (!this.semTrilha) tocaMusica(this.jogo, this.N.forca);
  }
  componentWillUnmount() {
    this.desligaTeclas();
    clearTimeout(this.tm);
    clearTimeout(this.tr);
    paraMusica();
    cancelAnimationFrame(this.raf);
    if (this.olho) this.olho.disconnect();
  }
  doce() {
    return true;
  }
  // O nome vem da lista de minigames, pela classe da tela
  get jogo() {
    return (this.__jogo ||= JOGOS.find(j => j.tela === this.constructor.name) || JOGOS[0]).id;
  }
  solta(pai, forma, at, o) {
    if (this.leve || this.parts.length > 140) return;
    const e = cria(pai, forma, at);
    this.parts.push(Object.assign({ e, x: 0, y: 0, vx: 0, vy: 0, g: 0, t: 0, dur: 0.8, giro: 0, r: 0, cresce: 0 }, o));
  }
  particulas(dt) {
    this.parts = this.parts.filter(p => {
      p.t += dt;
      if (p.t >= p.dur) {
        p.e.remove();
        return false;
      }
      p.vy += p.g * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += p.giro * dt;
      const k = p.t / p.dur;
      p.e.setAttribute(
        'transform',
        'translate(' + r1(p.x) + ' ' + r1(p.y) + ') rotate(' + r1(p.r) + ') scale(' + r1((1 + p.cresce * k) * 100) / 100 + ')'
      );
      p.e.setAttribute('opacity', r1((k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4) * (p.op || 1) * 100) / 100);
      return true;
    });
  }
  estrelinhas(pai, x, y, n, cores) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + Math.random(),
        v = 90 + Math.random() * 130;
      this.solta(
        pai,
        i % 2 ? 'circle' : 'path',
        i % 2
          ? { r: 5, fill: cores[i % cores.length] }
          : { d: 'M0 -9L3 -3 9 -2 4 3 6 9 0 5 -6 9 -4 3 -9 -2 -3 -3Z', fill: cores[i % cores.length] },
        { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 320, giro: 200, dur: 0.7 + Math.random() * 0.4 }
      );
    }
  }
  // Uma palavra que a criança já sabe escrever. No começo, viram grupinhos de letras. Não repete as últimas
  palavra(min = 2, max = 12, primeira = '') {
    const ok = p => p.length >= min && p.length <= max && !primeira.includes(p[0]) && !(this.ditas || []).includes(p),
      P = this.N.palavras.filter(ok);
    let p;
    if (P.length > 5) p = P[Math.floor(Math.random() * P.length)];
    else {
      const L = [...this.N.letras].filter(c => !primeira.includes(c)),
        q = Math.max(2, Math.min(3, max));
      p = Array.from({ length: q }, () => L[Math.floor(Math.random() * L.length)]).join('');
    }
    this.ditas = (this.ditas || []).concat(p).slice(-24);
    return p;
  }
  fala(msg) {
    this.setState(s => ({ msg, msgN: s.msgN + 1 }));
    clearTimeout(this.tm);
    this.tm = setTimeout(() => this.setState({ msg: '' }), 1700);
  }
  acerta(n) {
    // A nota sobe com os acertos seguidos. No jogo dos vaga-lumes, cada um já tem a sua
    if (!this.temNotas) toca('acerto', { tom: degrau(this.state.seg % 8) });
    this.setState(s => ({ toques: s.toques + 1, pontos: s.pontos + (n || 1), seg: s.seg + 1, melhor: Math.max(s.melhor, s.seg + 1) }));
  }
  fere(q) {
    toca('dano');
    let v = Math.max(0, (this.vida ?? 100) - q);
    this.vida = v;
    this.setState(s => ({ vida: v, erros: s.erros + 1, toques: s.toques + 1, seg: 0, dor: (s.dor || 0) + 1 }));
    return v;
  }
  cura(q) {
    toca('cura');
    this.vida = Math.min(100, (this.vida ?? 100) + q);
    this.setState(s => ({ vida: this.vida, pocoes: s.pocoes + 1 }));
  }
  comeca() {
    this.vida = 100;
    if (this.state.fase === 'fim' && !this.semTrilha) tocaMusica(this.jogo, this.N.forca);
    this.setState({
      fase: 'jogo',
      barra: 0,
      perdeu: false,
      vida: 100,
      pontos: 0,
      seg: 0,
      melhor: 0,
      erros: 0,
      toques: 0,
      prog: 0,
      pocoes: 0,
      msg: ''
    });
    this.svgPai && this.zera();
    setTimeout(() => this.campoEl && this.campoEl.focus({ preventScroll: true }), 60);
  }
  alvoTecla() {
    return this.state.fase === 'jogo' ? this.campoEl : null;
  }
  qualquer(e) {
    if (this.state.fase !== 'inicio') return false;
    this.comeca();
    return true;
  }
  encerra(tit, perdeu, extra) {
    if (this.state.fase !== 'jogo' || this.acabando) return;
    this.acabando = true;
    if (perdeu) toca('perdeu', { daqui: 0.15 });
    paraMusica(0.9);
    this.setState(s => {
      this.acabando = false;
      const prec = s.toques ? ((s.toques - s.erros) / s.toques) * 100 : 100,
        vida = Math.max(0, this.vida ?? 100),
        total = s.pontos * 10 + s.melhor * 5 + (perdeu ? 0 : Math.round(vida) * 3);
      const est = Math.min(
        this.teto || 5,
        perdeu ? Math.min(2, Math.floor(s.prog * 3)) : prec >= 96 ? 5 : prec >= 88 ? 4 : prec >= 75 ? 3 : 2
      );
      let recorde = false,
        antes = null;
      try {
        const R = JSON.parse(loja.getItem('digitaqui-recordes') || '{}');
        recorde = R[this.jogo] > 0 && total > R[this.jogo];
        if (!(R[this.jogo] >= total)) {
          R[this.jogo] = total;
          loja.setItem('digitaqui-recordes', JSON.stringify(R));
        }
      } catch (e) {}
      if (this.licao)
        antes = conclui('infantil', this.licao, { ppm: 0, prec: Math.round(prec), est: est > 4 ? 3 : est > 2 ? 2 : 1, inteiro: !perdeu });
      else treinou(perdeu ? 3 : 8);
      if (est)
        try {
          const E = JSON.parse(loja.getItem('digitaqui-estrelas') || '{}');
          if (!(E[this.jogo] >= est)) {
            E[this.jogo] = est;
            loja.setItem('digitaqui-estrelas', JSON.stringify(E));
          }
        } catch (e) {}
      this.fimE = {
        prec,
        recorde,
        seguidos: s.melhor,
        nivel: this.N.n,
        inteira: !perdeu && vida >= 100 && !s.pocoes,
        virou: !!antes && antes.ok && antes.antes.q > 0 && !antes.antes.ok,
        ...extra
      };
      return { fase: 'fim', barra: 0, tit, prox: '', msg: '', perdeu: !!perdeu, est, total, recorde };
    });
    if (!perdeu)
      try {
        const k = 'digitaqui-jogos',
          f = JSON.parse(loja.getItem(k) || '[]');
        if (!f.includes(this.jogo)) loja.setItem(k, JSON.stringify(f.concat(this.jogo)));
      } catch (e) {}
    // As insígnias esperam as estrelas terminarem de cair
    setTimeout(() => {
      premia(this.fimE);
      logo(perdeu ? 900 : 2400);
    }, 0);
  }
  heroi(m) {
    const h = Object.assign({}, this.state.h, m);
    this.setState({ h });
    try {
      loja.setItem('digitaqui-heroi', JSON.stringify(h));
    } catch (e) {}
    if (this.b) {
      this.b.veste(h);
      this.b.rosto = 'feliz';
      clearTimeout(this.tr);
      this.tr = setTimeout(() => {
        this.b.rosto = 'sorri';
      }, 900);
    }
  }
  teclaJogo(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
    if (e.key.length !== 1) return;
    e.preventDefault();
    if (e.repeat) return;
    this.letra(e.key.toLowerCase());
  }
  // Só os jogos em que se segura uma tecla usam
  soltaTecla(e) {
    if (this.largou) this.largou((e.key || '').toLowerCase());
  }
  valsJogo(d) {
    const s = this.state,
      prec = s.toques ? Math.round(((s.toques - s.erros) / s.toques) * 100) : 100;
    return {
      ...this.valsAp(),
      palco: this.palco,
      campo: this.campo,
      tecla: e => {
        if (s.fase === 'jogo') this.teclaJogo(e);
      },
      soltou: e => this.soltaTecla(e),
      saiuFoco: () => this.largou && this.largou(''),
      temBarra: s.fase === 'jogo' && !!s.pede,
      pede: s.pede || '',
      barraW: Math.round((s.barra || 0) * 100) + '%',
      comBarra: s.barra !== null && s.barra !== undefined && s.barra >= 0,
      digita: e => {
        const c = e.target.value.slice(-1).toLowerCase();
        e.target.value = '';
        if (c && s.fase === 'jogo') this.letra(c);
      },
      nomeJogo: (this.licao ? 'Lição ' + this.licao + ': ' : '') + d.nome,
      proxT: !this.licao ? 'Outros jogos' : this.licao < TOTAL ? 'Próxima lição' : 'Ir para a trilha',
      proxH: '#' + (this.licao && this.licao < TOTAL ? telaInfantil(this.licao + 1) : 'Trilha'),
      prox1: () => {
        if (this.licao && this.licao < TOTAL) preparaInfantil(this.licao + 1);
      },
      saiT: this.licao ? 'Ir para a trilha' : 'Outros jogos',
      regra: d.regra,
      regra2: d.regra2,
      inicio: s.fase === 'inicio',
      jogando: s.fase === 'jogo',
      fim: s.fase === 'fim',
      comecar: () => this.comeca(),
      refocar: () => this.campoEl && this.campoEl.focus({ preventScroll: true }),
      vidaW: s.vida + '%',
      vidaC: 'vida' + (s.vida <= 30 ? ' pouca' : s.vida <= 60 ? ' media' : '') + ' d' + ((s.dor || 0) % 2),
      vidaT: 'Vida: ' + Math.round(s.vida) + ' de 100',
      jornC: 'cano jornada' + (this.semJornada ? ' oculta' : ''),
      progW: Math.round(s.prog * 100) + '%',
      pontos: s.pontos,
      temSeq: s.seg >= 8,
      seqT: s.seg + ' seguidos',
      temHeroi: d.heroi !== false,
      quens: [
        ['menina', 'Menina'],
        ['menino', 'Menino']
      ].map(x => ({ nome: x[1], on: s.h.quem === x[0], ir: () => this.heroi({ quem: x[0] }) })),
      peles: Object.keys(PELES).map(k => ({
        cor: PELES[k][0],
        rot: 'Tom de pele ' + { claro: 'claro', medio: 'médio', moreno: 'moreno', escuro: 'escuro' }[k],
        on: s.h.pele === k,
        ir: () => this.heroi({ pele: k })
      })),
      temDica: s.fase === 'jogo' && !!s.prox && !s.pede,
      dicaL: s.prox === ' ' ? 'Espaço' : (s.prox || '').toUpperCase(),
      dicaC: 'cap ' + corDedo(s.prox),
      dicaD: DEDO[s.prox] || '',
      prox: s.prox,
      tec: s.tec && s.fase === 'jogo',
      trocaTec: () => {
        this.setState({ tec: !s.tec });
        if (this.campoEl) this.campoEl.focus({ preventScroll: true });
      },
      temMsg: !!s.msg,
      msg: s.msg,
      msgC: 'grito g' + (s.msgN % 2),
      ganhou: s.fase === 'fim' && !s.perdeu,
      perdeu: s.fase === 'fim' && !!s.perdeu,
      leveE: s.ap.visual === 'leve',
      est: s.est || 0,
      total: s.total || 0,
      recorde: !!s.recorde,
      frase: s.perdeu
        ? 'Quase! Cada tentativa deixa os dedos mais espertos.'
        : ['', '', 'Você chegou ao fim!', 'Muito bem!', 'Que dedos rápidos!', 'Perfeito!'][s.est || 2],
      medidas: [
        { n: 'Precisão', v: prec, u: '%' },
        { n: 'Seguidos', v: s.melhor, u: s.melhor === 1 ? 'acerto' : 'acertos' },
        { n: 'Vida', v: Math.round(s.vida), u: '%' }
      ],
      retT: s.tit || 'Muito bem!',
      retS:
        'Precisão de ' +
        prec +
        '%, ' +
        s.melhor +
        ' acertos seguidos' +
        (s.pocoes ? ' e ' + s.pocoes + (s.pocoes > 1 ? ' poções' : ' poção') : '') +
        '.',
      focar:
        this.focar ||
        (this.focar = el => {
          if (el && this.vida !== undefined) setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 900);
        }),
      prontoRef:
        this.prontoRef ||
        (this.prontoRef = el => {
          if (el && this.veio) setTimeout(() => el.focus({ preventScroll: true }), 80);
        })
    };
  }
}
