// ============================================================
// ⌨️ Teclado e controle (DeX, computador e TV).
//   Setas = andam pelos botões · Enter = escolhe · Esc = voltar
// O contorno amarelo do item escolhido fica no global.css (:focus-visible).
// Quem joga tocando na tela não percebe nada disto.
// ============================================================
import { voltarAgora } from './voltar';
import { vizinho, type Caixa, type Direcao } from './vizinho';

const SETAS: Record<string, Direcao> = { ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esquerda', ArrowRight: 'direita' };
const ALCANCAVEIS = 'button:not(:disabled), input:not(:disabled), textarea, select, a[href], [tabindex="0"]';
/** O botão mais provável de cada tela: é onde a escolha começa. */
const PRINCIPAIS = '.grade-jogos .cartao-mini, .rodape-fixo .botao:not(:disabled), .botao.verde:not(:disabled)';

let usandoTeclado = false; // a última coisa que a pessoa usou foi o teclado?

const caixa = (el: Element): Caixa => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
const visivel = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
const naJanela = (el: Element) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; };

/** Com uma janela aberta, as setas só andam dentro dela. */
function area(): Element {
  const janelas = document.querySelectorAll('#root .sobreposicao');
  return janelas[janelas.length - 1] ?? document.querySelector('#root .tela-testa') ?? document.getElementById('root') ?? document.body;
}

function focado(): HTMLElement | null {
  const el = document.activeElement;
  if (!(el instanceof HTMLElement) || el === document.body || el.matches(':disabled') || !area().contains(el)) return null;
  return el;
}

function focarPrincipal() {
  const onde = area();
  const itens = Array.from(onde.querySelectorAll<HTMLElement>(ALCANCAVEIS)).filter((el) => visivel(el) && naJanela(el));
  const alvo = itens.find((el) => el.matches(PRINCIPAIS)) ?? itens.find((el) => !el.closest('.topo')) ?? itens[0];
  alvo?.focus({ preventScroll: true });
}

function rolar(direcao: Direcao) {
  const passo = window.innerHeight * 0.6 * (direcao === 'baixo' ? 1 : direcao === 'cima' ? -1 : 0);
  if (passo) (area().querySelector('.janela') ?? window).scrollBy({ top: passo, behavior: 'smooth' });
}

function andar(direcao: Direcao) {
  const atual = focado();
  if (!atual) { focarPrincipal(); return; }
  const itens = Array.from(area().querySelectorAll<HTMLElement>(ALCANCAVEIS)).filter((el) => el !== atual && visivel(el));
  const alvo = itens[vizinho(caixa(atual), itens.map(caixa), direcao)];
  // O próximo está longe (há um texto comprido no caminho)? Primeiro rola, para dar para ler.
  const r = alvo?.getBoundingClientRect();
  const longe = r && (r.top > window.innerHeight * 1.5 || r.bottom < -window.innerHeight * 0.5);
  if (!alvo || longe) { rolar(direcao); return; }
  alvo.focus({ preventScroll: true });
  alvo.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

function aoApertar(e: KeyboardEvent) {
  usandoTeclado = true;
  if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
  const alvo = e.target as HTMLElement;
  const escrevendo = alvo.matches('textarea, input:not([type="checkbox"]):not([type="radio"])');

  if (e.key === 'Escape') {
    e.preventDefault();
    if (escrevendo) alvo.blur(); else voltarAgora();
    return;
  }
  if (e.key === 'Enter') {
    if (!focado()) { e.preventDefault(); focarPrincipal(); }        // o 1º Enter só mostra onde está a escolha
    else if (alvo.matches('li.clicavel')) { e.preventDefault(); if (!e.repeat) alvo.click(); } // linha de lista que abre algo
    else if (e.repeat && !escrevendo) e.preventDefault();            // segurar o Enter não aperta várias vezes
    return;
  }
  const direcao = SETAS[e.key];
  if (!direcao) return;
  // Escrevendo: as setas dos lados andam pelas letras (e, no texto de várias linhas, todas elas)
  if (escrevendo && (alvo.matches('textarea') || direcao === 'esquerda' || direcao === 'direita')) return;
  e.preventDefault();
  andar(direcao);
}

/** Liga o teclado. Chamado uma vez, ao abrir o app. */
export function iniciarTeclado(raiz: HTMLElement | null) {
  if (!raiz) return;
  document.addEventListener('keydown', aoApertar);
  document.addEventListener('pointerdown', () => { usandoTeclado = false; }, true);
  // Trocou de tela e o botão escolhido sumiu? A escolha vai para o botão principal da tela nova.
  let id = 0;
  new MutationObserver(() => {
    if (!usandoTeclado) return;
    clearTimeout(id);
    id = window.setTimeout(() => { if (usandoTeclado && !focado()) focarPrincipal(); }, 80);
  }).observe(raiz, { childList: true, subtree: true });
}
