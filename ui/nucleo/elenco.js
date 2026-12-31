// Elenco de bichos dos minigames. Todos usam o mesmo corpo com molas: respiram, piscam, acenam, pulam e se assustam.
// Medidas: pés em (0, 0), cabeça por volta de y = -118. Quem olha para o lado usa `vira`.
import { cria, grupo, r1, limita } from './desenho.js';

const E = (cx, cy, rx, ry, cor, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${cor}" ${extra}/>`;
const P = (d, cor, extra = '') => `<path d="${d}" fill="${cor}" ${extra}/>`;
const T = (d, cor, w, extra = '') =>
  `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const par = f => f(-1) + f(1);

// Orelhas
const redondas = (c, d, x = 33, y = -152, r = 15) => par(l => E(l * x, y, r, r, c) + E(l * x, y + 1, r * 0.55, r * 0.55, d));
const pontudas = (c, d, h = 34) =>
  par(
    l =>
      P(`M${l * 40} -128 Q${l * 46} ${-140 - h} ${l * 36} ${-150 - h} Q${l * 14} ${-150 - h * 0.4} ${l * 8} -152Z`, c) +
      P(`M${l * 34} -138 Q${l * 38} ${-142 - h * 0.7} ${l * 34} ${-146 - h * 0.65} Q${l * 21} ${-150 - h * 0.2} ${l * 17} -148Z`, d)
  );
const cabecaR = (c, rx = 44, ry = 39, y = -118) => E(0, y, rx, ry, c);
const focinhoR = (c, nariz = '#4A3226', y = -106, rx = 21, ry = 15) =>
  E(0, y, rx, ry, c) + P(`M-7 ${y - 10} Q0 ${y - 14} 7 ${y - 10} Q5 ${y - 2} 0 ${y - 1} Q-5 ${y - 2} -7 ${y - 10}Z`, nariz);
const manchas = (L, c) => L.map(([x, y, r]) => E(x, y, r, r * 0.8, c)).join('');

// corpo: cor do corpo, da barriga e dos pés; braco: cor do braço (ou asa); atras e cabeca: desenhos próprios
export const ELENCO = {
  nico: {
    nome: 'Nico',
    oq: 'mico-leão',
    c: ['#F0913A', '#F9BC77', '#D9742A'],
    atras: T('M24 -14 C74 -6 76 -66 52 -72 C36 -74 38 -54 50 -56', '#E07F2C', 12, 'class="rabo-b"'),
    cabeca:
      P(
        'M0 -172 C16 -172 22 -166 32 -162 C48 -156 56 -138 54 -120 C56 -104 48 -86 34 -80 C22 -72 -22 -72 -34 -80 C-48 -86 -56 -104 -54 -120 C-56 -138 -48 -156 -32 -162 C-22 -166 -16 -172 0 -172Z',
        '#F0913A'
      ) +
      T('M-42 -138 Q-46 -120 -42 -100 M42 -138 Q46 -120 42 -100 M-20 -160 Q0 -166 20 -160', '#F9BC77', 5) +
      P('M0 -142 C24 -152 36 -132 32 -114 C30 -94 14 -86 0 -86 C-14 -86 -30 -94 -32 -114 C-36 -132 -24 -152 0 -142Z', '#F7D9B8') +
      E(-4, -104, 2, 2.6, '#7A4A2A') +
      E(4, -104, 2, 2.6, '#7A4A2A')
  },
  pitanga: {
    nome: 'Pitanga',
    oq: 'oncinha',
    c: ['#F6B94F', '#FFF1D2', '#DE9A30'],
    atras: T('M22 -16 C64 -10 74 -44 62 -74', '#F6B94F', 13, 'class="rabo-b"') + T('M66 -58 L60 -76', '#6B4320', 13, 'class="rabo-b"'),
    corpo: manchas(
      [
        [-26, -62, 5],
        [27, -58, 5],
        [-30, -40, 5],
        [31, -36, 5],
        [-22, -24, 4],
        [24, -20, 4]
      ],
      '#8A5522'
    ),
    cabeca:
      redondas('#F6B94F', '#6B4320') +
      cabecaR('#F6B94F') +
      manchas(
        [
          [-12, -148, 4],
          [2, -152, 4],
          [14, -147, 4],
          [-34, -124, 4.5],
          [35, -122, 4.5],
          [-32, -108, 4],
          [33, -106, 4]
        ],
        '#8A5522'
      ) +
      focinhoR('#FFF1D2')
  },
  tuca: {
    nome: 'Tuca',
    oq: 'tucano',
    ave: true,
    c: ['#2F3550', '#FFFDF6', '#4C9BD6'],
    atras: P('M-16 -20 L-34 12 L-8 4Z M16 -20 L34 12 L8 4Z', '#2F3550'),
    cabeca:
      cabecaR('#2F3550', 40, 38) +
      P('M-30 -126 C-26 -92 26 -92 30 -126 C24 -78 -24 -78 -30 -126Z', '#FFFDF6') +
      E(-17, -124, 14, 14, '#7CC3EE') +
      E(17, -124, 14, 14, '#7CC3EE') +
      P('M-15 -116 C-12 -130 34 -132 58 -112 C68 -102 66 -86 58 -82 C44 -100 12 -92 -12 -100Z', '#F7A63C') +
      P('M58 -112 C68 -102 66 -86 58 -82 C54 -90 50 -92 46 -94 C52 -100 56 -106 58 -112Z', '#2F3550') +
      T('M-11 -107 Q20 -110 52 -100', '#D9792A', 3.5),
    semBoca: true
  },
  bento: {
    nome: 'Bento',
    oq: 'sapo',
    c: ['#6CC06A', '#E3F3C4', '#4FA254'],
    baixo: true,
    cabeca:
      par(l => E(l * 27, -146, 19, 19, '#6CC06A')) +
      E(0, -116, 54, 34, '#6CC06A') +
      E(0, -102, 42, 18, '#8AD182') +
      E(-4, -120, 1.8, 2.4, '#3F8445') +
      E(4, -120, 1.8, 2.4, '#3F8445') +
      E(-38, -108, 7, 5, '#F7A99A') +
      E(38, -108, 7, 5, '#F7A99A'),
    olhos: [27, -148, 12],
    boca: -104,
    largo: 1.9
  },
  olivia: {
    nome: 'Olívia',
    oq: 'coruja',
    ave: true,
    c: ['#A9805E', '#F3E0C4', '#E39A3B'],
    corpo: T(
      'M-14 -56 q5 6 10 0 M4 -56 q5 6 10 0 M-18 -44 q5 6 10 0 M-4 -44 q5 6 10 0 M10 -44 q5 6 10 0 M-12 -32 q5 6 10 0 M4 -32 q5 6 10 0',
      '#C9A27C',
      3.4
    ),
    cabeca:
      P(
        'M-42 -120 C-44 -146 -46 -160 -40 -168 C-28 -160 -14 -156 0 -156 C14 -156 28 -160 40 -168 C46 -160 44 -146 42 -120 C42 -92 22 -80 0 -80 C-22 -80 -42 -92 -42 -120Z',
        '#A9805E'
      ) +
      par(l => E(l * 19, -120, 22, 23, '#F3E0C4')) +
      P('M-7 -112 L0 -96 L7 -112 Q0 -118 -7 -112Z', '#E39A3B'),
    olhos: [18, -121, 13],
    semBoca: true
  },
  jaca: {
    nome: 'Jaca',
    oq: 'jacaré',
    c: ['#5FAE7B', '#E9EFB4', '#43895E'],
    atras:
      P('M18 -30 C60 -30 84 -4 96 2 C70 12 30 6 12 -4Z', '#5FAE7B', 'class="rabo-b"') +
      P('M40 -26 l8 -12 7 14 M58 -16 l9 -10 5 13', '#43895E'),
    cabeca:
      par(l => E(l * 21, -146, 14, 14, '#5FAE7B')) +
      E(0, -122, 42, 30, '#5FAE7B') +
      P('M-34 -118 C-40 -90 -26 -78 0 -78 C26 -78 40 -90 34 -118Z', '#73BF8C') +
      P('M-26 -92 l5 9 5 -9Z M-12 -89 l5 9 5 -9Z M3 -89 l5 9 5 -9Z M16 -92 l5 9 5 -9Z', '#fff') +
      T('M-30 -95 Q0 -86 30 -95', '#2F6B49', 4) +
      E(-10, -112, 3, 3.6, '#2F6B49') +
      E(10, -112, 3, 3.6, '#2F6B49'),
    olhos: [21, -148, 9],
    semBoca: true
  },
  teo: {
    nome: 'Téo',
    oq: 'tamanduá',
    c: ['#8C93A8', '#EDEFF4', '#4A4F63'],
    atras:
      P('M20 -30 C58 -76 108 -56 104 -14 C92 4 50 4 18 -8Z', '#6F768C', 'class="rabo-b"') +
      T('M54 -44 Q84 -40 94 -12 M44 -30 Q70 -24 80 -6', '#8C93A8', 5, 'class="rabo-b"'),
    corpo: P('M-34 -64 L-8 -26 L4 -30 L-22 -76Z', '#2F3344') + T('M-36 -58 L-10 -20', '#fff', 4),
    cabeca:
      redondas('#8C93A8', '#EBC3C6', 28, -148, 11) +
      cabecaR('#8C93A8', 36, 32, -122) +
      P('M-16 -124 C-18 -96 -10 -70 -6 -62 Q0 -56 6 -62 C10 -70 18 -96 16 -124Z', '#B3B9C9') +
      E(0, -63, 7, 5, '#33374A'),
    olhos: [21, -126, 6.4],
    semBoca: true
  },
  lele: {
    nome: 'Lelê',
    oq: 'preguiça',
    c: ['#B59A7C', '#E7D8C0', '#8F765B'],
    corpo: T('M-24 -66 q-4 10 0 18 M24 -66 q4 10 0 18 M-28 -40 q-4 10 0 16 M28 -40 q4 10 0 16', '#9A8064', 4),
    cabeca:
      cabecaR('#B59A7C', 46, 40) +
      P('M0 -146 C28 -150 38 -130 34 -114 C30 -94 14 -88 0 -88 C-14 -88 -30 -94 -34 -114 C-38 -130 -28 -150 0 -146Z', '#F1E5CF') +
      P(
        'M-10 -122 C-22 -130 -38 -118 -40 -104 C-28 -106 -14 -108 -10 -116Z M10 -122 C22 -130 38 -118 40 -104 C28 -106 14 -108 10 -116Z',
        '#8F765B'
      ) +
      E(0, -108, 7, 5, '#4A3A2C'),
    olhos: [18, -118, 5.6]
  },
  guara: {
    nome: 'Guará',
    oq: 'lobo-guará',
    c: ['#E07C45', '#FCE9D6', '#3A2C2C'],
    atras:
      P('M20 -22 C60 -34 72 -72 58 -92 C80 -70 74 -14 24 -6Z', '#E07C45', 'class="rabo-b"') +
      P('M58 -92 C72 -80 74 -66 70 -56 C62 -64 60 -80 58 -92Z', '#FCE9D6', 'class="rabo-b"'),
    cabeca:
      pontudas('#E07C45', '#FCE9D6', 40) +
      cabecaR('#E07C45', 41, 36) +
      P('M-39 -112 C-30 -84 -14 -78 0 -78 C14 -78 30 -84 39 -112 C24 -116 14 -108 0 -118 C-14 -108 -24 -116 -39 -112Z', '#FCE9D6') +
      E(0, -101, 7, 5.5, '#33262A')
  },
  nina: {
    nome: 'Nina',
    oq: 'lontra',
    c: ['#9A6B4B', '#EBCFAE', '#7D5338'],
    atras: P('M14 -14 C40 -20 62 6 84 2 C62 20 26 14 8 2Z', '#8A5E40', 'class="rabo-b"'),
    cabeca:
      redondas('#9A6B4B', '#EBCFAE', 37, -140, 9) +
      cabecaR('#9A6B4B', 43, 37) +
      E(0, -103, 27, 18, '#EBCFAE') +
      P('M-9 -114 Q0 -120 9 -114 Q6 -105 0 -104 Q-6 -105 -9 -114Z', '#3E2A20') +
      T('M-24 -104 L-46 -108 M-24 -99 L-45 -97 M24 -104 L46 -108 M24 -99 L45 -97', '#7D5338', 2.4)
  },
  nino: {
    nome: 'Nino',
    oq: 'pinguim',
    ave: true,
    c: ['#3E4A72', '#FFFFFF', '#F6A33C'],
    cabeca:
      cabecaR('#3E4A72', 43, 40) +
      P('M0 -140 C12 -154 38 -146 34 -116 C32 -94 14 -86 0 -86 C-14 -86 -32 -94 -34 -116 C-38 -146 -12 -154 0 -140Z', '#fff') +
      P('M-10 -110 Q0 -118 10 -110 Q4 -100 0 -99 Q-4 -100 -10 -110Z', '#F6A33C') +
      E(-24, -104, 6, 4, '#FBC4D2') +
      E(24, -104, 6, 4, '#FBC4D2'),
    semBoca: true
  },
  mimi: {
    nome: 'Mimi',
    oq: 'gata',
    c: ['#8E86C2', '#F3EEFF', '#7068A8'],
    atras: T('M22 -14 C62 -14 70 -50 50 -78 C44 -88 54 -96 62 -90', '#8E86C2', 12, 'class="rabo-b"'),
    cabeca:
      pontudas('#8E86C2', '#F9B9CE', 20) +
      cabecaR('#8E86C2') +
      T('M-10 -152 L-8 -140 M0 -155 V-142 M10 -152 L8 -140', '#7068A8', 5) +
      E(0, -104, 18, 12, '#F3EEFF') +
      P('M-5 -112 H5 L0 -106Z', '#F07A97') +
      T('M-24 -106 L-46 -110 M-24 -101 L-46 -99 M24 -106 L46 -110 M24 -101 L46 -99', '#F3EEFF', 2.4)
  },
  bia: {
    nome: 'Bia',
    oq: 'ursinha',
    c: ['#B87B53', '#F0D2AE', '#96603C'],
    cabeca: redondas('#B87B53', '#F0D2AE', 34, -150, 16) + cabecaR('#B87B53', 45, 40) + focinhoR('#F0D2AE')
  },
  duda: {
    nome: 'Duda',
    oq: 'dinossaura',
    c: ['#5CBFA5', '#FFF0C9', '#3F9C85'],
    atras:
      P('M16 -30 C52 -28 74 -10 98 -20 C84 8 36 12 8 0Z', '#5CBFA5', 'class="rabo-b"') +
      P('M44 -26 l5 -13 9 11Z M62 -17 l7 -12 7 11Z', '#F6A85C', 'class="rabo-b"'),
    cabeca:
      P('M-10 -156 L-2 -174 L8 -157Z M10 -153 L22 -168 L27 -149Z M-28 -148 L-26 -168 L-10 -156Z', '#F6A85C') +
      cabecaR('#5CBFA5', 44, 38) +
      E(0, -102, 31, 19, '#7DD2BB') +
      E(-8, -110, 2.4, 3, '#2C7564') +
      E(8, -110, 2.4, 3, '#2C7564') +
      E(-31, -106, 6, 4.4, '#F9A8A0') +
      E(31, -106, 6, 4.4, '#F9A8A0')
  },
  bip: {
    nome: 'Bip',
    oq: 'robô',
    robo: true,
    c: ['#8FB4E8', '#E9F2FF', '#5F86C2'],
    corpo:
      P('M-18 -58 H18 V-34 H-18Z', '#5F86C2', 'rx="5"') +
      '<circle cx="-9" cy="-46" r="4" fill="#FFD45E"/><circle cx="3" cy="-46" r="4" fill="#F58FA9"/><path d="M11 -50h4M11 -45h4M11 -40h4" stroke="#CFE2FF" stroke-width="2.500"/>',
    cabeca:
      T('M0 -156 V-172', '#5F86C2', 5) +
      '<circle class="antena" cy="-177" r="7" fill="#F58FA9"/>' +
      '<rect x="-52" y="-128" width="12" height="24" rx="5" fill="#5F86C2"/><rect x="40" y="-128" width="12" height="24" rx="5" fill="#5F86C2"/><rect x="-44" y="-156" width="88" height="74" rx="24" fill="#8FB4E8"/><rect x="-34" y="-144" width="68" height="50" rx="17" fill="#26365C"/>',
    olhos: [15, -124, 7.5, '#9DF0E0'],
    boca: -106,
    luz: '#9DF0E0'
  },
  joao: {
    nome: 'João',
    oq: 'joão-de-barro',
    ave: true,
    c: ['#C4794A', '#FBE6CB', '#8C5636'],
    atras: P('M-10 -14 L-20 16 L0 8 L20 16 L10 -14Z', '#9E5B34'),
    cabeca:
      P('M-14 -152 C-10 -168 4 -168 14 -164 C8 -160 10 -156 14 -150Z', '#9E5B34') +
      cabecaR('#C4794A', 40, 37) +
      P('M-36 -108 C-28 -84 28 -84 36 -108 C22 -100 10 -100 0 -106 C-10 -100 -22 -100 -36 -108Z', '#FBE6CB') +
      T('M-34 -134 Q-20 -142 -8 -136 M34 -134 Q20 -142 8 -136', '#FBE6CB', 5) +
      P('M-8 -114 Q0 -121 8 -114 L0 -98Z', '#7A6A62'),
    semBoca: true
  },
  espinho: {
    nome: 'Espinho',
    oq: 'ouriço',
    c: ['#A48A78', '#F5E3CE', '#7C6353'],
    atras:
      '<g class="espinhos">' +
      Array.from({ length: 19 }, (_, i) => {
        const a = ((i - 9) * 12.5 * Math.PI) / 180;
        return P(
          `M${r1(Math.sin(a - 0.09) * 48)} ${r1(-104 - Math.cos(a - 0.09) * 46)} L${r1(Math.sin(a) * (i % 2 ? 80 : 70))} ${r1(-104 - Math.cos(a) * (i % 2 ? 78 : 68))} L${r1(Math.sin(a + 0.09) * 48)} ${r1(-104 - Math.cos(a + 0.09) * 46)}Z`,
          i % 2 ? '#5B463C' : '#F3E6D2'
        );
      }).join('') +
      '</g>',
    cabeca:
      cabecaR('#7C6353', 48, 42) +
      P('M0 -140 C26 -146 38 -126 34 -110 C30 -92 14 -84 0 -84 C-14 -84 -30 -92 -34 -110 C-38 -126 -26 -146 0 -140Z', '#F5E3CE') +
      E(0, -104, 8, 6.5, '#4A3226') +
      E(-24, -102, 6, 4, '#F7A99A') +
      E(24, -102, 6, 4, '#F7A99A')
  },
  rita: {
    nome: 'Rita',
    oq: 'arara',
    ave: true,
    c: ['#E8574E', '#FF8B72', '#5A4A4A'],
    asa: ['#F2B33D', '#3D86D8'],
    atras: P('M-10 -16 L-24 40 L-2 24 L2 44 L10 22 L26 34 L10 -16Z', '#3D86D8'),
    cabeca:
      P('M-8 -150 Q-14 -170 4 -172 Q0 -160 10 -152Z', '#C93F3A') +
      cabecaR('#E8574E', 41, 38) +
      par(l => E(l * 21, -118, 16, 18, '#FFF7EE')) +
      T('M-31 -112 q8 4 14 0 M31 -112 q-8 4 -14 0 M-30 -106 q7 3 12 0 M30 -106 q-7 3 -12 0', '#F2B8AE', 2) +
      P('M-13 -118 C-10 -132 10 -132 13 -118 C16 -102 6 -88 -2 -82 C-6 -92 -15 -100 -13 -118Z', '#3B3535') +
      T('M-5 -122 Q0 -127 6 -123', '#7A6F6F', 3),
    olhos: [21, -122, 6.6],
    semBoca: true
  }
};
const BOCAS = {
  sorri: (y, l) => [`M${-7 * l} ${y} Q0 ${y + 7} ${7 * l} ${y}`, 'none'],
  feliz: (y, l) => [
    `M${-9 * l} ${y - 2} Q0 ${y + 1} ${9 * l} ${y - 2} Q${7 * l} ${y + 11} 0 ${y + 11} Q${-7 * l} ${y + 11} ${-9 * l} ${y - 2}Z`,
    '#8A3A40'
  ],
  susto: y => [`M-5 ${y + 3} Q0 ${y - 4} 5 ${y + 3} Q0 ${y + 11} -5 ${y + 3}Z`, '#8A3A40'],
  triste: (y, l) => [`M${-6 * l} ${y + 5} Q0 ${y - 1} ${6 * l} ${y + 5}`, 'none'],
  bebe: y => [`M-3 ${y + 2} Q0 ${y - 1} 3 ${y + 2} Q0 ${y + 5} -3 ${y + 2}Z`, '#8A3A40']
};
export class Bicho {
  constructor(pai, id, o = {}) {
    const B = (this.B = ELENCO[id] || ELENCO.nico);
    this.id = id;
    this.x = 0;
    this.y = 0;
    this.alt = 0;
    this.esc = o.esc || 1;
    this.vira = 1;
    this.humor = 'sorri';
    this.gesto = '';
    this.t = Math.random() * 9;
    this.g = cria(pai, 'g');
    this.sombra = cria(this.g, 'ellipse', { cy: 3, rx: 42, ry: 8, fill: '#1c2a3a', opacity: 0.14 });
    const c = (this.c = cria(this.g, 'g')),
      [cor, bar, pe] = B.c;
    this.tras = grupo(c, B.atras || '');
    this.bE = cria(c, 'g');
    this.pes = grupo(
      c,
      B.robo
        ? '<rect x="-30" y="-10" width="24" height="12" rx="6" fill="' +
            pe +
            '"/><rect x="6" y="-10" width="24" height="12" rx="6" fill="' +
            pe +
            '"/>'
        : E(-17, -4, B.ave ? 13 : 16, B.ave ? 6 : 8.5, pe) + E(17, -4, B.ave ? 13 : 16, B.ave ? 6 : 8.5, pe)
    );
    this.tronco = grupo(
      c,
      (B.robo
        ? '<rect x="-31" y="-76" width="62" height="68" rx="18" fill="' + cor + '"/>'
        : P('M0 -92 C22 -92 40 -58 38 -30 C37 -10 24 -5 0 -5 C-24 -5 -37 -10 -38 -30 C-40 -58 -22 -92 0 -92Z', cor) +
          E(0, -36, 24, 30, bar)) + (B.corpo || '')
    );
    this.roupa = cria(c, 'g');
    this.bD = cria(c, 'g');
    if (B.ave) {
      const [a1, a2] = B.asa || [cor, pe];
      this.asas = [this.bE, this.bD].map(g =>
        grupo(
          g,
          P('M0 -4 C16 2 20 26 8 46 C-4 40 -12 18 -8 2Z', a1) +
            P('M8 46 C-4 40 -10 28 -10 16 C-2 22 8 26 14 24 C14 32 12 40 8 46Z', B.asa ? a2 : cor)
        )
      );
    } else {
      this.bracos = [this.bE, this.bD].map(g => [
        cria(g, 'path', { fill: 'none', stroke: B.robo ? pe : cor, 'stroke-width': B.robo ? 9 : 15, 'stroke-linecap': 'round' }),
        cria(g, 'circle', { r: B.robo ? 8 : 8.5, fill: B.robo ? cor : pe })
      ]);
    }
    this.cabeca = grupo(c, B.cabeca);
    const [ox, oy, or, luz] = B.olhos || [17, -124, 6.2];
    this.olho = [ox, oy, or];
    const branco = or > 8.5;
    this.olhos = grupo(
      this.cabeca,
      par(
        l =>
          (branco ? E(l * ox, oy, or, or, '#fff') : '') +
          `<g class="pup">${E(l * ox, oy, or * (branco ? 0.55 : 1) * 0.86, or * (branco ? 0.6 : 1), luz || '#2A1F2B')}${luz ? '' : `<circle cx="${l * ox + or * 0.24}" cy="${oy - or * 0.32}" r="${or * (branco ? 0.2 : 0.3)}" fill="#fff"/>`}</g>`
      )
    );
    this.risos = cria(this.cabeca, 'path', {
      d: par(l => `M${l * ox - or} ${oy + 2} Q${l * ox} ${oy - or * 1.2} ${l * ox + or} ${oy + 2}`),
      fill: 'none',
      stroke: luz || (branco ? '#2A1F2B' : '#2A1F2B'),
      'stroke-width': 3.6,
      'stroke-linecap': 'round',
      display: 'none'
    });
    if (!B.semBoca) this.boca = cria(this.cabeca, 'path', { 'stroke-linecap': 'round', 'stroke-width': 3, stroke: B.luz || '#5A3038' });
    this.chapeu = cria(this.cabeca, 'g');
    this.item = cria(c, 'g');
    this.m = [
      { x: -30, y: -30 },
      { x: 30, y: -30 }
    ];
    this.inc = 0;
    this.olha = 0;
  }
  // Fica assustado ou feliz por um instante e volta ao normal
  sente(h, seg = 0.8) {
    this.humor = h;
    this.passa = seg;
  }
  pula(f = 1) {
    if (this.alt <= 0.5) this.vy = 330 * f;
  }
  tira() {
    this.g.remove();
  }
  desenha(dt, calmo) {
    this.t += dt;
    const t = this.t,
      B = this.B;
    if (this.passa > 0 && (this.passa -= dt) <= 0) this.humor = this.fixo || 'sorri';
    if (this.vy) {
      this.alt += this.vy * dt;
      this.vy -= 1150 * dt;
      if (this.alt <= 0) {
        this.alt = 0;
        this.vy = 0;
        this.amassa = 0.16;
      }
    }
    this.amassa = Math.max(0, (this.amassa || 0) - dt);
    const resp = calmo ? 0 : Math.sin(t * 2.3),
      fel = this.humor === 'feliz',
      amp = this.amassa ? Math.sin((this.amassa / 0.16) * 3.14) * 0.1 : 0,
      esticada = this.vy ? limita(this.vy / 4200, -0.05, 0.08) : 0,
      q = 1 - Math.exp(-14 * dt);
    // Mãos: descansam na barriga, acenam, comemoram ou seguram alguma coisa
    const s = Math.sin(t * 11),
      alvo =
        {
          '': [
            [-32, -34 + resp * 1.5],
            [32, -34 + resp * 1.5]
          ],
          aceno: [
            [-32, -34],
            [50, -112 + s * 9]
          ],
          festa: [
            [-46, -112 + s * 8],
            [46, -112 - s * 8]
          ],
          segura: [
            [-14, -52],
            [14, -52]
          ],
          bebe: [
            [6, -46],
            [36, -46]
          ],
          toca: [
            [-26 + s * 4, -46 + s * 9],
            [26 + s * 4, -46 - s * 9]
          ],
          aponta: [
            [-32, -34],
            [58, -72]
          ],
          rosto: [
            [-20, -92],
            [20, -92]
          ]
        }[this.gesto || (fel ? 'festa' : this.humor === 'susto' ? 'rosto' : '')] || [];
    this.m.forEach((m, i) => {
      if (alvo[i]) {
        m.x += (alvo[i][0] - m.x) * q;
        m.y += (alvo[i][1] - m.y) * q;
      }
    });
    if (B.ave)
      this.asas.forEach((g, i) => {
        const l = i ? 1 : -1,
          m = this.m[i],
          a = (Math.atan2(m.x * l - 24, m.y + 76) * 180) / Math.PI,
          bat = this.vy || this.voa ? Math.sin(t * 26) * 22 : 0;
        g.setAttribute('transform', `translate(${l * 24} -76) scale(${l} 1) rotate(${r1(-a - bat)})`);
      });
    else
      this.bracos.forEach(([p, h], i) => {
        const l = i ? 1 : -1,
          m = this.m[i],
          ax = l * 25,
          ay = -72,
          jx = (ax + m.x) / 2 + l * 11,
          jy = (ay + m.y) / 2 + 6;
        p.setAttribute('d', `M${ax} ${ay} Q${r1(jx)} ${r1(jy)} ${r1(m.x)} ${r1(m.y)}`);
        h.setAttribute('cx', r1(m.x));
        h.setAttribute('cy', r1(m.y));
      });
    this.inc += ((this.vai || 0) - this.inc) * q;
    const cab = (calmo ? 0 : Math.sin(t * 1.3) * 2.4) + this.inc + (this.humor === 'susto' && !calmo ? Math.sin(t * 40) * 1.6 : 0);
    this.cabeca.setAttribute('transform', `translate(0 ${r1(resp * 1.2 + (this.gesto === 'bebe' ? 4 : 0))}) rotate(${r1(cab)} 0 -84)`);
    this.tronco.setAttribute(
      'transform',
      `translate(0 -5) scale(${r1((1 + resp * 0.012) * 1000) / 1000} ${r1((1 - resp * 0.008) * 1000) / 1000}) translate(0 5)`
    );
    const rabo = this.tras.querySelectorAll('.rabo-b');
    if (rabo.length && !calmo)
      rabo.forEach(e => e.setAttribute('transform', `rotate(${r1(Math.sin(t * (fel ? 9 : 2.6)) * (fel ? 9 : 5))} 18 -12)`));
    const pisca = t % 4.1 < 0.13 ? 0.1 : this.humor === 'susto' ? 1.16 : 1,
      [, oy] = this.olho;
    this.olhos.setAttribute('display', fel ? 'none' : 'inline');
    this.risos.setAttribute('display', fel ? 'inline' : 'none');
    this.olhos.setAttribute('transform', `translate(${r1(this.olha * 3)} ${r1(oy * (1 - pisca))}) scale(1 ${pisca})`);
    if (this.boca) {
      const [d, f] = (BOCAS[this.gesto === 'bebe' ? 'bebe' : this.humor] || BOCAS.sorri)(B.boca || (B.olhos ? -98 : -95), B.largo || 1);
      this.boca.setAttribute('d', d);
      this.boca.setAttribute('fill', f === 'none' ? 'none' : B.luz || f);
    }
    this.item.setAttribute('transform', `translate(${r1(this.m[1].x)} ${r1(this.m[1].y)})`);
    this.c.setAttribute(
      'transform',
      `translate(0 ${r1(-this.alt / this.esc)}) scale(${r1((1 + amp - esticada) * 1000) / 1000} ${r1((1 - amp + esticada) * 1000) / 1000})`
    );
    this.sombra.setAttribute('opacity', r1(limita(0.15 - this.alt / 900, 0.03, 0.15) * 100) / 100);
    this.g.setAttribute(
      'transform',
      `translate(${r1(this.x)} ${r1(this.y)}) scale(${r1(this.esc * this.vira * 100) / 100} ${r1(this.esc * 100) / 100})`
    );
  }
}
