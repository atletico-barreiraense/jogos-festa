// ============================================================
// Abertura do app (vidro líquido).
// O desenho e a primeira parte da animação ficam no index.html, para aparecer
// no primeiro instante. Aqui fica a SAÍDA: quando o app já carregou e a abertura
// já teve tempo de ser vista, o vidro da logo voa até a logo do topo da tela
// inicial, o fundo some e os cartões entram em cascata.
// Tocar na tela pula a abertura.
// ============================================================
import { cascataDaTelaAtual } from './animacoes';

const TEMPO_MINIMO = 1650;  // ms desde que a página começou a abrir (dá para ver tudo)
const TEMPO_MAXIMO = 6000;  // se algo travar, a abertura sai mesmo assim
const SUAVE = 'cubic-bezier(.65, 0, .35, 1)';

export function iniciarAbertura() {
  const abertura = document.getElementById('abertura');
  if (!abertura) return;
  const reduzido = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let saiu = false;

  const appPronto = () => !!document.querySelector('#root .tela, #root .tela-testa');

  function sair(pulou: boolean) {
    if (saiu) return;
    saiu = true;
    abertura!.style.pointerEvents = 'none';
    const fim = () => abertura!.remove();
    if (reduzido || !('animate' in abertura!)) {
      const a = abertura!.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      if (a) a.onfinish = fim; else fim();
      return;
    }

    const duracao = pulou ? 420 : 720;
    const alvo = document.querySelector<HTMLElement>('#root .logo-app');
    const voo = abertura!.querySelector<HTMLElement>('.ab-voo');
    const fundo = abertura!.querySelector<HTMLElement>('.ab-fundo');
    const sumir = abertura!.querySelectorAll<HTMLElement>('.ab-textos, .ab-confetes');

    // Textos e confetes saem primeiro
    sumir.forEach((el) => el.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-12px) scale(.96)' }],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    ));
    // O fundo da abertura vai sumindo e revela o app
    fundo?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duracao * 0.85, delay: duracao * 0.15, easing: 'ease-in-out', fill: 'forwards' });
    cascataDaTelaAtual(alvo);

    const r2 = alvo?.getBoundingClientRect();
    if (voo && alvo && r2 && r2.width > 0 && r2.bottom > 0) {
      // O vidro voa e encolhe até o lugar da logo do topo
      const r1 = voo.getBoundingClientRect();
      const dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2);
      const dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2);
      const escala = r2.width / r1.width;
      alvo.style.visibility = 'hidden';
      const a = voo.animate(
        [
          { transform: 'none' },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.45}px) scale(${(1 + escala) / 2}) rotate(-6deg)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(${escala})` },
        ],
        { duration: duracao, easing: SUAVE, fill: 'forwards' },
      );
      a.onfinish = () => { alvo.style.visibility = ''; fim(); };
    } else {
      // Sem logo na tela (ex.: abriu direto em outra tela): o vidro só cresce e some
      const a = voo?.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 400, easing: 'ease-in', fill: 'forwards' });
      if (a) a.onfinish = fim; else setTimeout(fim, duracao);
    }
  }

  abertura.addEventListener('pointerdown', () => { if (appPronto()) sair(true); });

  // Espera o tempo mínimo e o app estar pronto (o que demorar mais)
  const conferir = () => {
    if (saiu) return;
    if (appPronto() || performance.now() > TEMPO_MAXIMO) sair(false);
    else requestAnimationFrame(conferir);
  };
  setTimeout(conferir, Math.max(0, (reduzido ? 300 : TEMPO_MINIMO) - performance.now()));
}
