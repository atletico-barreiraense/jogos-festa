import PassarCelular from '../../../components/PassarCelular';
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
    <PassarCelular
      nome={explicador}
      contexto={`Rodada ${rodada} de ${totalRodadas}`}
      antes={<>
        <PlacarTimes times={times} pontos={pontos} />
        <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>
      </>}
      titulo="🗣️ Quem explica:"
      dica={null}
      textoBotao={`🗣️ Sou ${explicador}, vamos lá!`}
      aoConfirmar={aoComecar}
    >
      <div className="cartao nome-avatar" style={{ justifyContent: 'center', gap: 10 }}>
        <span>🚨 Fiscal:</span> <Avatar nome={fiscal} tamanho={32} /> <strong>{fiscal}</strong>
        <span className="sutil">(olha a tela junto)</span>
      </div>
    </PassarCelular>
  );
}
