import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { lideres } from '../logic';
import type { PlacarVerdade } from '../types';

type Props = {
  jogadores: string[];
  placar: PlacarVerdade;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// Fim: o mais corajoso e a galinha da noite.
export default function FimScreen({ jogadores, placar, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => {
    tocar('vitoria');
    const id = setTimeout(() => vibrar('vitoria'), 300);
    return () => clearTimeout(id);
  }, []);

  const corajosos = lideres(placar, 'pontos');
  const galinhas = lideres(placar, 'galinhas');
  const ordem = [...jogadores].sort((a, b) => (placar[b]?.pontos ?? 0) - (placar[a]?.pontos ?? 0));

  return (
    <div className="tela">
      {corajosos.length > 0 && <Confete />}
      <div className="cartao" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="emoji-grande aparecer">🦁</div>
        <p>O mais corajoso da noite</p>
        <div style={{ display: 'flex', gap: 8 }}>{corajosos.map((c) => <Avatar key={c} nome={c} tamanho={72} />)}</div>
        <h1>{corajosos.length ? corajosos.join(' e ') : 'Ninguém!'}</h1>
      </div>
      {galinhas.length > 0 && (
        <div className="cartao" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: '3rem' }}>🐔</div>
          <p>A galinha da noite</p>
          <div style={{ display: 'flex', gap: 8 }}>{galinhas.map((c) => <Avatar key={c} nome={c} tamanho={52} />)}</div>
          <h2>{galinhas.join(' e ')}</h2>
        </div>
      )}

      <ol className="lista">
        {ordem.map((j) => (
          <li key={j}>
            <Avatar nome={j} tamanho={36} />
            <span className="nome">{j}</span>
            <span>✅ {placar[j]?.pontos ?? 0}</span>
            <span>🐔 {placar[j]?.galinhas ?? 0}</span>
          </li>
        ))}
      </ol>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Mudar configurações</Botao>
      </div>
    </div>
  );
}
