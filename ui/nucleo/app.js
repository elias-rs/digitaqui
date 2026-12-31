import { registra, mostra } from './motor.js';
import { api } from './ponte.js';
import { maquina, sessao, despeja } from './loja.js';
import { escuta } from './som.js';
import { festaAberta, fechaFesta, mudouDeTela } from './festa.js';
import { vigia } from './mais.js';
import { JOGOS } from '../dados/jogos.js';

const TELAS = [
  'Configuracoes',
  'Insignia',
  'Teclado',
  'Grafico',
  'Estrelas',
  'Cena',
  'Entrada',
  'Trilha',
  'Licao',
  'Expert',
  'Descontraido',
  'TeclaNova',
  'PrimeirosPassos',
  'TecladoDetectado',
  'Aventuras',
  'Insignias',
  'Ofensiva',
  'SemFreios',
  ...JOGOS.map(j => j.tela)
];
const onde = document.getElementById('digitaqui');
export function vai(nome, volta) {
  sessao.setItem('digitaqui-volta', volta ? '1' : '0');
  sessao.setItem('digitaqui-nav', Date.now());
  despeja();
  mostra(nome, {}, onde);
  window.scrollTo(0, 0);
  mudouDeTela();
}
// Ao fechar a janela, grava antes de sair
window.__fecha = () => {
  despeja().finally(() => api('fechar'));
};

// Todo link leva a outra tela do próprio programa. Endereço de fora não abre aqui.
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  e.preventDefault();
  if (a.__fica) {
    a.__fica = false;
    return;
  }
  const nome = a.getAttribute('href').slice(1);
  if (TELAS.includes(nome)) vai(nome, /^(Voltar|Sair)/.test(a.getAttribute('aria-label') || a.textContent.trim()));
});
escuta();
vigia();
document.addEventListener('contextmenu', e => {
  if (!/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) e.preventDefault();
});
document.addEventListener('dragstart', e => e.preventDefault());
window.addEventListener(
  'keydown',
  e => {
    // Comemoração aberta: a tecla só fecha o cartaz
    if (festaAberta() && !e.ctrlKey && !e.altKey && !e.metaKey && !/^F\d/.test(e.key)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat && e.key !== 'Tab') fechaFesta();
      return;
    }
    if (e.key === 'F11') {
      e.preventDefault();
      api('telaCheia');
    }
    // F8 liga e desliga o som em qualquer tela
    if (e.key === 'F8') {
      e.preventDefault();
      const b = document.querySelector('.som-b');
      if (b && !e.repeat) b.click();
    }
    // Teclas do navegador que não fazem sentido em um programa
    if (
      e.key === 'F5' ||
      e.key === 'F3' ||
      e.key === 'F7' ||
      ((e.ctrlKey || e.metaKey) && !e.altKey && /^[rpfguojdhw]$/i.test(e.key) && !e.target.isContentEditable) ||
      (e.altKey && /^Arrow(Left|Right)$/.test(e.key))
    )
      e.preventDefault();
  },
  true
);

async function comeca() {
  const [i] = await Promise.all([
    api('inicio'),
    ...TELAS.map(async n => {
      const [m, h] = await Promise.all([
        import(`../telas/${n}.js`),
        fetch(`telas/${n.startsWith('Jogo') ? 'Jogo' : n}.html`).then(r => r.text())
      ]);
      registra(n, m.default, h);
    })
  ]);
  Object.assign(maquina, i);
  if (!maquina.aparencia) maquina.aparencia = { visual: i.fraco ? 'leve' : 'vidro', fraco: i.fraco, auto: true, layout: i.layout };
  await document.fonts.ready;
  vai('Entrada');
}
comeca().catch(e => {
  console.error(e);
  onde.textContent = 'O Digitaqui não conseguiu abrir: ' + e.message;
});
