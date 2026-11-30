import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import type { PlacarBatata } from '../types';

type Props = {
  vencedor: string;
  jogadores: string[];
  placar: PlacarBatata;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// 🏆 Fim da partida: quem sobrou venceu.
export default function FimScreen({ vencedor, jogadores, placar, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => {
    tocar('vitoria');
    const id = setTimeout(() => vibrar('vitoria'), 300);
    return () => clearTimeout(id);
  }, []);

  const ranking = [...jogadores].sort((a, b) => (placar[b] ?? 0) - (placar[a] ?? 0));
  return (
    <div className="tela">
      <Confete />
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div className="emoji-grande aparecer">🏆</div>
        <Avatar nome={vencedor} tamanho={88} />
        <h1 className="aparecer">{vencedor} venceu!</h1>
        <p>Sobreviveu à batata quente! 🥔🔥</p>
      </div>

      <h2>🏆 Vitórias</h2>
      <ol className="lista">
        {ranking.map((j) => (
          <li key={j}>
            <Avatar nome={j} tamanho={36} />
            <span className="nome">{j}</span>
            <span className="pontos">{placar[j] ?? 0}</span>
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
