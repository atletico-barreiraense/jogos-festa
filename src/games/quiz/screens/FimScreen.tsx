import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import Trilha from '../Trilha';
import type { Participante } from '../types';

type Props = { participantes: Participante[]; posicoes: number[]; trilha: number; vencedor: number; aoJogarDeNovo: () => void; aoSair: () => void };

// 🏁 Fim: quem chegou primeiro.
export default function FimScreen({ participantes, posicoes, trilha, vencedor, aoJogarDeNovo, aoSair }: Props) {
  const v = participantes[vencedor];
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  return (
    <div className="tela tela-centro">
      <Confete />
      <div className="emoji-grande aparecer">🏆</div>
      <h1>{v.individual ? `${v.nome} venceu!` : `Time ${v.emoji} ${v.nome} venceu!`}</h1>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {v.jogadores.map((j) => <Avatar key={j} nome={j} tamanho={52} />)}
      </div>
      <div style={{ width: '100%' }}>
        <Trilha participantes={participantes} posicoes={posicoes} trilha={trilha} destaque={vencedor} />
      </div>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
