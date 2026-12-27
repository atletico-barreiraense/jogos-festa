// ============================================================
// 🍎 iPhone e iPad: não existe botão de instalar, então o app ensina o caminho.
// ============================================================

/** É um iPhone ou iPad? (O iPad se apresenta como um Mac, mas tem tela de toque.) */
export function ehIphone(agente: string, plataforma: string, toques: number): boolean {
  return /iPhone|iPad|iPod/.test(agente) || (plataforma === 'MacIntel' && toques > 1);
}

/** Navegador de dentro de outro app (Instagram, Facebook…): lá não dá para instalar. */
export const navegadorDeOutroApp = (agente: string) => /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|Twitter/i.test(agente);

/** Mostrar a dica? Só no iPhone e só se o app ainda não estiver instalado. */
export function podeInstalarNoIphone(): boolean {
  const instalado = (navigator as Navigator & { standalone?: boolean }).standalone === true
    || window.matchMedia('(display-mode: standalone)').matches;
  return !instalado && ehIphone(navigator.userAgent, navigator.platform, navigator.maxTouchPoints);
}
