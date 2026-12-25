// ============================================================
// Detector de "celular jogado".
// Em queda livre (voando pelo ar), o sensor de movimento mede quase zero:
// a gravidade "some". Parado ou passando de mão em mão, ele mede ~9,8 m/s².
// ============================================================
import { useEffect, useRef } from 'react';

export const LIMITE_QUEDA = 3;      // m/s²: abaixo disso, o celular não sente a gravidade
export const TEMPO_QUEDA_MS = 130;  // por pelo menos esse tempo (um voo curto já passa disso)

export function estaEmQuedaLivre(forca: number, msAbaixoDoLimite: number): boolean {
  return forca < LIMITE_QUEDA && msAbaixoDoLimite >= TEMPO_QUEDA_MS;
}

/**
 * No iPhone, o navegador pede permissão para ler o sensor de movimento.
 * Precisa ser chamado a partir de um toque (ex.: no botão "Começar").
 */
export async function pedirPermissaoMovimento(): Promise<void> {
  type Sensor = { requestPermission?: () => Promise<string> } | undefined;
  const w = window as unknown as { DeviceMotionEvent?: Sensor; DeviceOrientationEvent?: Sensor };
  // Os dois pedidos saem no mesmo toque (o iPhone mostra uma pergunta só)
  await Promise.allSettled([w.DeviceMotionEvent, w.DeviceOrientationEvent].map(async (s) => s?.requestPermission?.()));
  // Sem permissão: o detector simplesmente não funciona
}

/** Chama "aoDetectar" quando o celular for jogado (enquanto "ativo" for true). */
export function useDeteccaoQueda(ativo: boolean, aoDetectar: () => void) {
  const callback = useRef(aoDetectar);
  callback.current = aoDetectar;

  useEffect(() => {
    if (!ativo) return;
    let abaixoDesde: number | null = null;
    let disparou = false;

    const aoMover = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x === null || a.y === null || a.z === null) return;
      const forca = Math.hypot(a.x, a.y, a.z);
      const agora = performance.now();
      if (forca < LIMITE_QUEDA) abaixoDesde ??= agora;
      else abaixoDesde = null;
      if (!disparou && abaixoDesde !== null && estaEmQuedaLivre(forca, agora - abaixoDesde)) {
        disparou = true; // só uma vez por vez de jogar
        callback.current();
      }
    };

    window.addEventListener('devicemotion', aoMover);
    return () => window.removeEventListener('devicemotion', aoMover);
  }, [ativo]);
}
