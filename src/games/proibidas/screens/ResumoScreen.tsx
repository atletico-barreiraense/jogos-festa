import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import PlacarTimes from '../../../components/PlacarTimes';
import { vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import { pontosDaVez } from '../logic';
import type { ConfigProibidas, JogadaProibida } from '../types';

type Props = {
  time: Time;
  explicador: string;
  jogadas: JogadaProibida[];
  config: ConfigProibidas;
  times: Time[];
  pontos: number[];
  textoContinuar: string;
  aoContinuar: () => void;
};

const ICONE = { acertou: '✅', pulou: '⏭️', proibida: '🚨', tempo: '⏰' };

// Fim da vez: quantos pontos o time fez e o placar.
export default function ResumoScreen({ time, explicador, jogadas, config, times, pontos, textoContinuar, aoContinuar }: Props) {
  const pontosVez = pontosDaVez(jogadas, config);
  useEffect(() => { const id = setTimeout(() => vibrar(pontosVez > 0 ? 'pegou' : 'errou'), 900); return () => clearTimeout(id); }, []); // eslint-disable-line

  return (
    <div className="tela">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="emoji-grande aparecer">⏰</div>
        <h1>Tempo!</h1>
        <div className="faixa-time" style={{ background: time.cor }}>
          Time {time.emoji} {time.nome}: {pontosVez >= 0 ? '+' : ''}{pontosVez} {Math.abs(pontosVez) === 1 ? 'ponto' : 'pontos'}
        </div>
        <p className="sutil">Explicação de {explicador}</p>
      </div>

      <ul className="lista">
        {jogadas.map((j, i) => (
          <li key={i} style={{ opacity: j.resultado === 'acertou' ? 1 : 0.8 }}>
            <span>{ICONE[j.resultado]}</span>
            <span className="nome">{j.carta.palavra}</span>
            {j.resultado === 'proibida' && <small>−1</small>}
          </li>
        ))}
      </ul>

      <h2>🏆 Placar</h2>
      <PlacarTimes times={times} pontos={pontos} />

      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
