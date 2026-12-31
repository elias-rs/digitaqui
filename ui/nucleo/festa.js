// Comemorações por cima das telas: insígnias novas e o raio da ofensiva.
// Só um cartaz por vez. Qualquer tecla ou clique fecha, para nunca prender quem quer continuar digitando.
import { deRaridade } from '../dados/insignias.js';
import { fila } from './premios.js';
import { medalha } from './medalha.js';
import { perfil, raioNovo } from './loja.js';
import { toca, degrau } from './som.js';

let aberta = null,
  relogio = 0;
export const festaAberta = () => !!aberta;
const veste = () => {
  const a = document.querySelector('.app');
  if (!a) return ['app', ''];
  return ['app ' + [...a.classList].filter(c => /^(v-|t-|n\d|doce)/.test(c)).join(' '), a.getAttribute('style') || ''];
};
const calmo = () =>
  (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !!document.querySelector('.app.v-leve');
function abre(classe, html, rotulo) {
  const e = document.createElement('div'),
    [c, s] = veste();
  e.className = c + ' festa-g ' + classe;
  e.setAttribute('style', s);
  e.setAttribute('role', 'dialog');
  e.setAttribute('aria-label', rotulo);
  e.innerHTML = html;
  document.body.appendChild(e);
  aberta = { e, foco: document.activeElement };
  return e;
}
export function fechaFesta(depois) {
  const a = aberta;
  if (!a) return;
  clearTimeout(relogio);
  aberta = null;
  a.e.classList.add('sai');
  setTimeout(() => a.e.remove(), 220);
  if (a.foco && a.foco.isConnected && a.foco !== document.body) a.foco.focus({ preventScroll: true });
  if (typeof depois === 'function') depois();
  else proxima(aoTrocar);
}
const foge = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const ORDEM = ['comum', 'rara', 'epica', 'lendaria', 'mitica'];
function insigniasNovas() {
  // As mais raras aparecem; se vierem muitas de uma vez, o resto vai direto para a coleção
  const N = fila.splice(0).sort((a, b) => ORDEM.indexOf(b.rar) - ORDEM.indexOf(a.rar)),
    L = N.slice(0, 3),
    resto = N.length - L.length,
    alta = ORDEM.indexOf(L[0].rar);
  const e = abre(
    'premio',
    '<div class="premio-c"><p class="premio-t">' +
      (L.length > 1 ? 'Insígnias novas!' : 'Insígnia nova!') +
      '</p><div class="premio-l">' +
      L.map(
        (i, k) =>
          '<figure style="--k: ' +
          k +
          '"><svg class="medalha r-' +
          i.rar +
          ' nova" viewBox="-66 -62 132 124" aria-hidden="true">' +
          medalha(i.rar, i.arte) +
          '</svg><figcaption><b>' +
          foge(i.nome) +
          '</b><span class="rar r-' +
          i.rar +
          '">' +
          deRaridade(i.rar).nome +
          '</span><small>' +
          foge(i.como) +
          '</small></figcaption></figure>'
      ).join('') +
      '</div>' +
      (resto ? '<p>E mais ' + resto + ' na sua coleção</p>' : '') +
      '<button type="button" class="pilula forte grande">Que legal! <kbd>Enter</kbd></button></div>',
    'Insígnia nova: ' + L.map(i => i.nome).join(', ')
  );
  L.forEach((_, k) => toca('estrela', { tom: degrau(k + alta), daqui: 0.1 + k * 0.16 }));
  toca(alta > 2 ? 'recorde' : 'conclui', { vol: 0.8, daqui: 0.25 + L.length * 0.16 });
  e.querySelector('button').onclick = () => fechaFesta();
  e.querySelector('button').focus({ preventScroll: true });
}

// ----- Raio da ofensiva -----
const RAIO = 'M58 4L14 66H46L34 116 88 48H54Z';
// A cada 30 dias seguidos, outra cor e outro efeito
export const RAIOS = [
  { nome: 'Raio de sol', c: ['#FFE27A', '#F7A928', '#B86A00'], f: 'nuvem' },
  { nome: 'Raio azul', c: ['#A9E4FF', '#3C9BF0', '#1C5DB0'], f: 'aneis' },
  { nome: 'Raio gêmeo', c: ['#DCC4FF', '#9465EA', '#5C34A8'], f: 'gemeos' },
  { nome: 'Raio de estrelas', c: ['#B8F5D6', '#2FB887', '#137354'], f: 'chuva' },
  { nome: 'Raio dançante', c: ['#FFC6DA', '#EE5F92', '#A52A5C'], f: 'orbita' },
  { nome: 'Raio da aurora', c: ['#C8FFF2', '#33BFC4', '#1A7285'], f: 'aurora' },
  { nome: 'Raio cometa', c: ['#FFD3A8', '#F2703D', '#A83A12'], f: 'cometas' },
  { nome: 'Raio coroado', c: ['#FFF3B0', '#E8B400', '#8A6200'], f: 'coroa' }
];
export const raioDe = n => RAIOS[Math.floor(n / 30) % RAIOS.length];
const semente = i => {
  const x = Math.sin(i * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
};
const EFEITOS = {
  nuvem: () =>
    '<svg class="ef-nuvem" viewBox="0 0 220 90"><path d="M30 80C0 80 0 44 32 44 34 12 78 4 94 30 116 4 162 14 162 46 206 40 212 80 180 80Z"/></svg>' +
    Array.from(
      { length: 12 },
      (_, i) => '<i class="gotinha" style="left:' + (28 + semente(i) * 44) + '%;animation-delay:' + semente(i + 7) * 0.7 + 's"></i>'
    ).join(''),
  aneis: () => [0, 1, 2, 3].map(i => '<i class="anel" style="animation-delay:' + i * 0.22 + 's"></i>').join(''),
  gemeos: () => ['e', 'd'].map(l => '<svg class="gemeo ' + l + '" viewBox="0 0 100 120"><path d="' + RAIO + '"/></svg>').join(''),
  chuva: () =>
    Array.from(
      { length: 22 },
      (_, i) => '<i class="estrelinha-c" style="left:' + semente(i) * 100 + '%;animation-delay:' + semente(i + 3) * 0.8 + 's"></i>'
    ).join(''),
  orbita: () => '<div class="orbita">' + Array.from({ length: 8 }, (_, i) => '<i style="--g:' + i * 45 + 'deg"></i>').join('') + '</div>',
  aurora: () => [0, 1, 2].map(i => '<i class="faixa-a" style="--i:' + i + '"></i>').join(''),
  cometas: () =>
    Array.from(
      { length: 9 },
      (_, i) =>
        '<i class="cometa" style="top:' +
        (semente(i) * 80 - 10) +
        '%;left:' +
        semente(i + 5) * 90 +
        '%;animation-delay:' +
        semente(i + 2) * 0.9 +
        's"></i>'
    ).join(''),
  coroa: () =>
    '<div class="orbita lenta">' +
    Array.from({ length: 12 }, (_, i) => '<i class="raio-l" style="--g:' + i * 30 + 'deg"></i>').join('') +
    '</div><svg class="ef-coroa" viewBox="0 0 120 70"><path d="M8 18L34 40 60 6 86 40 112 18 100 64H20Z"/></svg>'
};
const chip = () => document.querySelector('.raio-chip');
// Modos comuns: o número sobe no topo da tela, sem cobrir nada
function noTopo(n) {
  const c = chip(),
    b = c && c.querySelector('b');
  if (!b) return;
  const t = b.firstChild,
    v = t.data;
  c.classList.remove('subiu');
  if (!calmo()) {
    t.data = v.replace(/\d+/, n - 1);
    setTimeout(() => {
      t.data = v;
      if (c.isConnected) c.classList.add('subiu');
    }, 450);
  }
  toca('sequencia', { daqui: 0.45, vol: 0.7 });
}
function telaInteira(n) {
  const R = raioDe(n),
    marco = n % 30 === 0;
  const e = abre(
    'ofensiva-g tipo-' + R.f,
    '<div class="efeito" aria-hidden="true">' +
      EFEITOS[R.f]() +
      '</div><div class="raio-g"><svg viewBox="0 0 100 120" aria-hidden="true"><path class="r-tras" d="' +
      RAIO +
      '"/><path class="r-corpo" d="' +
      RAIO +
      '"/><path class="r-luz" d="M55 14L26 58H40Z"/></svg><b class="conta-of"><span class="velho">' +
      (n - 1) +
      '</span><span class="novo">' +
      n +
      '</span></b></div><p>' +
      (marco ? n + ' dias! O seu raio mudou.' : n === 1 ? 'A sua ofensiva começou!' : 'dias seguidos') +
      '</p>',
    n + ' dias seguidos'
  );
  R.c.forEach((c, i) => e.style.setProperty('--r' + (i + 1), c));
  toca('lanca', { vol: 0.9 });
  toca('sequencia', { daqui: 0.75 });
  if (marco) toca('recorde', { daqui: 0.95 });
  relogio = setTimeout(
    () => {
      // O raio volta para o lugar dele, no topo
      const g = e.querySelector('.raio-g'),
        c = chip(),
        a = g.getBoundingClientRect(),
        b = c ? (c.querySelector('svg') || c).getBoundingClientRect() : { left: innerWidth / 2, top: -60, width: 24, height: 24 };
      e.classList.add('volta-r');
      g.style.transform =
        'translate(' +
        (b.left + b.width / 2 - a.left - a.width / 2) +
        'px,' +
        (b.top + b.height / 2 - a.top - a.height / 2) +
        'px) scale(' +
        Math.max(0.05, b.height / a.height) +
        ')';
      relogio = setTimeout(() => {
        if (c) c.classList.add('subiu');
        fechaFesta();
      }, 520);
    },
    marco ? 2700 : 1900
  );
}

// Mostra o que estiver esperando. `troca`: acabou de mudar de tela, a hora do raio
// Fechado o cartaz de insígnias, o raio só vem se a tela já mudou; no resultado, ele espera
let aoTrocar = false;
export function proxima(troca) {
  if (aberta) return;
  aoTrocar = troca;
  if (fila.length) return insigniasNovas();
  if (!troca) return;
  const n = raioNovo();
  if (!n) return;
  if (perfil.modo === 'infantil' && !calmo()) {
    raioNovo(true);
    telaInteira(n);
  } else if (chip()) {
    raioNovo(true);
    noTopo(n);
  }
}
// Na tela de resultado, as estrelas terminam primeiro
let marcada = 0;
export function logo(ms = 2300) {
  clearTimeout(marcada);
  marcada = setTimeout(() => proxima(false), ms);
}
export function mudouDeTela() {
  clearTimeout(marcada);
  setTimeout(() => proxima(true), 60);
}
