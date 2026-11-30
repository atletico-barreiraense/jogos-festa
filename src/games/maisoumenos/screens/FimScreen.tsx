import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { ResultadoPessoa } from '../types';

type Props = {
  resultados: Record<string, ResultadoPessoa>;
  vencedores: string[];
  novoRecorde: { nome: string; sequencia: number } | null;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// Fim: quem acertou mais, a maior sequência e o recorde do perfil.
export default function FimScreen({ resultados, vencedores, novoRecorde, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  const ordem = Object.keys(resultados).sort((a, b) => (resultados[b].acertos - resultados[a].acertos) || (resultados[b].melhorSequencia - resultados[a].melhorSequencia));
  return (
    <div className="tela">
      {vencedores.length > 0 && <Confete />}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div className="emoji-grande aparecer">🏆</div>
        <h1>{vencedores.length === 0 ? 'Ninguém acertou!' : vencedores.length === 1 ? `${vencedores[0]} venceu!` : `Empate: ${vencedores.join(' e ')}!`}</h1>
        {novoRecorde && <p className="selo">🔥 Novo recorde do perfil: {novoRecorde.sequencia} seguidas ({novoRecorde.nome})!</p>}
      </div>
      <ol className="lista">
        {ordem.map((nome, i) => (
          <li key={nome}>
            <span style={{ minWidth: 24, textAlign: 'center' }}>{['🥇', '🥈', '🥉'][i] ?? `${i + 1}.`}</span>
            <Avatar nome={nome} tamanho={36} />
            <span className="nome">{nome}<small className="sutil" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600 }}>maior sequência: {resultados[nome].melhorSequencia} 🔥</small></span>
            <span className="pontos">{resultados[nome].acertos}</span>
          </li>
        ))}
      </ol>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
