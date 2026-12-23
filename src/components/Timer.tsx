import { useEffect, useState } from 'react';
import { tocar, vibrar } from '../lib/sons';
import { useTempoNaTv } from '../lib/usePainel';

type Props = {
  segundos: number;
  pausadoDeFora?: boolean; // ex.: menu de pausa aberto
  // Para reiniciar o cronômetro, o componente "pai" muda a key: <Timer key={...} />
};

// Cronômetro regressivo com pausa. Vibra quando o tempo acaba (se o celular deixar).
export default function Timer({ segundos, pausadoDeFora = false }: Props) {
  const [restante, setRestante] = useState(segundos);
  const [pausado, setPausado] = useState(false);

  const parado = pausado || pausadoDeFora;
  useTempoNaTv(restante);

  useEffect(() => {
    if (parado || restante <= 0) return;
    // Daqui a 1 segundo, tira 1 do tempo. O React roda isso de novo a cada mudança.
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id); // limpa o "despertador" se a tela mudar antes
  }, [restante, parado]);

  // Tique-taque nos últimos 5 segundos; alarme e vibração no fim.
  useEffect(() => {
    if (restante === 0) {
      tocar('tempo');
      vibrar('alarme');
    } else if (restante <= 5 && restante < segundos && !pausado) {
      tocar('tique');
      vibrar('tique');
    }
  }, [restante]); // eslint-disable-line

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
