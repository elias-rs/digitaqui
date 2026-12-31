import { cria, grupo, limita, suave, mistura, r1, sorte } from '../nucleo/desenho.js';
import { Bicho } from '../nucleo/elenco.js';
import { COISAS } from '../dados/coisas.js';
import { Jogo } from '../nucleo/jogo.js';
import { toca } from '../nucleo/som.js';

// Uma caixa por vez na esteira: a figura mostra o que é, e falta uma letra na etiqueta.
const Y = 560;
export default class JogoOficina extends Jogo {
  constructor(p) {
    super(p);
    this.iniciaJogo(p);
    this.total = Math.round(9 + this.N.forca * 6);
  }
  cor() {
    return 'lilas';
  }
  monta(S) {
    const id = this.id;
    cria(S, 'defs').innerHTML =
      `<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DCE4FB"/><stop offset="1" stop-color="#F5F1FF"/></linearGradient>`;
    let h = `<rect width="1280" height="760" fill="url(#${id}p)"/>`;
    // Parede: canos, janelas redondas, engrenagens e mostradores
    h +=
      '<g fill="none" stroke="#B9C6EE" stroke-width="26" stroke-linejoin="round"><path d="M-20 130 H220 Q250 130 250 160 V300 Q250 330 280 330 H430"/><path d="M1300 96 H1090 Q1060 96 1060 126 V250"/></g><g fill="#A3B3E3"><rect x="206" y="196" width="88" height="22" rx="8"/><rect x="1018" y="170" width="84" height="22" rx="8"/></g>';
    [
      [660, 190],
      [880, 190]
    ].forEach(
      ([x, y]) =>
        (h += `<circle cx="${x}" cy="${y}" r="72" fill="#fff"/><circle cx="${x}" cy="${y}" r="58" fill="#BFE4F6"/><path d="M${x - 58} ${y + 18} q30 -26 58 -6 t58 -6 a58 58 0 0 1 -116 12Z" fill="#A9DBA8"/><path d="M${x} ${y - 58} v116 M${x - 58} ${y} h116" stroke="#fff" stroke-width="7"/>`)
    );
    h += '<path d="M0 690 H1280 V760 H0Z" fill="#CFC6EA"/><path d="M0 690 H1280" stroke="#B7ABDC" stroke-width="6"/>';
    grupo(S, h);
    const dente = (r, c, n = 10) =>
      Array.from(
        { length: n },
        (_, i) =>
          `<rect x="${-r * 0.16}" y="${-r * 1.22}" width="${r * 0.32}" height="${r * 0.4}" rx="4" fill="${c}" transform="rotate(${(360 / n) * i})"/>`
      ).join('') + `<circle r="${r}" fill="${c}"/><circle r="${r * 0.42}" fill="#EFEAFF"/>`;
    this.eng = [
      [98, 270, 62, '#F9B7C8', 1],
      [196, 392, 40, '#FFD78F', -1.55],
      [1176, 330, 70, '#A5D2FA', 0.9],
      [1078, 420, 44, '#B7E4C5', -1.43]
    ].map(([x, y, r, c, v]) => ({ x, y, v, g: grupo(S, dente(r, c)) }));
    // Esteira
    grupo(S, `<path d="M-20 ${Y} H1300 V${Y + 54} H-20Z" fill="#6B7398"/><path d="M-20 ${Y} H1300 V${Y + 14} H-20Z" fill="#8C95BC"/>`);
    this.riscos = cria(S, 'path', {
      stroke: '#565E82',
      'stroke-width': 5,
      d: Array.from({ length: 27 }, (_, i) => `M${i * 52 - 60} ${Y + 14} l-14 40`).join('')
    });
    this.rodas = Array.from({ length: 9 }, (_, i) => ({
      x: 60 + i * 146,
      g: grupo(
        S,
        '<circle r="21" fill="#565E82"/><circle r="8" fill="#B9C2E2"/><path d="M0 -17 V17 M-17 0 H17" stroke="#7D86AC" stroke-width="4"/>'
      )
    }));
    // Saída: a caixa pronta entra no caminhão da Lelê
    grupo(
      S,
      `<g><rect x="1150" y="${Y - 176}" width="170" height="190" rx="16" fill="#F58FA9"/><path d="M1150 ${Y - 40} H1320" stroke="#fff" stroke-width="8"/><rect x="1166" y="${Y - 160}" width="120" height="146" rx="10" fill="#5A3A5C"/></g>`
    );
    this.lele = new Bicho(cria(S, 'g'), 'lele', { esc: 0.92 });
    this.lele.x = 1238;
    this.lele.y = Y - 176;
    this.caixasG = cria(S, 'g');
    this.bip = new Bicho(cria(S, 'g'), 'bip', { esc: 1.65 });
    this.bip.x = 128;
    this.bip.y = 730;
    // Braço do carimbo
    this.braco = grupo(
      S,
      '<path d="M0 -420 V-70" stroke="#A3B3E3" stroke-width="22"/><path d="M-40 -84 H40 V-58 H-40Z" fill="#8FB4E8"/><rect x="-28" y="-62" width="56" height="44" rx="10" fill="#5F86C2"/>'
    );
    this.ar = cria(S, 'g');
    this.zera();
  }
  zera() {
    this.caixasG.innerHTML = '';
    this.feitas = 0;
    this.cx = null;
    this.car = 0;
    this.esp = 0.2;
    this.anda = 0;
  }
  nova() {
    const N = this.N,
      f = N.forca,
      sabe = c => N.letras.includes(c),
      nomes = Object.keys(COISAS).filter(k => k.length <= 5 + f * 6 && !(this.vistas || []).includes(k) && [...k].filter(sabe).length > 0),
      w = sorte(nomes.length ? nomes : Object.keys(COISAS).filter(k => [...k].some(sabe))),
      q = Math.min(f < 0.45 ? 1 : f < 0.8 ? 2 : 3, Math.max(1, Math.floor(w.length / 2))),
      pos = [...w].map((c, i) => i).filter(i => sabe(w[i]));
    this.vistas = (this.vistas || []).concat(w).slice(-16);
    // Letras que faltam: sorteadas entre as que a criança já aprendeu, na ordem em que se lê
    const falta = [];
    while (falta.length < q && pos.length) falta.push(pos.splice(Math.floor(Math.random() * pos.length), 1)[0]);
    falta.sort((a, b) => a - b);
    const larg = Math.max(176, w.length * 27 + 44),
      g = cria(this.caixasG, 'g'),
      i = grupo(
        g,
        `<rect x="${-larg / 2}" y="-196" width="${larg}" height="196" rx="16" fill="#E9C08C"/><path d="M${-larg / 2} -152 H${larg / 2}" stroke="#D3A66E" stroke-width="6"/><rect x="-22" y="-196" width="44" height="44" fill="#F6DDB6"/><rect x="-56" y="-146" width="112" height="88" rx="12" fill="#fff"/><g transform="translate(0 -102)">${COISAS[w]}</g><rect x="${-larg / 2 + 10}" y="-50" width="${larg - 20}" height="40" rx="9" fill="#fff"/>`
      ),
      letras = [...w].map((c, k) => {
        const x = (k - (w.length - 1) / 2) * 27,
          f2 = falta.includes(k);
        return {
          c,
          x,
          falta: f2,
          fundo: f2
            ? cria(i, 'rect', {
                x: x - 13,
                y: -47,
                width: 26,
                height: 34,
                rx: 7,
                fill: '#EDE7FB',
                stroke: '#8A5ED6',
                'stroke-width': 3,
                'stroke-dasharray': '5 5'
              })
            : null,
          t: cria(i, 'text', { x, y: -19, 'text-anchor': 'middle', class: 'palavra-j', style: 'font-size:31px' }, f2 ? '' : c)
        };
      });
    this.cx = { g, w, letras, falta, i: 0, x: -150, larg, erros: 0, pronta: false };
    this.vira();
  }
  vira() {
    const c = this.cx;
    c.letras.forEach((l, k) => l.fundo && l.fundo.setAttribute('fill', k === c.falta[c.i] ? '#FFE79A' : '#EDE7FB'));
  }
  letra(ch) {
    const c = this.cx;
    if (!c || c.pronta || c.x < 60 || ch === ' ') return;
    const l = c.letras[c.falta[c.i]];
    if (ch !== l.c) {
      c.erros++;
      this.bip.sente('susto', 0.7);
      // Depois de um erro, o teclado mostra a letra
      this.setState({ prox: l.c });
      if (this.fere(Math.round(7 + this.N.forca * 5)) <= 0) this.encerra('A esteira parou', true);
      return;
    }
    l.t.textContent = ch;
    l.t.setAttribute('class', 'palavra-j');
    l.t.style.fill = '#2BA06A';
    l.fundo.setAttribute('stroke-dasharray', '0');
    l.fundo.setAttribute('stroke', '#2BA06A');
    l.fundo.setAttribute('fill', '#E3F8EC');
    this.car = 0.34;
    this.alvoB = c.x + l.x;
    this.acerta();
    toca('ploc', { tom: 3 });
    this.setState({ prox: '' });
    c.i++;
    if (c.i < c.falta.length) return this.vira();
    c.pronta = true;
    this.feitas++;
    this.bip.sente('feliz', 1);
    toca('sequencia', { daqui: 0.12 });
    this.estrelinhas(this.ar, c.x, Y - 120, 10, ['#FFD45E', '#F9A8C2', '#A5D2FA']);
    if (this.feitas % 4 === 0 && this.vida < 100) {
      this.cura(25);
      this.fala('Bateria nova: mais vida!');
    } else if (this.feitas % 3 === 0) this.fala(sorte(['Bip bip! Certinho!', 'Etiqueta pronta!', 'Pode embarcar!']));
    this.setState({ prog: this.feitas / this.total });
  }
  quadro(dt) {
    const T = this.T,
      F = this.state.fase,
      lv = this.leve,
      c = this.cx,
      f = this.N.forca;
    let v = 0;
    if (c) {
      // Entra depressa, atravessa a sala no ritmo do nível e, pronta, sai correndo
      v = c.x < 340 ? 460 : c.pronta ? 640 : F === 'jogo' ? (30 + f * 46) * (c.falta.length > 1 ? 0.8 : 1) : 0;
      if (F === 'inicio' && c.x > 540) v = 0;
      c.x += v * dt;
      c.g.setAttribute('transform', `translate(${r1(c.x)} ${r1(Y + (lv ? 0 : Math.abs(Math.sin(T * 14)) * -Math.min(3, v / 160)))})`);
      if (!c.pronta && c.x > 1120 && F === 'jogo') {
        this.fala('Era “' + c.w + '”');
        this.bip.sente('triste', 1);
        c.pronta = true;
        c.perdeu = true;
        c.letras.forEach(l => (l.t.textContent = l.c));
        if (this.fere(12) <= 0) this.encerra('A esteira parou', true);
      }
      if (c.x > 1240) {
        c.g.remove();
        this.cx = null;
        this.esp = 0.25;
        this.setState({ prox: '' });
        if (!c.perdeu) this.lele.sente('feliz', 1);
        if (this.feitas >= this.total && F === 'jogo') this.encerra('Todas as caixas embarcaram!');
      }
    } else if (F !== 'fim') {
      this.esp -= dt;
      if (this.esp < 0) this.nova();
    }
    this.anda += v * dt;
    this.riscos.setAttribute('transform', `translate(${r1(this.anda % 52)} 0)`);
    this.rodas.forEach(o => o.g.setAttribute('transform', `translate(${o.x} ${Y + 76}) rotate(${r1(this.anda * 2.4)})`));
    this.eng.forEach(e =>
      e.g.setAttribute('transform', `translate(${e.x} ${e.y}) rotate(${r1((lv ? 0 : T * 14 + this.anda * 0.4) * e.v)})`)
    );
    this.car = Math.max(0, this.car - dt);
    const k = this.car ? Math.sin((1 - this.car / 0.34) * Math.PI) : 0;
    this.bx = mistura(
      this.bx ?? 640,
      this.car ? this.alvoB : c && c.x > 60 ? limita(c.x, 200, 1100) : 640,
      1 - Math.exp(-(this.car ? 40 : 5) * dt)
    );
    this.braco.setAttribute('transform', `translate(${r1(this.bx)} ${r1(300 + suave(k) * 236)})`);
    if (F === 'fim' && !this.state.perdeu) this.bip.humor = 'feliz';
    this.bip.olha = c ? limita((c.x - 128) / 700, -1, 1) : 0;
    this.bip.gesto = c && !c.pronta && this.bip.humor === 'sorri' ? 'aponta' : '';
    this.bip.desenha(dt, lv);
    this.lele.desenha(dt, lv);
  }
  renderVals() {
    return this.valsJogo({
      heroi: false,
      nome: 'Oficina do Bip',
      regra: 'Olhe a figura e digite a letra que falta na etiqueta, antes que a caixa chegue ao caminhão.',
      regra2: 'Se errar, o Bip mostra qual é a letra. Nos níveis altos, falta mais de uma.'
    });
  }
}
