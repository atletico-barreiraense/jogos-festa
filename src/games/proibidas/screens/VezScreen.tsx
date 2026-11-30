import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import PlacarTimes from '../../../components/PlacarTimes';
import type { Time } from '../../../lib/times';

type Props = {
  times: Time[];
  pontos: number[];
  indiceTime: number;
  explicador: string;
  fiscal: string;
  rodada: number;
  totalRodadas: number;
  aoComecar: () => void;
};

// Antes de cada vez: qual time, quem explica, quem fiscaliza e o placar.
export default function VezScreen({ times, pontos, indiceTime, explicador, fiscal, rodada, totalRodadas, aoComecar }: Props) {
  const time = times[indiceTime];
  return (
    <div className="tela tela-centro">
      <p className="sutil">Rodada {rodada} de {totalRodadas}</p>
      <PlacarTimes times={times} pontos={pontos} />
      <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>

      <p style={{ fontSize: '1.2rem' }}>🗣️ Quem explica:</p>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Avatar nome={explicador} tamanho={80} />
        <p className="gigante">{explicador}</p>
      </div>

      <div className="cartao nome-avatar" style={{ justifyContent: 'center', gap: 10 }}>
        <span>🚨 Fiscal:</span> <Avatar nome={fiscal} tamanho={32} /> <strong>{fiscal}</strong>
        <span className="sutil">(olha a tela junto)</span>
      </div>

      <Botao cor="verde" className="empurra" onClick={aoComecar}>🗣️ Sou {explicador}, vamos lá!</Botao>
    </div>
  );
}
