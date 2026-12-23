import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import type { PlacarQuemSou, Totais } from '../types';

type Props = {
  vencedores: string[];
  jogadores: string[];
  totais: Totais;
  placar: PlacarQuemSou;
  rotulo?: string;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// 🏆 Fim da partida: quem acertou mais.
export default function FimScreen({ vencedores, jogadores, totais, placar, rotulo = '🎯 Acertos nesta partida', aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => {
    tocar('vitoria');
    const id = setTimeout(() => vibrar('vitoria'), 300);
    return () => clearTimeout(id);
  }, []);

  const ranking = [...jogadores].sort((a, b) => (totais[b] ?? 0) - (totais[a] ?? 0));
  return (
    <div className="tela">
      {vencedores.length > 0 && <Confete />}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div className="emoji-grande aparecer">🏆</div>
        <div style={{ display: 'flex', gap: 8 }}>
          {vencedores.map((v) => <Avatar key={v} nome={v} tamanho={72} />)}
        </div>
        <h1 className="aparecer">
          {vencedores.length === 0 ? 'Ninguém pontuou!' : vencedores.length === 1 ? `${vencedores[0]} venceu!` : `Empate: ${vencedores.join(' e ')}!`}
        </h1>
      </div>

      <h2>{rotulo}</h2>
      <ol className="lista">
        {ranking.map((j) => (
          <li key={j}>
            <Avatar nome={j} tamanho={36} />
            <span className="nome">{j}</span>
            <span className="pontos">{totais[j] ?? 0}</span>
          </li>
        ))}
      </ol>
      <p className="sutil" style={{ textAlign: 'center' }}>
        🏆 Vitórias no total: {jogadores.filter((j) => placar[j]).map((j) => `${j} ${placar[j]}`).join(' · ') || 'nenhuma ainda'}
      </p>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Mudar configurações</Botao>
      </div>
    </div>
  );
}
