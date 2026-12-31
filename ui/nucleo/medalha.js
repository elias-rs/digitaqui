// Desenho das insígnias. A forma e o material mudam com a raridade; o desenho do meio diz o que foi feito.
const P = (d, extra = '') => `<path d="${d}" ${extra}/>`;
const ESTRELA = 'M0 -15L4.500 -5 15.500 -4 7.500 3.500 9.700 14.500 0 9 -9.700 14.500 -7.500 3.500 -15.500 -4 -4.500 -5Z';
const RAIO = 'M4 -17L-11 3H-2L-4 17 11 -4H2Z';
// "v" é o vazado: a cor do fundo da medalha
const ARTES = {
  pe:
    P('M-9 15C-15 9 -9 1 -8 -3 -7 -8 0 -9 3 -4 6 1 4 6 0 11 -2 15 -6 17 -9 15Z') +
    '<circle cx="-7" cy="-11" r="2.800"/><circle cx="-1" cy="-13.500" r="2.700"/><circle cx="4.500" cy="-12" r="2.400"/><circle cx="8.500" cy="-8.500" r="2.100"/>',
  mao: P(
    'M-9 16C-15 10 -16 2 -16 -1 -15 -4 -12 -3 -11 0L-9 4V-12C-9 -15 -5 -15 -5 -12V-1H-3V-15C-3 -18 1 -18 1 -15V-1H3V-13C3 -16 7 -16 7 -13V0H9V-8C9 -11 13 -11 13 -8V6C13 13 9 17 3 17Z'
  ),
  casa: P('M-16 0L0 -15 16 0 12 0V14H-12V0Z') + P('M-4 14V4H4V14Z', 'class="v"'),
  monte: P('M-17 13L-4 -13 3 0 7 -6 17 13Z') + P('M-4 -13L-9 -3 -5 -5 -2 -1 1 -4Z', 'class="v"'),
  concha: P('M0 14C-18 6 -17 -13 0 -14 17 -13 18 6 0 14ZM-6 17H6L3 11H-3Z') + P('M0 11V-9M-3 10L-10 -5M3 10L10 -5', 'class="vl"'),
  livro: P('M-1.500 -9C-6 -13 -13 -13 -17 -11V11C-13 9 -6 9 -1.500 13ZM1.500 -9C6 -13 13 -13 17 -11V11C13 9 6 9 1.500 13Z'),
  cidade:
    P('M-16 14V-3H-6V14ZM-4 14V-15H6V14ZM8 14V-6H16V14Z') +
    P('M-13 1h4M-13 6h4M-1 -10h4M-1 -4h4M-1 2h4M10.500 -1h3M10.500 5h3', 'class="vl"'),
  bandeira: P('M-10 -16V17', 'class="l"') + P('M-9 -15C-3 -19 3 -11 14 -15V3C3 7 -3 -1 -9 3Z'),
  estrela: P(ESTRELA),
  estrelas: `<g transform="translate(-3 3) scale(.8)">${P(ESTRELA)}</g><g transform="translate(11 -9) scale(.42)">${P(ESTRELA)}</g><g transform="translate(-13 -11) scale(.3)">${P(ESTRELA)}</g>`,
  planeta: '<circle r="10"/>' + P('M-17 7C-21 1 11 -15 17 -8 20 -3 -11 14 -17 7Z', 'class="l"'),
  cometa: `<g transform="translate(5 -5) scale(.75)">${P(ESTRELA)}</g>` + P('M-3 4L-15 16M2 9L-6 17M-8 0L-16 8', 'class="l"'),
  broto: P('M0 16V0', 'class="l"') + P('M0 2C-14 3 -16 -9 -14 -12 -3 -12 0 -6 0 2ZM0 -3C1 -14 10 -16 15 -15 15 -5 9 -1 0 -3Z'),
  seta: P('M0 -16L14 -1H6V15H-6V-1H-14Z'),
  alvo: '<circle r="15"/><circle r="9.500" class="v"/><circle r="4.500"/>',
  relogio: '<circle cy="2" r="13.500"/>' + P('M0 -6V2L6 6', 'class="vl"') + P('M-4 -16H4V-13H-4Z'),
  raio: P(RAIO),
  foguete:
    P('M0 -17C8 -11 9 0 6 8H-6C-9 0 -8 -11 0 -17ZM-7 1L-13 9V13L-6 10ZM7 1L13 9V13L6 10ZM-3 11H3L0 18Z') +
    '<circle cy="-4" r="3.500" class="v"/>',
  vento: P('M-16 -5H4C11 -5 11 -14 5 -14 1 -14 0 -11 1 -9M-13 2H10C18 2 17 12 10 12 6 12 5 9 7 7M-10 9H-1', 'class="l"'),
  elos: P('M-3 -7H-9A7 7 0 0 0 -9 7H-3M3 -7H9A7 7 0 0 1 9 7H3M-6 0H6', 'class="l g"'),
  infinito: P('M0 0C-5 -8 -16 -8 -16 0 -16 8 -5 8 0 0 5 -8 16 -8 16 0 16 8 5 8 0 0Z', 'class="l g"'),
  controle:
    P('M-9 -8H9C19 -8 20 14 11 11L6 6H-6L-11 11C-20 14 -19 -8 -9 -8Z') +
    P('M-9 -4V3M-12.500 -.5H-5.500M7 -3H7.100M11 1H11.100', 'class="vl"'),
  coracao: P('M0 15C-19 3 -16 -13 -7 -13 -3 -13 -1 -10 0 -8 1 -10 3 -13 7 -13 16 -13 19 3 0 15Z'),
  coroa: P('M-16 -9L-8 -1 0 -14 8 -1 16 -9 12 9H-12ZM-12 11H12V15H-12Z'),
  pata:
    '<ellipse cx="-11" cy="-4" rx="3.600" ry="5"/><ellipse cx="-4" cy="-11" rx="3.600" ry="5"/><ellipse cx="5" cy="-11" rx="3.600" ry="5"/><ellipse cx="12" cy="-4" rx="3.600" ry="5"/>' +
    P('M0 -3C7 -3 11 6 9 11 7 16 3 13 0 13 -3 13 -7 16 -9 11 -11 6 -7 -3 0 -3Z'),
  album:
    P('M-14 -15H14V15H-14Z') + `<g class="v" transform="translate(0 -1) scale(.62)">${P(ESTRELA)}</g>` + P('M-10 -15V15', 'class="vl"'),
  fogo:
    P('M1 -17C3 -9 12 -5 12 5 12 13 6 17 0 17 -6 17 -12 13 -12 5 -12 0 -9 -4 -7 -7 -6 -3 -4 -2 -3 -2 -4 -8 -2 -14 1 -17Z') +
    P('M0 15C-5 15 -6 7 0 2 6 7 5 15 0 15Z', 'class="v"'),
  sol:
    '<circle r="8.500"/>' +
    P('M0 -17V-12M0 17V12M-17 0H-12M17 0H12M-12 -12L-8.500 -8.500M12 12L8.500 8.500M12 -12L8.500 -8.500M-12 12L-8.500 8.500', 'class="l"'),
  velocimetro: P('M-16 9A16 16 0 1 1 16 9Z') + P('M0 5L8 -6M-11 3H-9M0 -10V-8M11 3H9', 'class="vl"'),
  ima: P('M-14 -13H-6V1A6 6 0 0 0 6 1V-13H14V1A14 14 0 0 1 -14 1Z') + P('M-14 -7H-6M6 -7H14', 'class="vl"'),
  asa: P('M-14 14C-16 -4 -4 -15 16 -15 13 -11 9 -10 6 -9 9 -8 11 -8 12 -8 8 -3 4 -3 2 -2 4 -1 6 -1 7 -1 2 5 -7 3 -9 14Z'),
  dragao:
    P('M-15 13C-17 1 -10 -4 -8 -10L-12 -16C-6 -16 -3 -14 0 -12 8 -14 15 -8 16 0L8 2C11 4 13 4 14 6 8 10 3 8 0 6 -3 9 -4 12 -3 16Z') +
    '<circle cx="4" cy="-5" r="1.900" class="v"/>',
  pedra: P('M-17 11C-17 0 -9 -6 0 -6 9 -6 17 0 17 11ZM-6 -9C-6 -14 6 -14 6 -9 3 -8 -3 -8 -6 -9Z') + P('M-9 3Q-6 0 -1 -1', 'class="vl"'),
  olho: P('M-18 0C-10 -13 10 -13 18 0 10 13 -10 13 -18 0Z') + '<circle r="6.500" class="v"/><circle r="3"/>',
  trofeu:
    P('M-9 -16H9V-4C9 3 4 6 0 6 -4 6 -9 3 -9 -4ZM-2 6H2V11H-2ZM-7 11H7V16H-7Z') +
    P('M-9 -12H-15C-15 -5 -12 -3 -8 -2M9 -12H15C15 -5 12 -3 8 -2', 'class="l"'),
  nota:
    '<ellipse cx="-8" cy="11" rx="5.500" ry="4.500"/><ellipse cx="9" cy="8" rx="5.500" ry="4.500"/>' +
    P('M-5.500 11V-11L11.500 -15V8H14.500V-17L-2.500 -13V11Z'),
  camera: P('M-17 -7H-8L-5 -12H5L8 -7H17V13H-17Z') + '<circle cy="3" r="6.500" class="v"/><circle cy="3" r="3"/>',
  tijolo: P('M-16 5H-1V14H-16ZM1 5H16V14H1ZM-8 -6H8V3H-8Z') + P('M-11 -9L0 -17 11 -9Z'),
  engrenagem:
    P(
      'M-3 -17H3L4 -12 8 -10 12 -13 16 -8 13 -4 14 0 14 4 17 7 12 13 8 11 4 13 3 17H-3L-4 13 -8 11 -12 13 -17 7 -14 4 -14 0 -13 -4 -16 -8 -12 -13 -8 -10 -4 -12Z'
    ) + '<circle cy="0" r="5" class="v"/>',
  balao:
    P('M0 -17C9 -17 13 -10 12 -4 11 4 4 9 0 9 -4 9 -11 4 -12 -4 -13 -10 -9 -17 0 -17ZM-3 9H3L4 12H-4Z') + P('M0 12Q4 15 0 18', 'class="l"'),
  copo: P('M-11 -9H11L8 16H-8Z') + P('M3 -9L6 -17H11', 'class="l"') + P('M-9 -2H9', 'class="vl"'),
  lampada:
    P('M0 -16C8 -16 12 -10 12 -5 12 1 7 4 6 9H-6C-7 4 -12 1 -12 -5 -12 -10 -8 -16 0 -16ZM-5 11H5V15H-5Z') +
    P('M-3 9V1L0 -3 3 1V9', 'class="vl"')
};
const FORMAS = {
  comum: ['<circle r="33"/>', '<circle r="26"/>'],
  rara: [
    '<path d="M0 -36L31 -25V2C31 20 16 31 0 37 -16 31 -31 20 -31 2V-25Z"/>',
    '<path d="M0 -28L24 -19V2C24 15 12 24 0 29 -12 24 -24 15 -24 2V-19Z"/>'
  ],
  epica: ['<path d="M0 -38L33 -19V19L0 38 -33 19V-19Z"/>', '<path d="M0 -29L25 -14.500V14.500L0 29 -25 14.500V-14.500Z"/>'],
  lendaria: [
    '<path d="' +
      Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12,
          r = i % 2 ? 33 : 41;
        return (i ? 'L' : 'M') + (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1);
      }).join('') +
      'Z"/>',
    '<circle r="27"/>'
  ],
  mitica: [
    '<path d="M0 -41L14 -30 32 -28 32 -8 41 6 27 19 20 36 0 32 -20 36 -27 19 -41 6 -32 -8 -32 -28 -14 -30Z"/>',
    '<path d="M0 -30L22 -20 28 5 14 26H-14L-28 5 -22 -20Z"/>'
  ]
};
const ASAS =
  '<g class="asas"><path d="M-30 6C-52 6 -62 -10 -64 -28 -56 -20 -50 -20 -46 -22 -52 -28 -53 -34 -52 -39 -44 -26 -34 -22 -28 -16Z"/><path d="M30 6C52 6 62 -10 64 -28 56 -20 50 -20 46 -22 52 -28 53 -34 52 -39 44 -26 34 -22 28 -16Z"/></g>';
export function medalha(rar, arte, tem) {
  const [f, d] = FORMAS[rar];
  return (
    '<g class="med">' +
    (rar === 'mitica' ? ASAS : '') +
    (rar === 'lendaria' || rar === 'mitica'
      ? '<g class="raios">' +
        Array.from({ length: 8 }, (_, i) => '<path d="M-4 -44L0 -58 4 -44Z" transform="rotate(' + i * 45 + ')"/>').join('') +
        '</g>'
      : '') +
    '<g class="aro">' +
    f +
    '</g><g class="borda">' +
    f +
    '</g><g class="miolo">' +
    d +
    '</g>' +
    (tem === false
      ? '<g class="arte fechada"><path d="M-9 -2H9V12H-9Z"/><path class="l" d="M-6 -2V-7A6 6 0 0 1 6 -7V-2"/></g>'
      : '<g class="arte">' + (ARTES[arte] || ARTES.estrela) + '</g><path class="lustro" d="M-19 -17Q-9 -27 5 -26"/>') +
    '</g>'
  );
}
export const ARTES_NOMES = Object.keys(ARTES);
