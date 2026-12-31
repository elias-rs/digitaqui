// "Tem mais aqui embaixo": aparece quando parte da tela está fora da janela e some no fim.
let bolha = null,
  alvo = null;
const rola = () => {
  // A camada de cima manda: configurações ou resultado por cima da tela
  const c = document.querySelector('.config') || document.querySelector('.fim-tela');
  return c && c.scrollHeight > c.clientHeight + 4 ? c : c ? null : document.querySelector('.arena') ? null : document.scrollingElement;
};
const falta = e => (e ? e.scrollHeight - e.scrollTop - e.clientHeight : 0);
function confere() {
  const app = document.querySelector('#digitaqui .app');
  if (!app) return;
  if (!bolha) {
    bolha = document.createElement('button');
    bolha.type = 'button';
    bolha.tabIndex = -1;
    bolha.innerHTML =
      '<span>Mais abaixo</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v13M6 12.500l6 6 6-6"></path></svg>';
    bolha.onmousedown = e => e.preventDefault();
    bolha.onclick = () => alvo && alvo.scrollBy({ top: alvo.clientHeight * 0.75, behavior: 'smooth' });
    document.body.appendChild(bolha);
  }
  alvo = rola();
  const tem = falta(alvo) > 56;
  // Enquanto a pessoa digita, só a seta, para não tirar a atenção
  const quieta = /^(TEXTAREA|INPUT)$/.test((document.activeElement || {}).tagName) || !!document.querySelector('.edita');
  bolha.className =
    'app mais ' + [...app.classList].filter(c => /^(v-|t-|doce)/.test(c)).join(' ') + (tem ? ' tem' : '') + (quieta ? ' quieta' : '');
  bolha.setAttribute('style', app.getAttribute('style') || '');
  bolha.setAttribute('aria-hidden', String(!tem));
}
let pedido = 0;
const marca = () => {
  if (!pedido)
    pedido = requestAnimationFrame(() => {
      pedido = 0;
      confere();
    });
};
export function vigia() {
  document.addEventListener('scroll', marca, true);
  window.addEventListener('resize', marca);
  setInterval(marca, 700);
}
