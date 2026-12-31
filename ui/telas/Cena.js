import { AV } from '../dados/aventuras.js';
import { Peca } from '../nucleo/motor.js';

const CFG = {
  tatu: [0, 1040, 182],
  rio: [0, 890, 196],
  jardim: [10, 1010, 128],
  mar: [10, 940, 190],
  espaco: [20, 950, 170],
  trem: [-20, 760, 334],
  gelo: [0, 900, 176],
  telhado: [0, 960, 168],
  dino: [0, 860, 176],
  circo: [0, 920, 92]
};
const CORES = ['#F58FA9', '#F2B84B', '#9A80EA', '#F2A07C', '#5FB7F0', '#E77FC0', '#7CCB9F', '#F6C757'];
export default class Cena extends Peca {
  renderVals() {
    const P = this.props,
      d = AV.find(a => a.id === P.a) || AV[0],
      id = d.id,
      [x0, x1, nariz] = CFG[id];
    const alvo = P.alvo || d.frases[0],
      v = P.v ?? alvo.slice(0, Math.round(alvo.length * 0.42)),
      mini = P.mini === true,
      n = v.length;
    let bom = 0;
    while (bom < n && v[bom] === alvo[bom]) bom++;
    const ruim = bom < n,
      p = bom / alvo.length,
      X = q => x0 + q * (x1 - x0),
      x = Math.round(X(p)),
      fim = bom === alvo.length;
    const pal = [];
    let c = 0;
    alvo.split(' ').forEach((w, i, T) => {
      const ini = c,
        f = c + w.length;
      c = f + 1;
      pal.push({ f, q: (i === T.length - 1 ? (ini + f) / 2 : f) / alvo.length });
    });
    const alt = i => (id === 'espaco' ? 60 + ((i * 47) % 90) : id === 'jardim' ? 108 + ((i * 41) % 62) : 0),
      altura = id === 'espaco' ? 62 : 46;
    let y = 0;
    if (id === 'espaco' || id === 'jardim') {
      const pts = [{ q: 0, y: 110 }].concat(
        pal.map((w, i) => ({ q: w.q, y: alt(i) })),
        [{ q: 1.001, y: id === 'jardim' ? 96 : 108 }]
      );
      let k = 0;
      while (k < pts.length - 2 && p > pts[k + 1].q) k++;
      const a = pts[k],
        b = pts[k + 1],
        t = Math.min(1, Math.max(0, (p - a.q) / (b.q - a.q))),
        s = t * t * (3 - 2 * t);
      y = Math.round(a.y + (b.y - a.y) * s - altura);
    }
    let feitas = 0;
    const itens = pal.map((w, i) => {
      const ok = bom >= w.f;
      if (ok) feitas++;
      let ix = Math.round(X(w.q) + nariz),
        iy = 178,
        haste = '',
        folha = '';
      if (id === 'espaco' || id === 'jardim') iy = alt(i);
      if (id === 'jardim') {
        haste = 'M' + ix + ' 240 Q' + (ix - 10) + ' ' + (iy + 60) + ' ' + ix + ' ' + iy;
        const m = (iy + 240) / 2 + 12;
        folha = 'M' + (ix - 4) + ' ' + m + ' q24 -26 36 -8 q-14 18 -36 8Z';
      }
      if (id === 'mar') {
        if (ok) {
          ix = x - 22 - (feitas - 1) * 40;
          iy = 104 + ((feitas * 31) % 46);
        } else {
          iy = 196 - (i % 3) * 22;
        }
      }
      if (id === 'trem') {
        if (ok) {
          const f = feitas - 1;
          ix = x + (f % 2) * 96 + 22 + Math.floor(f / 2) * 17;
          iy = 146 - (Math.floor(f / 2) % 2) * 7;
        } else iy = 200;
      }
      if (id === 'tatu') iy = 182;
      if (id === 'gelo') iy = 184;
      if (id === 'telhado') iy = 216;
      if (id === 'dino') iy = 190;
      if (id === 'circo') {
        // As bolas recolhidas giram no ar, uma volta a cada poucas letras
        if (ok) {
          const g = (feitas * 1.05 + n * 0.55) % 6.283;
          ix = x + 92 + Math.round(Math.cos(g) * 58);
          iy = 40 + Math.round(Math.sin(g) * 25);
        } else iy = 192;
      }
      return { x: ix, y: iy, haste, folha, d: -i * 370 + 'ms', cor: CORES[i % 8], k: 'item' + (ok ? ' feito' : '') };
    });
    const par = n % 2,
      acabouPal = !ruim && !fim && feitas > 0 && pal[feitas - 1].f >= bom - 1,
      seg = P.seg || 0;
    const onda = (yy, fecha) => {
      let s = 'M-280 ' + yy;
      for (let i = 0; i < 24; i++) s += ' q20 -9 40 0 t40 0';
      return s + (fecha ? ' V260 H-280Z' : '');
    };
    const fala = mini ? '' : ruim ? d.opa : fim ? 'Chegamos!' : !n ? 'Vamos?' : acabouPal && feitas % 2 ? d.viva : '';
    const w = fala.length * 9.2 + 30,
      topo = { tatu: 82, rio: 6, jardim: y - 40, mar: 26, espaco: y - 34, trem: 54, gelo: 70, telhado: 28, dino: 26, circo: 60 }[id],
      lado = { tatu: 150, rio: 176, jardim: 96, mar: 176, espaco: 140, trem: 250, gelo: 176, telhado: 186, dino: 210, circo: 170 }[id];
    return Object.assign(
      {
        tatu: false,
        rio: false,
        jardim: false,
        mar: false,
        espaco: false,
        trem: false,
        gelo: false,
        telhado: false,
        dino: false,
        circo: false
      },
      { [id]: true },
      {
        c: 'cena' + (mini ? ' mini' : ''),
        sc: fim ? 'chegou' : '',
        vb: mini ? Math.max(0, x - 110 + (id === 'trem' ? 60 : 0)) + ' 0 470 250' : '0 0 1280 250',
        alt:
          d.quem + ', ' + (ruim ? 'assustou-se com uma letra trocada' : fim ? 'chegou ao fim do caminho' : 'avança conforme você digita'),
        x,
        y,
        itens,
        ruim,
        bem: !ruim,
        letra: ruim ? 'susto' : fim ? 'pulinho' : n ? 'passo' + par : '',
        boia: 'boia',
        p1: par ? 'M54 172 L46 182' : 'M54 172 L60 182',
        p2: par ? 'M104 172 L112 182' : 'M104 172 L98 182',
        onda1: onda(196),
        onda2: onda(222, true),
        boca: ruim ? 'M150 108 q5 -7 10 0' : 'M146 104 Q154 111 164 105',
        passaro: ruim ? 'foge' : '',
        remo: ruim ? '' : n ? 'rema' + par : '',
        pulo: feitas > 0 && !fim,
        peixeX: Math.min(1090, x + 300),
        peixeC: 'salta' + (feitas % 2),
        ninho: fim ? 'pia' : 'dorme',
        brilho: fim ? 'brilhando' : 'some0',
        tampa: fim ? 'aberta' : 'fechada',
        alien: fim ? 'pulinho' : 'folego',
        sino: fim ? 'toca' : '',
        poeira: Array.from({ length: 28 }, (_, i) => ({
          x: (i * 197) % 1270,
          y: (i * 83) % 230,
          r: 1.2 + (i % 3) * 0.7,
          d: (-(i * 310) % 3000) + 'ms'
        })),
        linha:
          'M' +
          (itens
            .filter(i => i.k.includes('feito'))
            .map(i => i.x + ' ' + i.y)
            .join('L') || '0 0'),
        fogo: fim ? 0.5 : Math.min(1.7, 1 + seg / 40),
        neve: Array.from({ length: 22 }, (_, i) => ({ x: (i * 211) % 1290, r: 2.4 + (i % 3) * 1.1, d: (-(i * 530) % 6000) + 'ms' })),
        casas: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({
          x: i * 172 - 60,
          c: [
            'light-dark(#6E6AA8, #45417A)',
            'light-dark(#8A7BC0, #554A8C)',
            'light-dark(#5F7FB4, #3B5583)',
            'light-dark(#A077AE, #6B4B7C)'
          ][i % 4],
          t: ['#4B4680', '#5F4F94', '#3F5A8C', '#79528A'][i % 4]
        })),
        plateia: Array.from({ length: 26 }, (_, i) => ({
          x: i * 52 - 10,
          y: 238 + (i % 2) * 7,
          c: ['#7A3B5E', '#8C4569', '#6B3453'][i % 3],
          d: (-(i * 190) % 900) + 'ms'
        })),
        aplauso: fim ? 'pulinho' : '',
        pedal: Math.round(p * 4200),
        gira2: ruim ? 'balanca-c' : '',
        fuma1: 'fumaca' + (ruim ? '' : ' s' + par),
        fuma2: 'fumaca atraso' + (ruim ? '' : ' s' + par),
        giro: Math.round(p * 1800),
        rodas: [
          [26, 13],
          [68, 13],
          [122, 13],
          [164, 13],
          [216, 16],
          [262, 16],
          [302, 13]
        ].map(r => ({ x: r[0], r: r[1], m: r[1] - 5, d: 'M-' + (r[1] - 5) + ' 0H' + (r[1] - 5) + 'M0 -' + (r[1] - 5) + 'V' + (r[1] - 5) })),
        fala,
        temFala: !!fala,
        falaW: w,
        falaM: w / 2,
        falaX: Math.min(x + lado, 1265 - w),
        falaY: Math.max(14, topo),
        falaC: 'balao' + (ruim ? 1 : feitas % 2)
      }
    );
  }
}
