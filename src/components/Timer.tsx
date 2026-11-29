import { useEffect, useState } from 'react';

type Props = {
  segundos: number;
  // Para reiniciar o cronômetro, o componente "pai" muda a key: <Timer key={...} />
};

// Cronômetro regressivo com pausa. Vibra quando o tempo acaba (se o celular deixar).
export default function Timer({ segundos }: Props) {
  const [restante, setRestante] = useState(segundos);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado || restante <= 0) return;
    // Daqui a 1 segundo, tira 1 do tempo. O React roda isso de novo a cada mudança.
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id); // limpa o "despertador" se a tela mudar antes
  }, [restante, pausado]);

  useEffect(() => {
    if (restante === 0) navigator.vibrate?.([300, 100, 300]);
  }, [restante]);

  const min = Math.floor(restante / 60);
  const seg = String(restante % 60).padStart(2, '0');

  if (restante <= 0) {
    return <p className="cronometro acabando">⏰ Tempo!</p>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <p className={`cronometro ${restante <= 5 ? 'acabando' : ''}`}>{min}:{seg}</p>
      <button className="opcao" style={{ flex: 'none', minWidth: 140 }} onClick={() => setPausado(!pausado)}>
        {pausado ? '▶️ Continuar' : '⏸️ Pausar'}
      </button>
    </div>
  );
}
