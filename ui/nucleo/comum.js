import { loja, sessao, maquina } from './loja.js';
import { Peca } from './motor.js';
import { ajusta, toca } from './som.js';
import { ajustaMusica, pausaMusica } from './musica.js';
import { infantilPadrao } from './infantil.js';

// O que todas as telas têm: aparência, teclado, foco e contas de resultado
export class Comum extends Peca {
  // Cores e letras do Infantil: cada tela pode decidir por conta própria
  doce() {
    return infantilPadrao(this.state && this.state.ap);
  }
  lerAp(p) {
    const a = {
      visual: maquina.fraco ? 'leve' : 'vidro',
      tema: 'auto',
      tom: 'neutra',
      maos: true,
      som: true,
      somTeclas: true,
      volume: 60,
      musica: true,
      volMusica: 50,
      auto: true,
      fraco: maquina.fraco,
      layout: maquina.layout
    };
    try {
      Object.assign(a, JSON.parse(loja.getItem('digitaqui-aparencia') || '{}'));
    } catch (e) {}
    try {
      this.volta = sessao.getItem('digitaqui-volta') === '1';
      this.veio = Date.now() - Number(sessao.getItem('digitaqui-nav') || 0) < 6000;
    } catch (e) {}
    ['visual', 'tema', 'tom'].forEach(k => {
      if (p && p[k]) a[k] = p[k];
    });
    if (p && p.folha) a.folha = p.folha;
    if (p && p.matiz) {
      a.h = Number(p.matiz);
      a.s = 1;
      if (p.combina) a.a = Number(p.combina);
    }
    return a;
  }
  paleta(a, doce) {
    return '--h: ' + (a.h ?? (doce ? 305 : 238)) + '; --s: ' + (a.s ?? 1) + '; --a: ' + (a.a ?? 143);
  }
  foca() {
    const c = this.alvoTecla ? this.alvoTecla() : null,
      d = document.activeElement;
    if (d && d !== document.body && d !== document.documentElement) return;
    if (c) c.focus({ preventScroll: true });
    else window.focus();
  }
  componentDidMount() {
    this.ligaTeclas();
    let n = 0;
    clearInterval(this.tfoco);
    this.tfoco = setInterval(() => {
      if (++n > 80 || !this.ouve || (document.hasFocus() && document.activeElement !== document.body)) {
        clearInterval(this.tfoco);
        return;
      }
      this.foca();
    }, 150);
  }
  ligaTeclas() {
    this.desligaTeclas();
    this.ouve = e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (this.state.apAberta) {
        if (e.key === 'Escape') this.fechaAp();
        return;
      }
      if (this.state.ajuda) return;
      const d = document.activeElement,
        livre = !d || d === document.body || d === document.documentElement,
        escreve = d && (/^(INPUT|TEXTAREA|SELECT)$/.test(d.tagName) || d.isContentEditable),
        letra = e.key.length === 1 || e.key === 'Dead',
        botao = !livre && !escreve;
      if (escreve || (d && d.getAttribute && d.getAttribute('role') === 'slider' && !letra)) return;
      if (this.qualquer && (letra || (e.key === 'Enter' && livre)) && !(botao && e.key === ' ') && this.qualquer(e)) {
        e.preventDefault();
        return;
      }
      const c = this.alvoTecla ? this.alvoTecla() : null;
      if (c && letra && !(botao && e.key === ' ')) {
        c.focus({ preventScroll: true });
        if (this.direta) {
          e.preventDefault();
          this.direta(e);
        }
        return;
      }
      if (e.key === 'Enter' && livre && !e.repeat) {
        const b = document.querySelector('.app .pilula.forte.grande');
        if (b) {
          e.preventDefault();
          b.click();
        }
      }
    };
    window.addEventListener('keydown', this.ouve, true);
  }
  desligaTeclas() {
    if (this.ouve) window.removeEventListener('keydown', this.ouve, true);
    this.ouve = null;
  }
  // A tela de configurações abre por cima: o que estava em andamento fica parado, esperando
  abreAp() {
    this.tAp = Date.now();
    pausaMusica(true);
    this.setState({ apAberta: true });
  }
  fechaAp() {
    if (!this.state.apAberta) return;
    if (this.retoma) this.retoma(Date.now() - this.tAp);
    pausaMusica(false);
    this.setState({ apAberta: false });
    setTimeout(() => {
      const c = this.alvoTecla ? this.alvoTecla() : null;
      if (c && c.isConnected) c.focus({ preventScroll: true });
    }, 30);
  }
  // O relógio da atividade não anda enquanto as configurações estão abertas
  retoma(ms) {
    if (this.state.ini && !this.state.fim) this.setState(s => ({ ini: s.ini + ms }));
  }
  detecta(e) {
    const l = this.state.ap.layout,
      k = (e.key || '').toLowerCase();
    let n = l;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'IntlRo') n = 'abnt2';
    else if (e.code === 'Semicolon' && k === 'ç' && l !== 'pt') n = 'abnt2';
    else if (e.code === 'Quote' && k === 'º') n = 'pt';
    else if (e.code === 'Semicolon' && (k === ';' || k === ':') && (l === 'abnt2' || l === 'pt')) n = 'usint';
    else if (e.code === 'Quote' && k === "'" && l === 'usint') n = 'us';
    if (n !== l) {
      const ap = Object.assign({}, this.state.ap, { layout: n });
      this.setState({
        ap,
        avisoTec: {
          abnt2: 'Português (Brasil, ABNT2)',
          usint: 'Estados Unidos Internacional',
          us: 'Estados Unidos',
          pt: 'Português (Portugal)'
        }[n]
      });
      try {
        loja.setItem('digitaqui-aparencia', JSON.stringify(ap));
      } catch (x) {}
    }
  }
  valsAp() {
    const s = this.state,
      a = s.ap;
    ajusta(a, !!this.doce());
    ajustaMusica(a);
    return {
      ap: a,
      ehDoce: !!this.doce(),
      apAberta: !!s.apAberta,
      abrirAp: () => this.abreAp(),
      somRot: a.som ? 'Silenciar' : 'Ligar o som',
      somD: a.som ? 'M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400' : 'M16 9.500l5 5M21 9.500l-5 5',
      trocarSom: () => {
        const ap = Object.assign({}, this.state.ap, { som: !this.state.ap.som });
        this.setState({ ap });
        ajusta(ap);
        ajustaMusica(ap);
        toca('liga');
        try {
          loja.setItem('digitaqui-aparencia', JSON.stringify(ap));
        } catch (e) {}
        // Quem estava digitando continua de onde parou
        const c = this.alvoTecla ? this.alvoTecla() : null;
        if (c) setTimeout(() => c.isConnected && c.focus({ preventScroll: true }), 0);
      },
      fecharAp: () => this.fechaAp(),
      mudarAp: m => {
        const ap = Object.assign({}, this.state.ap, m);
        this.setState({ ap, avisoLeve: !!m.fraco });
        try {
          loja.setItem('digitaqui-aparencia', JSON.stringify(ap));
        } catch (e) {}
      },
      guarda: e => {
        try {
          loja.setItem('digitaqui-aparencia', JSON.stringify(this.state.ap));
          const b = e && e.currentTarget;
          sessao.setItem('digitaqui-nav', Date.now());
          sessao.setItem('digitaqui-volta', b && /^(Voltar|Sair)/.test(b.getAttribute('aria-label') || b.textContent) ? '1' : '0');
        } catch (x) {}
      },
      pousa:
        this.pousa ||
        (this.pousa = el => {
          clearInterval(this.tp);
          if (!el) return;
          if (this.state.ap.visual === 'leve' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
          const t0 = Date.now();
          this.setState({ pf: 0 });
          this.tp = setInterval(() => {
            const x = Math.min(1, (Date.now() - t0) / 800);
            this.setState({ pf: 1 - (1 - x) ** 3 });
            if (x === 1) clearInterval(this.tp);
          }, 32);
        }),
      papeis: Array.from({ length: 30 }, (_, i) => ({
        e: 8 + ((i * 37) % 84) + '%',
        c: ['#F07A97', '#F2B84B', '#4FBE86', '#56A8F0', '#9A80EA'][i % 5],
        a: ((i * 53) % 260) + 'ms',
        x: ((i * 71) % 160) - 80 + 'px',
        g: ((i * 97) % 900) - 450 + 'deg',
        w: (i % 3 ? 9 : 13) + 'px',
        h: (i % 3 ? 14 : 9) + 'px'
      })),
      avisoLeve: !!s.avisoLeve,
      entendi: () => this.setState({ avisoLeve: false, avisoTec: '' }),
      avisoTec: s.avisoTec || '',
      corS: this.paleta(a, this.doce()),
      cls:
        'app' +
        (this.doce() ? ' doce' : '') +
        (this.volta ? ' volta' : '') +
        ' v-' +
        a.visual +
        ' t-' +
        a.tema +
        (s.k ? ' crianca n0' : ' ' + (this.cor ? this.cor() : 'n1')),
      comMaos: a.maos
    };
  }
  sobe(n) {
    return Math.round(n * (this.state.pf ?? 1));
  }
  serie(bat, ms) {
    const n = Math.max(1, Math.min(600, Math.ceil(ms / 1000))),
      c = Array(n).fill(0),
      e = Array(n).fill(0);
    bat.forEach(b => {
      const i = Math.max(0, Math.min(n - 1, Math.floor(b.t / 1000)));
      if (b.ok) c[i]++;
      else e[i]++;
    });
    let soma = 0;
    return {
      r: c.map((_, i) => {
        let a = 0,
          w = 0;
        for (let k = -2; k <= 2; k++)
          if (c[i + k] !== undefined) {
            a += c[i + k] * (3 - Math.abs(k));
            w += 3 - Math.abs(k);
          }
        return Math.round((a / w) * 120) / 10;
      }),
      m: c.map((x, i) => {
        soma += x;
        return Math.round((soma * 120) / (i + 1)) / 10;
      }),
      e
    };
  }
  ritmo(S) {
    const a = S.r,
      m = a.reduce((x, y) => x + y, 0) / a.length;
    if (!m) return 0;
    return Math.max(0, Math.round(100 - (Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length) / m) * 100));
  }
  batExemplo(n, ms, falhas) {
    return Array.from({ length: n }, (_, i) => ({
      t: Math.max(0, Math.min(ms - 1, (i / n) * ms + Math.sin(i * 0.33) * 900)),
      ok: !falhas.includes(i)
    }));
  }
}
