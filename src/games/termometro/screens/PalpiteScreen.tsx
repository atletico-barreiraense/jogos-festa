import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import Medidor from '../Medidor';
import type { Escala } from '../types';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  pessoa: string;
  time: Time | null;
  escala: Escala;
  tempo: number;
  pausado: boolean;
  aoConfirmar: (palpite: number) => void;
};

// O grupo arrasta o ponteiro até onde acha que a dica cai.
export default function PalpiteScreen({ pessoa, time, escala, tempo, pausado, aoConfirmar }: Props) {
  const [ponteiro, setPonteiro] = useState(50);
  const [restante, setRestante] = useState(tempo);
  const [mexeu, setMexeu] = useState(false);

  usePainel({ time, chamada: `Onde fica a dica de ${pessoa}?`, medidor: { ...escala, ponteiro } });
  useTempoNaTv(tempo ? restante : null);

  function confirmar() {
    tocar('voto');
    vibrar('confirmar');
    aoConfirmar(ponteiro);
  }

  // Cronômetro opcional: quando acaba, vale onde o ponteiro estiver
  useEffect(() => {
    if (!tempo || pausado) return;
    if (restante <= 0) { tocar('tempo'); vibrar('alarme'); aoConfirmar(ponteiro); return; }
    if (restante <= 5) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, pausado]); // eslint-disable-line

  return (
    <div className="tela tela-centro">
      {time && <div className="faixa-time" style={{ background: time.cor }}>Time {time.emoji} {time.nome}</div>}
      <h2>Onde fica a dica de {pessoa}?</h2>
      {tempo > 0 && <p className={`cronometro ${restante <= 10 ? 'acabando' : ''}`} style={{ fontSize: '2.4rem' }}>{restante}s</p>}
      <Medidor escala={escala} ponteiro={ponteiro} aoMover={(v) => { setPonteiro(v); setMexeu(true); }} />
      <p className="sutil">{mexeu ? 'Combinaram? Então é só confirmar!' : '👆 Arraste o ponteiro com o dedo'}</p>
      <Botao cor="verde" className="empurra" onClick={confirmar} data-sem-som>✅ Confirmar</Botao>
    </div>
  );
}
