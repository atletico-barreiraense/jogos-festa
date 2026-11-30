// ============================================================
// Motor de animações do app inteiro.
// Em vez de colocar animação em cada tela, este arquivo "observa" a página
// (MutationObserver) e, quando algo muda, anima a mudança:
//   1. Troca de tela: a velha sai deslizando, a nova entra (com os itens em cascata).
//   2. Seleção: o destaque da opção escolhida viaja até a nova escolha.
//   3. Listas: itens que entram, saem ou trocam de lugar se movem suavemente.
//   4. Janelas somem devagar; números do placar dão um "pulinho" ao mudar.
// Tudo usa a Web Animations API (el.animate), que roda liso no celular.
// Quem pediu "reduzir movimento" no celular não vê nada disso.
// ============================================================

const SUAVE = 'cubic-bezier(.22, 1, .36, 1)';      // desacelera no final, bem macio
const MOLA = 'cubic-bezier(.34, 1.35, .64, 1)';    // passa um tiquinho do ponto e volta

/** Onde a "seleção" desliza: a classe que marca o escolhido e quais itens usam. */
const SELECOES = [
  { classe: 'ativa', itens: '.opcao, .escolha, .abas > button, .grade > button' },
  { classe: 'na-vez', itens: '.vida-jogador' },
];
/** Grupos de itens que se reorganizam com animação. */
const LISTAS = '.lista, .chips-time, .vidas-roda, .grade-jogadores, .opcoes, .escolhas, .lista-proibidas, .grade-jogos, .parceiros';
/** Números que dão um pulinho quando mudam. */
const NUMEROS = '.numero, .pontos, .contador span';
/** Telas com segredo (papel, voto): somem na hora, sem cópia, para ninguém ver de relance. */
const SEGREDOS = '[data-segredo], .carta';
/** O que é uma "tela" inteira. */
const TELAS = '.tela:not(.carregando), .tela-testa';
/** Coisas presas na tela (position: fixed): não podem ser "empurradas" junto com a tela. */
const FIXOS = '.sobreposicao, .tela-testa, .confete, .tela-explosao';

type Ponto = { x: number; y: number; w: number; h: number };

// ---------- Memória do que estava na tela antes da mudança ----------
const posTelas = new WeakMap<Element, Ponto>();
const filhosAntes = new WeakMap<Element, Map<Element, Ponto>>();
let rolagem = 0;

// ---------- Para que lado a navegação foi ----------
let voltandoAte = 0;
function estaVoltando() { return performance.now() < voltandoAte; }
function marcarVolta() { voltandoAte = performance.now() + 800; }

let movimentoReduzido: MediaQueryList | null = null;
const semAnimacao = () => !!movimentoReduzido?.matches;

/** Posição na página sem contar transformações (animações em andamento não atrapalham a medida). */
function posicao(el: Element): Ponto {
  let x = 0, y = 0;
  for (let e = el as HTMLElement | null; e; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft; y += e.offsetTop;
  }
  const h = el as HTMLElement;
  return { x, y, w: h.offsetWidth, h: h.offsetHeight };
}

/** Posição de um item em relação à borda do grupo onde ele está. */
function relativa(filho: Element, pai: Element): Ponto {
  const f = filho as HTMLElement;
  if (f.offsetParent === pai) {
    return { x: f.offsetLeft + pai.clientLeft, y: f.offsetTop + pai.clientTop, w: f.offsetWidth, h: f.offsetHeight };
  }
  const a = posicao(filho), b = posicao(pai);
  return { x: a.x - b.x, y: a.y - b.y, w: a.w, h: a.h };
}

const filhosDe = (pai: Element) => Array.from(pai.children).filter((f) => !f.classList.contains('pilula-sel'));

/** Guarda onde cada coisa está agora (para comparar na próxima mudança). */
function memorizar(raiz: Element) {
  raiz.querySelectorAll(TELAS).forEach((t) => posTelas.set(t, posicao(t)));
  raiz.querySelectorAll(LISTAS).forEach((lista) => {
    const mapa = new Map<Element, Ponto>();
    for (const f of filhosDe(lista)) mapa.set(f, relativa(f, lista));
    filhosAntes.set(lista, mapa);
  });
}

// ============================================================
// 1. Troca de tela
// ============================================================
function entrarTela(tela: HTMLElement) {
  const voltando = estaVoltando();
  const temFixo = tela.matches(FIXOS) || !!tela.querySelector(FIXOS);
  const lado = voltando ? -28 : 28;
  tela.animate(
    temFixo
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: `translateX(${lado}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 380, easing: SUAVE },
  );
  if (temFixo) return;
  // Os itens da tela chegam um pouquinho um depois do outro (cascata)
  filhosDe(tela).slice(0, 10).forEach((filho, i) => {
    if (filho.matches(FIXOS) || filho.querySelector(FIXOS)) return;
    filho.animate(
      [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, delay: 40 + i * 35, easing: SUAVE, fill: 'backwards' },
    );
  });
}

/**
 * Cascata dos itens da tela atual (usada no fim da abertura do app).
 * Quem tiver "fixo" (ex.: a linha da logo, onde o vidro da abertura vai pousar) não se mexe.
 */
export function cascataDaTelaAtual(fixo?: Element | null) {
  if (semAnimacao()) return;
  const tela = document.querySelector<HTMLElement>('#root .tela');
  if (!tela) return;
  filhosDe(tela).slice(0, 10).forEach((filho, i) => {
    if (fixo && filho.contains(fixo)) return;
    if (filho.matches(FIXOS) || filho.querySelector(FIXOS)) return;
    filho.animate(
      [{ opacity: 0, transform: 'translateY(22px) scale(.97)' }, { opacity: 1, transform: 'none' }],
      { duration: 520, delay: 80 + i * 45, easing: SUAVE, fill: 'backwards' },
    );
  });
}

// ---------- Palco das cópias ----------
// As cópias do que saiu da tela ficam num "palco" isolado (shadow DOM fechado):
// são só enfeite, então nada na página (nem leitores de tela, nem os testes) as encontra.
let palco: ShadowRoot | null = null;
function obterPalco(): ShadowRoot {
  if (palco) return palco;
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:55;';
  document.body.appendChild(host);
  palco = host.attachShadow({ mode: 'closed' });
  // O palco recebe uma cópia dos estilos do app (para as cópias ficarem iguais ao original)
  try {
    const css = Array.from(document.styleSheets).map((folha) => {
      try { return Array.from(folha.cssRules).map((r) => r.cssText).join('\n'); } catch { return ''; }
    }).join('\n');
    const folha = new CSSStyleSheet();
    folha.replaceSync(css);
    palco.adoptedStyleSheets = [folha];
  } catch {
    document.querySelectorAll('style, link[rel="stylesheet"]').forEach((n) => palco!.appendChild(n.cloneNode(true)));
  }
  return palco;
}

/** Leva o que saiu da tela para o palco, onde ele desaparece animado (não dá para tocar). */
function fantasma(el: HTMLElement) {
  el.classList.add('fantasma-saida');
  obterPalco().appendChild(el);
  return el;
}

function sairTela(tela: HTMLElement) {
  const antes = posTelas.get(tela);
  if (!antes || tela.matches(SEGREDOS) || tela.querySelector(SEGREDOS)) return;
  // Janelas abertas saem separadas (elas ficam presas na tela, não na página)
  tela.querySelectorAll<HTMLElement>('.sobreposicao').forEach((j) => sairJanela(j));
  tela.querySelectorAll('.confete').forEach((c) => c.remove());
  const fixo = tela.matches('.tela-testa');
  if (!fixo) {
    Object.assign(tela.style, {
      position: 'fixed', margin: '0', zIndex: '45',
      top: `${antes.y - rolagem}px`, left: `${antes.x}px`, width: `${antes.w}px`, height: `${antes.h}px`,
    });
  }
  const lado = estaVoltando() ? 40 : -40;
  const a = fantasma(tela).animate(
    fixo
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${lado}px) scale(.97)` }],
    { duration: 240, easing: 'ease-in', fill: 'forwards' },
  );
  a.onfinish = () => tela.remove();
}

function sairJanela(sobre: HTMLElement) {
  const janela = sobre.querySelector<HTMLElement>('.janela');
  fantasma(sobre);
  sobre.style.zIndex = '60';
  const a = sobre.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
  janela?.animate(
    [{ transform: 'none' }, { transform: 'translateY(16px) scale(.94)' }],
    { duration: 220, easing: 'ease-in', fill: 'forwards' },
  );
  a.onfinish = () => sobre.remove();
}

// ============================================================
// 2. Seleção que desliza até a nova escolha
// ============================================================
function deslizarSelecao(pai: HTMLElement, de: HTMLElement, para: HTMLElement, classe: string) {
  // Se já havia uma pílula andando neste grupo, a nova sai de onde ela está agora
  const velha = pai.querySelector<HTMLElement>(':scope > .pilula-sel');
  let inicio: { left: number; top: number; width: number; height: number };
  const origem = relativa(de, pai);
  if (velha) {
    const cs = getComputedStyle(velha);
    inicio = { left: parseFloat(cs.left), top: parseFloat(cs.top), width: parseFloat(cs.width), height: parseFloat(cs.height) };
    velha.getAnimations().forEach((a) => a.cancel());
    velha.remove();
  } else {
    inicio = { left: origem.x - pai.clientLeft, top: origem.y - pai.clientTop, width: origem.w, height: origem.h };
  }
  const destino = relativa(para, pai);
  const fim = { left: destino.x - pai.clientLeft, top: destino.y - pai.clientTop, width: destino.w, height: destino.h };

  // A pílula é uma "lente de vidro" (o visual dela fica no CSS, em .pilula-sel)
  const pilula = document.createElement('div');
  pilula.className = 'pilula-sel';
  pilula.setAttribute('aria-hidden', 'true');
  Object.assign(pilula.style, {
    borderRadius: getComputedStyle(para).borderRadius,
    left: `${fim.left}px`, top: `${fim.top}px`, width: `${fim.width}px`, height: `${fim.height}px`,
  });
  // O grupo precisa ser "posicionado" para a pílula andar dentro dele
  if (getComputedStyle(pai).position === 'static') pai.style.position = 'relative';
  pai.classList.add('grupo-deslizando', `deslizando-${classe}`);
  pai.appendChild(pilula);

  const px = (v: number) => `${v}px`;
  const a = pilula.animate(
    [
      { left: px(inicio.left), top: px(inicio.top), width: px(inicio.width), height: px(inicio.height) },
      { left: px(fim.left), top: px(fim.top), width: px(fim.width), height: px(fim.height) },
    ],
    { duration: 420, easing: MOLA },
  );
  a.onfinish = () => {
    pilula.remove();
    if (!pai.querySelector(':scope > .pilula-sel')) pai.classList.remove('grupo-deslizando', `deslizando-${classe}`);
  };
}

/** Um "toque" de confirmação quando algo é marcado sem ter outro desmarcado (ex.: escolha múltipla). */
function pulinho(el: Element, escala = 1.06) {
  el.animate([{ transform: 'scale(1)' }, { transform: `scale(${escala})`, offset: 0.4 }, { transform: 'scale(1)' }], {
    duration: 360, easing: SUAVE,
  });
}

// ============================================================
// 3. Listas: quem mudou de lugar desliza; quem chegou aparece; quem saiu some
// ============================================================
function animarLista(lista: Element, antes: Map<Element, Ponto>) {
  const agora = filhosDe(lista);
  let novos = 0;
  for (const filho of agora) {
    const velho = antes.get(filho);
    const atual = relativa(filho, lista);
    if (!velho) {
      filho.animate(
        [{ opacity: 0, transform: 'translateY(10px) scale(.92)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, delay: Math.min(novos++, 8) * 30, easing: MOLA, fill: 'backwards' },
      );
      continue;
    }
    let dx = velho.x - atual.x, dy = velho.y - atual.y;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue;
    // Se já estava deslizando, continua de onde está (sem pulo)
    const correndo = filho.getAnimations().filter((a) => a.id === 'flip');
    if (correndo.length) {
      const t = getComputedStyle(filho).transform;
      const m = new DOMMatrixReadOnly(t === 'none' ? undefined : t);
      dx += m.m41; dy += m.m42;
      correndo.forEach((a) => a.cancel());
    }
    const anim = filho.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 460, easing: SUAVE },
    );
    anim.id = 'flip';
  }
  // Quem saiu da lista: uma cópia some no lugar onde estava
  const caixa = lista.getBoundingClientRect();
  for (const [filho, p] of antes) {
    if (filho.isConnected) continue;
    const embrulho = document.createElement('div');
    embrulho.className = (lista as HTMLElement).className;
    Object.assign(embrulho.style, {
      position: 'fixed', left: `${caixa.left + p.x}px`, top: `${caixa.top + p.y}px`,
      width: `${p.w}px`, height: `${p.h}px`, margin: '0', padding: '0', display: 'block', zIndex: '40',
    });
    (filho as HTMLElement).style.width = '100%';
    (filho as HTMLElement).style.height = '100%';
    embrulho.appendChild(filho);
    const a = fantasma(embrulho).animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.85)' }],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    );
    a.onfinish = () => embrulho.remove();
  }
}

// ============================================================
// O observador: recebe as mudanças em lote e decide o que animar
// ============================================================
function aoMudar(raiz: Element, registros: MutationRecord[]) {
  if (semAnimacao()) { memorizar(raiz); return; }

  const telasNovas = new Set<HTMLElement>();
  const telasSaindo = new Set<HTMLElement>();
  const janelasSaindo = new Set<HTMLElement>();
  const ganhou = new Map<HTMLElement, string>();   // item → classe de seleção que ganhou
  const perdeu = new Map<HTMLElement, string>();
  const numeros = new Set<Element>();

  for (const r of registros) {
    if (r.type === 'childList') {
      r.addedNodes.forEach((n) => { if (n instanceof HTMLElement && n.matches(TELAS)) telasNovas.add(n); });
      r.removedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement) || n.isConnected) return;
        if (n.matches(TELAS)) telasSaindo.add(n);
        else if (n.matches('.sobreposicao')) janelasSaindo.add(n);
      });
    }
    if (r.type === 'attributes' && r.target instanceof HTMLElement) {
      const el = r.target, antes = r.oldValue ?? '';
      for (const { classe, itens } of SELECOES) {
        const tinha = new RegExp(`(^|\\s)${classe}(\\s|$)`).test(antes);
        const tem = el.classList.contains(classe);
        if (tinha === tem || !el.matches(itens)) continue;
        (tem ? ganhou : perdeu).set(el, classe);
      }
    }
    const alvo = r.type === 'characterData' ? r.target.parentElement : r.target instanceof Element ? r.target : null;
    const numero = alvo?.closest(NUMEROS);
    if (numero && r.type !== 'attributes') numeros.add(numero);
  }

  const dentroDeTelaNova = (el: Element) => [...telasNovas].some((t) => t.contains(el));

  telasNovas.forEach((t) => { if (t.isConnected) entrarTela(t); });
  telasSaindo.forEach((t) => sairTela(t));
  janelasSaindo.forEach((j) => sairJanela(j));

  for (const [para, classe] of ganhou) {
    if (!para.isConnected || dentroDeTelaNova(para)) continue;
    const pai = para.parentElement;
    const de = [...perdeu].find(([el, c]) => c === classe && el.parentElement === pai)?.[0];
    if (pai && de) deslizarSelecao(pai, de, para, classe);
    else pulinho(para);
  }

  numeros.forEach((n) => { if (n.isConnected && !dentroDeTelaNova(n)) pulinho(n, 1.3); });

  raiz.querySelectorAll(LISTAS).forEach((lista) => {
    const antes = filhosAntes.get(lista);
    if (antes && !dentroDeTelaNova(lista)) animarLista(lista, antes);
  });

  memorizar(raiz);
}

/** Liga o motor de animações. Chamado uma vez, ao abrir o app. */
export function iniciarAnimacoes(raiz: HTMLElement | null) {
  if (!raiz || typeof MutationObserver === 'undefined' || !('animate' in Element.prototype)) return;
  movimentoReduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null;
  document.documentElement.classList.add('com-animacoes');

  rolagem = window.scrollY;
  window.addEventListener('scroll', () => { rolagem = window.scrollY; }, { passive: true });
  window.addEventListener('resize', () => memorizar(raiz));
  document.fonts?.ready.then(() => memorizar(raiz)).catch(() => {});

  // Tocou em "Voltar" (ou no voltar do celular)? A próxima tela entra pelo outro lado.
  document.addEventListener('click', (e) => {
    const botao = (e.target as HTMLElement).closest('button');
    if (!botao) return;
    if (botao.matches('[aria-label="Voltar"]') || /^\s*(←|Voltar|Sair|Sim, sair|Início)/.test(botao.textContent ?? '')) marcarVolta();
  }, true);
  window.addEventListener('popstate', marcarVolta);

  new MutationObserver((registros) => aoMudar(raiz, registros)).observe(raiz, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ['class'], attributeOldValue: true,
  });
  memorizar(raiz);
}
