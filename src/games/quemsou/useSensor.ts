import { useEffect, useRef, useState } from 'react';
import { anguloTexto, lerGesto, type Gesto } from './logic';

/**
 * Lê o sensor de movimento enquanto "ativo":
 * - avisa quando a pessoa abaixa (acertou) ou levanta (passou) a cabeça;
 * - devolve o ângulo para girar o texto e deixá-lo "em pé".
 */
export function useSensorTesta(ativo: boolean, aoGesto: (g: Exclude<Gesto, null>) => void) {
  const [angulo, setAngulo] = useState(0);
  const callback = useRef(aoGesto);
  callback.current = aoGesto;

  useEffect(() => {
    if (!ativo) return;
    let armado = false; // só começa a contar depois que o celular estiver na posição de jogo

    const aoMover = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x === null || a.y === null || a.z === null) return;

      const leitura = lerGesto(a.z, armado);
      armado = leitura.armado;
      if (leitura.gesto) callback.current(leitura.gesto);

      // Só gira o texto quando o celular está bem "em pé" (não deitado na mesa)
      if (Math.hypot(a.x, a.y) > 5) {
        const anguloTela = screen.orientation?.angle ?? 0;
        setAngulo(anguloTexto(a.x, a.y, anguloTela));
      }
    };

    window.addEventListener('devicemotion', aoMover);
    return () => window.removeEventListener('devicemotion', aoMover);
  }, [ativo]);

  return angulo;
}
