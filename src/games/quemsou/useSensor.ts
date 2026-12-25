import { useEffect, useRef, useState } from 'react';
import { anguloTexto, lerGesto, sinalDaGravidade, type Gesto } from './logic';

/** Palpite inicial, até o próprio aparelho confirmar (o iPad também se apresenta como "Mac"). */
const ehIphoneOuIpad = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Quanto o navegador já girou a tela (iPhones antigos só têm o window.orientation). */
const anguloDaTela = () => screen.orientation?.angle ?? (window as { orientation?: number }).orientation ?? 0;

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
    let sinal = ehIphoneOuIpad() ? -1 : 1;
    let inclinacao: { beta: number; gama: number } | null = null;
    let armado = false; // só começa a contar depois que o celular estiver na posição de jogo

    const aoInclinar = (e: DeviceOrientationEvent) => {
      inclinacao = e.beta === null || e.gamma === null ? null : { beta: e.beta, gama: e.gamma };
    };

    const aoMover = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a || a.x === null || a.y === null || a.z === null) return;

      if (inclinacao) sinal = sinalDaGravidade(a.x, a.y, a.z, inclinacao.beta, inclinacao.gama) ?? sinal;
      const x = a.x * sinal, y = a.y * sinal, z = a.z * sinal;

      const leitura = lerGesto(z, armado);
      armado = leitura.armado;
      if (leitura.gesto) callback.current(leitura.gesto);

      // Só gira o texto quando o celular está bem "em pé" (não deitado na mesa)
      if (Math.hypot(x, y) > 5) {
        setAngulo(anguloTexto(x, y, anguloDaTela()));
      }
    };

    window.addEventListener('deviceorientation', aoInclinar);
    window.addEventListener('devicemotion', aoMover);
    return () => {
      window.removeEventListener('deviceorientation', aoInclinar);
      window.removeEventListener('devicemotion', aoMover);
    };
  }, [ativo]);

  return angulo;
}
