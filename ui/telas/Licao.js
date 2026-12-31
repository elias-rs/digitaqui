import { loja, sessao, perfil, conclui, contaTecla, teclasFracas, piorSessao, nivela, treinou, ate } from '../nucleo/loja.js';
import { infoBasico, textoBasico, textoFracas, textoTeste, nivelDoTeste } from '../nucleo/licoes.js';
import { AV } from '../dados/aventuras.js';
import { dedoDe } from '../nucleo/dedos.js';
import { Comum } from '../nucleo/comum.js';
import { toca, tecla, degrau } from '../nucleo/som.js';

export default class Licao extends Comum {
  constructor(p) {
    super(p);
    this.campo = { current: null };
    this.fixa = p && AV.findIndex(a => a.id === p.aventura);
    this.av = 0;
    try {
      this.av = Math.max(
        0,
        AV.findIndex(a => a.id === sessao.getItem('digitaqui-av'))
      );
    } catch (e) {}
    if (this.fixa >= 0) this.av = this.fixa;
    this.setCampo = el => {
      this.campo.current = el;
      if (el && this.base && !el.value) el.value = this.state.txt;
    };
    let q = {};
    try {
      q = JSON.parse(sessao.getItem('digitaqui-sessao')) || {};
    } catch (e) {}
    this.modo = q.modo || 'basico';
    this.tipo = q.tipo || 'licao';
    let n = q.n || Math.min(150, ate('basico') + 1);
    if (n === 148 && this.tipo === 'licao' && piorSessao('basico')) n = piorSessao('basico');
    this.i =
      this.tipo === 'teste'
        ? {
            n,
            foco: 'Teste de nível',
            sub: 'Um minuto para achar o seu ponto de partida',
            meta: this.modo === 'expert' ? 50 : 20,
            min: this.modo === 'expert' ? 94 : 85,
            limite: 60
          }
        : this.tipo === 'reforco'
          ? { n, foco: 'Reforço rápido', sub: 'As teclas em que você mais errou', meta: 20, min: 90 }
          : infoBasico(n);
    this.nPedido = q.n || n;
    const k = sessao.getItem('digitaqui-crianca') === '1';
    this.bat = [];
    this.state = Object.assign(this.zero(), { k, foco: false, ap: this.lerAp(p) });
    if (!k) this.state.alvo = this.novoTexto();
  }
  novoTexto() {
    return this.tipo === 'teste'
      ? textoTeste(this.modo)
      : this.tipo === 'reforco'
        ? textoFracas(teclasFracas(5).join(''))
        : textoBasico(this.i.n, { layout: this.state.ap.layout, fracas: teclasFracas(8).join('') });
  }
  doce() {
    return !!this.state.k;
  }
  alvoTecla() {
    return this.state.fim ? null : this.campo.current;
  }
  zero() {
    return { txt: '', ini: null, agora: 0, toques: 0, erros: 0, por: {}, fim: false, exemplo: false, ruim: false };
  }
  texto(k) {
    return (this.state && this.state.alvo) || AV[this.av].frases[0];
  }
  sorteia(k, atual) {
    if (!k) return this.novoTexto();
    const B = AV[this.av].frases;
    let t;
    do {
      t = B[Math.floor(Math.random() * B.length)];
    } while (t === atual);
    return t;
  }
  componentWillUnmount() {
    this.desligaTeclas();
    clearInterval(this.t);
  }
  para() {
    clearInterval(this.t);
    if (!this.state.fim) {
      if (!this.state.k) toca('parou');
      if (this.state.toques > 20) treinou();
      this.setState({ fim: true });
    }
  }
  guardaRecorde(n, s) {
    const tq = n.toques || s.toques,
      er = n.erros ?? s.erros,
      pr = tq ? ((tq - er) / tq) * 100 : 100,
      ms = Date.now() - (n.ini || s.ini || Date.now()),
      vel = ms > 1500 ? Math.round(tq / 5 / (ms / 60000)) : 0,
      total = s.k ? (tq - er) * 10 + this.maior() * 5 : vel,
      ch = s.k ? AV[this.av].id : this.tipo + this.i.n;
    n.total = total;
    n.recorde = false;
    try {
      const R = JSON.parse(loja.getItem('digitaqui-recordes') || '{}');
      n.recorde = R[ch] > 0 && total > R[ch];
      if (!(R[ch] >= total)) {
        R[ch] = total;
        loja.setItem('digitaqui-recordes', JSON.stringify(R));
      }
    } catch (e) {}
  }
  maior() {
    let m = 0,
      q = 0;
    this.bat.forEach(b => {
      q = b.ok ? q + 1 : 0;
      m = Math.max(m, q);
    });
    return m;
  }
  palavras(alvo, v) {
    let p = 0;
    return alvo.split(' ').map(w => {
      const n = w.length + 1,
        d = v.slice(p, p + n),
        a = alvo.slice(p, p + n);
      p += n;
      return {
        f: n + ' 1 0',
        w: Math.round(Math.min(1, d.length / Math.min(n, a.length || n)) * 100) + '%',
        c: a.startsWith(d) ? '' : 'falha'
      };
    });
  }
  temQ() {
    let q = 0;
    for (let i = this.bat.length - 1; i >= 0 && this.bat[i].ok; i--) q++;
    return q;
  }
  seguidas() {
    let q = 0;
    for (let i = this.bat.length - 1; i >= 0 && this.bat[i].ok; i--) q++;
    return { temSeg: q >= 10 && !this.state.fim, segC: 'seguidas s' + (Math.floor(q / 10) % 2), segT: q + ' acertos seguidos' };
  }
  andar(v) {
    const s = this.state,
      alvo = this.texto(s.k);
    if (s.fim) return;
    const I = s.k ? {} : this.i,
      devolve = () => {
        if (this.campo.current) this.campo.current.value = s.txt;
      };
    if (I.semApagar && v.length < s.txt.length) {
      devolve();
      return;
    }
    if (I.trava && v.length > s.txt.length && !alvo.startsWith(v) && v.normalize('NFC') !== alvo.slice(0, v.length)) {
      const c = alvo[s.txt.length];
      if (s.ini !== null) {
        this.bat.push({ t: Date.now() - s.ini, ok: false });
        contaTecla(c, false);
      }
      toca('erro');
      this.setState({ toques: s.toques + 1, erros: s.erros + 1, ruim: true, por: Object.assign({}, s.por, { [c]: (s.por[c] || 0) + 1 }) });
      devolve();
      return;
    }
    v = v.replace(/\n/g, '').slice(0, alvo.length);
    const n = { txt: v, ruim: false };
    if (s.ini === null && v) {
      n.ini = Date.now();
      n.agora = Date.now();
      clearInterval(this.t);
      this.t = setInterval(() => {
        const a = Date.now(),
          e = this.state;
        if (I.limite && a - e.ini >= I.limite * 1000) {
          this.termina({ agora: e.ini + I.limite * 1000, acabou: true }, e);
          return;
        }
        this.setState({ agora: a });
      }, 200);
    }
    if (v.length > s.txt.length) {
      let e = 0;
      const por = Object.assign({}, s.por);
      for (let i = s.txt.length; i < v.length; i++)
        if (v[i] !== alvo[i]) {
          e++;
          por[alvo[i]] = (por[alvo[i]] || 0) + 1;
        }
      for (let i = s.txt.length; i < v.length; i++) this.bat.push({ t: Date.now() - (n.ini || s.ini), ok: v[i] === alvo[i] });
      n.toques = s.toques + v.length - s.txt.length;
      n.erros = s.erros + e;
      n.por = por;
      n.ruim = e > 0;
      for (let i = s.txt.length; i < v.length; i++) contaTecla(alvo[i], v[i] === alvo[i]);
      const q = this.temQ();
      if (e) toca('erro');
      else if (s.k) toca('acerto', { tom: degrau((q - 1) % 8) });
      else tecla(v.slice(-1));
      if (!e && q && q % 10 === 0) toca('sequencia', { vol: s.k ? 0.9 : 0.55 });
    } else if (v.length < s.txt.length) toca('apaga');
    if (v === alvo || (I.semApagar && v.length >= alvo.length)) {
      n.agora = Date.now();
      n.acabou = v !== alvo;
      this.termina(n, Object.assign({}, s, n));
      return;
    }
    this.setState(n);
    if (I.ditado) this.dita(alvo, v);
  }
  // Ditado: cada frase aparece por quatro segundos
  dita(alvo, v) {
    const f = (alvo.slice(0, v.length).match(/[.!?] /g) || []).length;
    if (f === this.frase) return;
    this.frase = f;
    clearTimeout(this.td);
    this.setState({ esconde: false });
    this.td = setTimeout(() => this.setState({ esconde: true }), 4000);
  }
  termina(n, s) {
    clearInterval(this.t);
    n.fim = true;
    this.guardaRecorde(n, s);
    const txt = n.txt ?? s.txt,
      alvo = this.texto(s.k),
      ms = n.agora - s.ini;
    let c = 0;
    for (let i = 0; i < txt.length; i++) if (txt[i] === alvo[i]) c++;
    const ppm = ms > 1500 ? Math.round(c / 5 / (ms / 60000)) : 0,
      prec = s.toques ? Math.round(((s.toques - s.erros) / s.toques) * 100) : 100,
      est = prec < this.i.min ? 1 : ppm >= this.i.meta ? 3 : 2;
    if (s.k) {
      treinou();
      try {
        const f = JSON.parse(loja.getItem('digitaqui-figurinhas') || '[]'),
          id = AV[this.av].id;
        if (!f.includes(id)) loja.setItem('digitaqui-figurinhas', JSON.stringify(f.concat(id)));
      } catch (e) {}
    } else if (this.tipo === 'licao') {
      const r = conclui('basico', this.nPedido, { ppm, prec, est, inteiro: true });
      n.recorde = r.bate;
      n.passou = r.ok;
      toca(!r.ok ? 'quase' : r.bate ? 'recorde' : 'conclui');
    } else {
      treinou();
      toca('conclui');
      if (this.tipo === 'teste') {
        n.nivel = nivelDoTeste(this.modo, ppm, prec);
        nivela(this.modo, n.nivel);
      }
    }
    this.setState(n);
  }
  componentDidUpdate() {
    const a = this.state.fim ? null : document.querySelector('.licao .texto .at');
    if (a && a !== this.ult) {
      this.ult = a;
      const t = a.parentElement,
        h = a.offsetHeight || 1,
        y = a.offsetTop - t.offsetTop;
      t.scrollTop = Math.max(0, y - h * 1.2);
    }
  }
  renderVals() {
    const s = this.state,
      alvo = this.texto(s.k),
      v = s.txt;
    const ms = s.ini === null ? 0 : Math.max(0, s.agora - s.ini),
      seg = Math.floor(ms / 1000);
    let certos = 0;
    for (let i = 0; i < v.length; i++) if (v[i] === alvo[i]) certos++;
    const ppm = ms > 1500 ? Math.round(Math.max(0, certos - (this.base || 0)) / 5 / (ms / 60000)) : 0;
    const prec = s.toques ? Math.round(((s.toques - s.erros) / s.toques) * 100) : 100;
    const pct = Math.round((v.length / alvo.length) * 100);
    let err = -1;
    for (let i = 0; i < v.length; i++)
      if (v[i] !== alvo[i]) {
        err = i;
        break;
      }
    const I = this.i,
      completo = v === alvo || !!s.acabou,
      est = !completo || prec < (s.k ? 87 : I.min) ? 1 : s.k || ppm >= I.meta ? 3 : 2;
    const zerar = extra => {
      clearInterval(this.t);
      this.bat = [];
      this.base = 0;
      clearTimeout(this.td);
      this.frase = -1;
      this.setState(Object.assign(this.zero(), extra || {}));
      if (this.campo.current) this.campo.current.value = '';
      setTimeout(() => this.campo.current && this.campo.current.focus(), 60);
    };
    const mapa = Object.entries(s.por)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
    const passo = v.length % 2;
    return {
      ...this.valsAp(),
      titulo: s.k ? AV[this.av].nome : this.tipo === 'licao' ? 'Sessão ' + this.nPedido + ': ' + I.foco : I.foco,
      sub: s.k ? 'Aventura' : I.sub || I.nivel + ', meta de ' + I.meta + ' palavras por minuto',
      metaT: 'meta de ' + I.meta,
      comTeclado: s.k || !I.semTeclado,
      rotT: I.limite && !s.k ? 'Restante' : 'Tempo',
      tempo: (x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'))(
        I.limite && !s.k && !s.fim ? Math.max(0, I.limite - seg) : seg
      ),
      ppm,
      ppmFim: ppm,
      precisao: prec,
      pct,
      pctW: pct + '%',
      crianca: s.k,
      adulto: !s.k,
      digitando: !s.fim,
      fim: s.fim,
      alvo,
      trocarCrianca: () => zerar({ k: !s.k, alvo: s.k ? this.novoTexto() : null }),
      recomecar: () => zerar({ alvo: this.sorteia(s.k, alvo) }),
      completo,
      temCena: s.k && !s.fim,
      fimA: s.fim && !s.k,
      fimC: s.fim && s.k,
      leveE: s.ap.visual === 'leve',
      recorde: !!s.recorde,
      total: s.total ?? Math.max(0, (s.toques - s.erros) * 10),
      est5: !completo ? 1 : prec >= 97 ? 5 : prec >= 90 ? 4 : prec >= 80 ? 3 : 2,
      fraseE: completo ? 'Figurinha de ' + AV[this.av].quem + ' para a sua coleção.' : 'Parar também vale. O treino conta.',
      medE: [
        { n: 'Precisão', v: prec, u: '%' },
        { n: 'Seguidos', v: this.maior(), u: 'acertos' },
        { n: 'Velocidade', v: ppm, u: 'por minuto' }
      ],
      metas: [
        { n: 'Precisão', v: this.sobe(prec) + '%', t: 'mínimo ' + I.min + '%', ok: prec >= I.min },
        {
          n: 'Duração',
          v: Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'),
          t: (v.trim() ? v.trim().split(/\s+/).length : 0) + ' palavras',
          ok: false
        },
        { n: 'Maior sequência', v: String(this.sobe(this.maior())), t: 'acertos seguidos', ok: false }
      ],
      bateu: ppm >= I.meta,
      parou: !completo,
      compA: completo && !s.k,
      compC: completo && s.k,
      cenaA: AV[this.av].id,
      txt: v,
      segN: this.temQ(),
      proximaAv: () => {
        this.av = (this.av + 1) % AV.length;
        try {
          sessao.setItem('digitaqui-av', AV[this.av].id);
        } catch (e) {}
        zerar({ alvo: this.sorteia(true, '') });
      },
      retC: 'retorno' + (completo ? ' certo' : ''),
      retT: completo ? ['Boa!', 'Boa!', 'Muito bem!', 'Excelente!'][est] : 'Tudo bem parar',
      retS: completo
        ? s.k
          ? 'Figurinha de ' + AV[this.av].quem + ' para a sua coleção.'
          : s.erros
            ? 'Você corrigiu e chegou ao fim.'
            : 'Nenhum erro nesta lição.'
        : 'Volte quando quiser. O treino conta.',
      ppmS: this.sobe(ppm),
      precS: this.sobe(prec),
      palS: this.sobe(v.trim() ? v.trim().split(/\s+/).length : 0),
      serie: this.serie(this.bat, ms),
      ritmo: this.ritmo(this.serie(this.bat, ms)),
      ppmTxt: s.k ? 'palavras por minuto' : 'palavras/min, meta ' + I.meta,
      precTxt: 'de precisão, mínimo ' + (s.k ? 87 : I.min) + '%',
      encerrar: () => this.para(),
      repetir: () => zerar(),
      campo: this.setCampo,
      aoDigitar: e => {
        if (e.nativeEvent && e.nativeEvent.isComposing) return;
        this.andar(e.target.value);
      },
      aoCompor: e => this.andar(e.target.value),
      tecla: e => {
        this.detecta(e);
        if (e.key === 'Enter') e.preventDefault();
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          if (e.nativeEvent) e.nativeEvent.stopImmediatePropagation();
          this.para();
        }
      },
      focar:
        this.focar ||
        (this.focar = el => {
          if (el) {
            try {
              window.scrollTo(0, 0);
            } catch (e) {}
            setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 900);
          }
        }),
      foco: () => this.setState({ foco: true }),
      semFoco: () => this.setState({ foco: false }),
      caixa: 'cartao licao' + (s.esconde && !s.k ? ' escondida' : '') + (s.foco ? ' foco' : '') + (s.ruim && !s.fim ? ' errou' : ''),
      ...this.seguidas(),
      pals: this.palavras(alvo, v),
      letras: alvo.split('').map((ch, i) => {
        const f = i < v.length,
          ok = f && v[i] === ch,
          at = i === v.length;
        return { ch, c: at ? 'at' : !f ? '' : ok ? 'ok' : 'mal' };
      }),
      proxima: alvo[v.length] || '',
      aviso:
        err >= 0
          ? 'Era “' + (alvo[err] === ' ' ? 'espaço' : alvo[err]) + '”. Use Apagar para corrigir.'
          : !s.foco
            ? 'É só começar a digitar. O tempo conta da primeira tecla.'
            : v
              ? 'Tudo certo até aqui.'
              : 'Pode começar. O tempo conta da primeira tecla.',
      avisoC: err >= 0 ? 'mal-t' : '',
      tatuX: Math.round((v.length / alvo.length) * 1040),
      bola: s.ruim && !s.fim,
      andando: !(s.ruim && !s.fim),
      p1: passo ? 'M54 172 L46 182' : 'M54 172 L60 182',
      p2: passo ? 'M104 172 L112 182' : 'M104 172 L98 182',
      umbus: [0, 1, 2, 3, 4].map(i => {
        const x = 270 + i * 190;
        return { x, lx: x - 4, f: 'M' + x + ' 151 l7 -9', op: (v.length / alvo.length) * 1040 + 150 > x ? 0 : 1 };
      }),
      fimTitulo: completo
        ? s.k
          ? AV[this.av].chega
          : this.tipo === 'teste'
            ? s.nivel
              ? 'Você já pode começar na sessão ' + (s.nivel + 1)
              : 'Comece pelo início da trilha'
            : this.tipo === 'reforco'
              ? 'Reforço concluído'
              : prec >= I.min
                ? 'Lição concluída'
                : 'Quase lá'
        : 'Você parou aqui',
      fimSub: completo
        ? this.tipo === 'teste'
          ? 'As sessões anteriores ficam abertas para praticar.'
          : prec < I.min && this.tipo === 'licao'
            ? 'Para avançar, a precisão precisa chegar a ' + I.min + '%. Tente mais devagar.'
            : perfil.visitante
              ? 'Como visitante, o progresso se apaga ao sair.'
              : 'Seu progresso foi salvo neste perfil.'
        : 'O que você digitou até agora conta como treino.',
      estrelas: [1, 2, 3].map(i => ({
        c: 'estrela' + (i <= est ? ' ganhou' : ''),
        d: i * 180 + 'ms',
        cor: i <= est ? '#FFC145' : 'transparent',
        linha: i <= est ? '#A86C00' : 'var(--tinta2)'
      })),
      estrelasTxt: est + ' de 3 estrelas',
      palavras: v.trim() ? v.trim().split(/\s+/).length : 0,
      reforcoTitulo: mapa.length ? 'Teclas para reforçar' : 'Nenhuma tecla errada',
      reforco: mapa.map(([c, n]) => ({
        ch: c === ' ' ? 'Espaço' : c,
        cor: 'tecla ' + dedoDe(c) + (c === ' ' ? ' larga' : ''),
        txt: n === 1 ? 'errou 1 vez' : 'errou ' + n + ' vezes'
      }))
    };
  }
}
