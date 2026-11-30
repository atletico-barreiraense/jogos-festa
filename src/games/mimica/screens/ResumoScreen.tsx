import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import { vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import type { Jogada, PontosTimes } from '../types';
import PlacarTimes from '../../../components/PlacarTimes';

type Props = {
  time: Time;
  ator: string;
  jogadas: Jogada[];
  times: Time[];
  pontos: PontosTimes;
  textoContinuar: string;
  aoContinuar: () => void;
};

// Fim da vez: quantos pontos o time fez e o placar.
export default function ResumoScreen({ time, ator, jogadas, times, pontos, textoContinuar, aoContinuar }: Props) {
  const acertos = jogadas.filter((j) => j.acertou).length;
  useEffect(() => { const id = setTimeout(() => vibrar(acertos > 0 ? 'pegou' : 'errou'), 900); return () => clearTimeout(id); }, []); // eslint-disable-line

  return (
    <div className="tela">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="emoji-grande aparecer">⏰</div>
        <h1>Tempo!</h1>
        <div className="faixa-time" style={{ background: time.cor }}>
          Time {time.emoji} {time.nome}: +{acertos} {acertos === 1 ? 'ponto' : 'pontos'}
        </div>
        <p className="sutil">Mímica de {ator}</p>
      </div>

      <ul className="lista">
        {jogadas.map((j, i) => (
          <li key={i} style={{ opacity: j.acertou ? 1 : 0.75 }}>
            <span>{j.acertou ? '✅' : j.tempo ? '⏰' : '⏭️'}</span>
            <span className="nome">{j.carta.palavra}</span>
            <small>{j.carta.icone}</small>
          </li>
        ))}
      </ul>

      <h2>🏆 Placar</h2>
      <PlacarTimes times={times} pontos={pontos} />

      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
