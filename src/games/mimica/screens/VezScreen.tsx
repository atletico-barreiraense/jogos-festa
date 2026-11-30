import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import type { Time } from '../../../lib/times';
import type { PontosTimes } from '../types';
import PlacarTimes from '../../../components/PlacarTimes';

type Props = {
  times: Time[];
  pontos: PontosTimes;
  indiceTime: number;
  ator: string;
  rodada: number;
  totalRodadas: number;
  aoComecar: () => void;
};

// Antes de cada vez: qual time, quem faz a mímica e o placar.
export default function VezScreen({ times, pontos, indiceTime, ator, rodada, totalRodadas, aoComecar }: Props) {
  const time = times[indiceTime];
  return (
    <div className="tela tela-centro">
      <p className="sutil">Rodada {rodada} de {totalRodadas}</p>
      <PlacarTimes times={times} pontos={pontos} />
      <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>

      <p style={{ fontSize: '1.2rem' }}>🎭 Quem faz a mímica:</p>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Avatar nome={ator} tamanho={88} />
        <p className="gigante">{ator}</p>
      </div>
      <p className="aviso">📱 Passe o celular para {ator}. Só {ator} pode ver a tela!</p>

      <Botao cor="verde" className="empurra" onClick={aoComecar}>🎭 Sou {ator}, vamos lá!</Botao>
    </div>
  );
}
