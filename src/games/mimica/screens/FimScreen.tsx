import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import type { PontosTimes } from '../types';
import PlacarTimes from './PlacarTimes';

type Props = {
  times: Time[];
  pontos: PontosTimes;
  vencedores: number[];   // índices dos times vencedores
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// 🏆 Fim da partida: o time com mais pontos.
export default function FimScreen({ times, pontos, vencedores, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => {
    tocar('vitoria');
    const id = setTimeout(() => vibrar('vitoria'), 300);
    return () => clearTimeout(id);
  }, []);

  const titulo =
    vencedores.length === 0 ? 'Ninguém pontuou!'
    : vencedores.length === 1 ? `Time ${times[vencedores[0]].emoji} ${times[vencedores[0]].nome} venceu!`
    : `Empate: ${vencedores.map((i) => `${times[i].emoji} ${times[i].nome}`).join(' e ')}!`;

  return (
    <div className="tela">
      {vencedores.length > 0 && <Confete />}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div className="emoji-grande aparecer">🏆</div>
        <h1 className="aparecer">{titulo}</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {vencedores.flatMap((i) => times[i].jogadores).map((j) => <Avatar key={j} nome={j} tamanho={48} />)}
        </div>
      </div>

      <PlacarTimes times={times} pontos={pontos} />

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Mudar times e configurações</Botao>
      </div>
    </div>
  );
}
