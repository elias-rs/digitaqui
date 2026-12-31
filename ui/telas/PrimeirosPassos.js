import { sessao } from '../nucleo/loja.js';
import { Comum } from '../nucleo/comum.js';
import { toca, degrau } from '../nucleo/som.js';
import { infantilPadrao, preparaInfantil } from '../nucleo/infantil.js';

const TAREFAS = [
  null,
  ['KeyF', 'KeyJ'],
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
  ['Space', 'Space', 'Space'],
  ['KeyG', 'KeyF', 'KeyH', 'KeyJ', 'KeyG', 'KeyF', 'KeyH', 'KeyJ']
];
const TEXTOS = [
  ['Primeiro, sente-se bem', 'Uma boa posição cansa menos e deixa os dedos soltos.'],
  ['Ache o risquinho em relevo', 'Feche os olhos e passe os indicadores pelas teclas. Só o F e o J têm um relevo. Aperte os dois.'],
  ['Um dedo para cada tecla', 'A partir do F e do J, os outros dedos caem ao lado. Aperte a tecla destacada com o dedo dela.'],
  ['Os polegares cuidam do espaço', 'Deixe os dois polegares sobre a barra. Aperte três vezes, com o que for mais fácil.'],
  ['Estica e volta', 'Para alcançar outra tecla, só um dedo sai. Depois ele volta para o relevo.'],
  ['Mãos no lugar!', 'Esta é a sua base. Toda lição começa e termina aqui.']
];
export default class PrimeirosPassos extends Comum {
  constructor(p) {
    super(p);
    this.el = null;
    this.campo = el => {
      this.el = el;
    };
    this.focar = el => {
      if (el && (this.mexeu || this.veio)) setTimeout(() => el.focus({ preventScroll: true }), 60);
    };
    this.state = { ap: this.lerAp(p), n: p && p.passo ? Number(p.passo) : 0, i: 0, ruim: false };
  }
  alvoTecla() {
    const T = TAREFAS[this.state.n];
    return T && this.state.i < T.length ? this.el : null;
  }
  direta(e) {
    if (!e.repeat) this.bate(e.code, e.key.toLowerCase());
  }
  qualquer(e) {
    if (this.state.n !== 0) return false;
    this.vai(1);
    return true;
  }
  componentWillUnmount() {
    this.desligaTeclas();
  }
  cor() {
    return 'n0';
  }
  vai(n) {
    this.mexeu = true;
    if (n >= 5) toca('conclui', { daqui: 0.15 });
    this.setState({ n, i: 0, ruim: false });
    setTimeout(() => {
      if (this.el && TAREFAS[n]) this.el.focus({ preventScroll: true });
    }, 80);
  }
  bate(code, ch) {
    const s = this.state,
      T = TAREFAS[s.n];
    if (!T || s.i >= T.length) return;
    this.mexeu = true;
    const a = T[s.i],
      ok = code ? code === a : a === 'Space' ? ch === ' ' : a === 'Semicolon' ? 'ç;'.includes(ch) : a === 'Key' + ch.toUpperCase();
    toca(ok ? 'acerto' : 'erro', { tom: ok ? degrau(s.i) : 0 });
    if (ok && s.i + 1 === T.length) toca('sequencia', { daqui: 0.16 });
    this.setState(ok ? { i: s.i + 1, ruim: false } : { ruim: true, tr: (s.tr || 0) + 1 });
  }
  renderVals() {
    const s = this.state,
      n = s.n,
      T = TAREFAS[n],
      fim = n >= 5,
      feito = !!T && s.i >= T.length,
      a = T && !feito ? T[s.i] : '';
    const alvo =
      a === 'Space'
        ? ' '
        : a === 'Semicolon'
          ? s.ap.layout === 'abnt2' || s.ap.layout === 'pt' || !s.ap.layout
            ? 'ç'
            : ';'
          : a.slice(3).toLowerCase();
    const tecl = k => 'teclona ' + (k === 'KeyF' ? 'f2e' : 'f2d') + (a === k ? ' chama' : '') + (T && T.indexOf(k) < s.i ? ' foi' : '');
    const BASE = ['A', 'S', 'D', 'F', 'J', 'K', 'L', s.ap.layout === 'us' || s.ap.layout === 'usint' ? ';' : 'Ç'];
    return {
      ...this.valsAp(),
      campo: this.campo,
      focar: this.focar,
      titulo: TEXTOS[n][0],
      msg: s.ruim
        ? n === 1
          ? 'Essa não tem relevo. Continue sentindo com a ponta dos dedos.'
          : 'Quase. Olhe qual dedo está colorido e tente de novo.'
        : TEXTOS[n][1],
      msgC: s.ruim ? 'mal-t treme' + (s.tr % 2) : '',
      entraC: 'troca' + (n % 2),
      postura: n === 0,
      relevo: n === 1,
      comTeclado: n > 1 && n < 5,
      final: fim,
      teclaF: tecl('KeyF'),
      teclaJ: tecl('KeyJ'),
      alvo,
      so: n === 3 ? 'fj ' : n === 4 ? 'asdfghjklç' : 'asdfjklç',
      passoN: fim ? 'Pronto' : n + 1 + ' de 5',
      passoTxt: fim ? 'Primeiros passos concluídos' : 'Passo ' + (n + 1) + ' de 5',
      pctW: Math.round((fim ? 1 : (n + (T ? s.i / T.length : 0)) / 5) * 100) + '%',
      base: BASE.map((t, i) => ({ t, d: i * 60 + 'ms', c: 'tecla pula ' + ['f5', 'f4', 'f3', 'f2e', 'f2d', 'f3', 'f4', 'f5'][i] })),
      tecla: e => {
        if (['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(e.key) || e.repeat) return;
        if (e.code) {
          e.preventDefault();
          this.bate(e.code, '');
        }
      },
      escreve: e => {
        const c = e.target.value.slice(-1).toLowerCase();
        e.target.value = '';
        if (c) this.bate('', c);
      },
      festa: fim,
      temBarra: n === 0 || feito || fim,
      semBarra: !(n === 0 || feito || fim),
      segue: !fim,
      retC: 'retorno' + (feito || fim ? ' certo' : ''),
      retT: fim
        ? 'Você está pronto para começar'
        : n === 0
          ? 'Tudo certo por aí?'
          : ['', 'Achou!', 'Cada dedo no seu lugar', 'Isso mesmo', 'Muito bem'][n],
      retS: fim
        ? 'A sessão 1 treina só o F e o J.'
        : n === 0
          ? 'Ajuste a cadeira antes de seguir.'
          : [
              '',
              'É assim que você acha a base sem olhar.',
              'Essas oito teclas são a fileira central.',
              'O espaço separa as palavras.',
              'Sair e voltar é o segredo de digitar sem olhar.'
            ][n],
      primeira: () => {
        if (infantilPadrao(s.ap)) preparaInfantil(1);
        else sessao.setItem('digitaqui-sessao', JSON.stringify({ modo: 'basico', n: 1 }));
      },
      continuar: () => this.vai(n + 1),
      refazer: () => this.vai(0)
    };
  }
}
