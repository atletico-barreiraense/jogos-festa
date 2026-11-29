import { useMemo } from 'react';

const CORES = ['#ffd23f', '#2ec4b6', '#ff8c42', '#ef476f', '#ffffff', '#7bdff2'];

// Chuva de confete para comemorar. Cada pedacinho tem posição, cor,
// atraso e velocidade sorteados; a animação "cair" está no CSS.
export default function Confete({ quantidade = 90 }: { quantidade?: number }) {
  const pedacos = useMemo(
    () =>
      Array.from({ length: quantidade }, (_, i) => ({
        left: Math.random() * 100,
        cor: CORES[i % CORES.length],
        atraso: Math.random() * 0.8,
        duracao: 2.2 + Math.random() * 1.8,
        giro: Math.random() * 360,
      })),
    [quantidade],
  );

  return (
    <div className="confete" aria-hidden>
      {pedacos.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.cor,
            animationDelay: `${p.atraso}s`,
            animationDuration: `${p.duracao}s`,
            rotate: `${p.giro}deg`,
          }}
        />
      ))}
    </div>
  );
}
