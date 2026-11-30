import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import PlacarTimes from '../../../components/PlacarTimes';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import Medidor from '../Medidor';
import type { Jogada } from '../types';

type Props = {
  jogada: Jogada;
  times: Time[] | null;     // modo times
  pontosTimes: number[];
  totalJuntos: number;      // modo todos juntos
  textoContinuar: string;
  aoContinuar: () => void;
};

const FRASES: Record<number, string> = { 4: '🎯 Na mosca!', 3: '🔥 Muito perto!', 2: '👍 Quase!', 0: '🙈 Longe…' };

// O alvo aparece por baixo do ponteiro, e os pontos da rodada.
export default function RevelacaoScreen({ jogada, times, pontosTimes, totalJuntos, textoContinuar, aoContinuar }: Props) {
  useEffect(() => {
    if (jogada.pontos === 4) { tocar('vitoria'); vibrar('vitoria'); }
    else if (jogada.pontos > 0) { tocar('acerto'); vibrar('pegou'); }
    else { tocar('derrota'); vibrar('errou'); }
  }, []); // eslint-disable-line

  return (
    <div className="tela tela-centro">
      {jogada.pontos === 4 && <Confete quantidade={70} />}
      <p className="sutil">Dica de {jogada.quemDeuDica}</p>
      <Medidor escala={jogada.escala} alvo={jogada.alvo} ponteiro={jogada.palpite} revelando />
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <h1>{FRASES[jogada.pontos]}</h1>
        <p className="pontos-rodada">+{jogada.pontos} {jogada.pontos === 1 ? 'ponto' : 'pontos'}</p>
      </div>
      {times ? (
        <PlacarTimes times={times} pontos={pontosTimes} />
      ) : (
        <p className="cartao">Total do grupo: <strong className="numero">{totalJuntos}</strong> pontos</p>
      )}
      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
