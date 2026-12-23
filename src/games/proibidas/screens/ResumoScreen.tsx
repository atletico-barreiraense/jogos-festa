import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import PlacarTimes from '../../../components/PlacarTimes';
import { vibrar } from '../../../lib/sons';
import Avatar from '../../../components/Avatar';
import { pontosDosTimes, type Time } from '../../../lib/times';
import { pontosDa, pontosDaVez } from '../logic';
import type { ConfigProibidas, JogadaProibida } from '../types';

type Props = {
  time: Time | null;       // null = cada um por si
  ator: string;
  jogadas: JogadaProibida[];
  config: ConfigProibidas;
  times: Time[] | null;
  jogadores: string[];
  totais: Record<string, number>;
  aoCorrigir: (indice: number) => void;
  textoContinuar: string;
  aoContinuar: () => void;
};

const ICONE = { acertou: '✅', pulou: '⏭️', proibida: '🚨', tempo: '⏰' };

// Fim da vez: quantos pontos o time fez e o placar.
export default function ResumoScreen({ time, ator, jogadas, config, times, jogadores, totais, aoCorrigir, textoContinuar, aoContinuar }: Props) {
  const pontosVez = pontosDaVez(jogadas, config);
  useEffect(() => { const id = setTimeout(() => vibrar(pontosVez > 0 ? 'pegou' : 'errou'), 900); return () => clearTimeout(id); }, []); // eslint-disable-line

  return (
    <div className="tela">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="emoji-grande aparecer">⏰</div>
        <h1>Tempo!</h1>
        <div className="faixa-time" style={{ background: time?.cor ?? 'rgba(255,255,255,.18)' }}>
          {time ? `Time ${time.emoji} ${time.nome}` : ator}: {pontosVez >= 0 ? '+' : ''}{pontosVez} {Math.abs(pontosVez) === 1 ? 'ponto' : 'pontos'}
        </div>
        {time && <p className="sutil">Vez de {ator}</p>}
        <p className="sutil">Marcou errado? Toque na palavra para corrigir.</p>
      </div>

      <ul className="lista">
        {jogadas.map((j, i) => (
          <li key={i} className="corrigivel">
            <button onClick={() => { vibrar('leve'); aoCorrigir(i); }} aria-label={`Corrigir ${j.carta.palavra}`} style={{ opacity: j.resultado === 'acertou' ? 1 : 0.8 }}>
              <span>{ICONE[j.resultado]}</span>
              <span className="nome">{j.carta.palavra}</span>
              {pontosDa(j, config) < 0 && <small>−1</small>}
            </button>
          </li>
        ))}
      </ul>

      <h2>🏆 Placar</h2>
      {times ? <PlacarTimes times={times} pontos={pontosDosTimes(times, totais)} /> : (
        <ol className="lista">
          {[...jogadores].sort((a, b) => (totais[b] ?? 0) - (totais[a] ?? 0)).map((n) => (
            <li key={n}><Avatar nome={n} tamanho={30} /><span className="nome">{n}</span><span className="pontos">{totais[n] ?? 0}</span></li>
          ))}
        </ol>
      )}

      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
