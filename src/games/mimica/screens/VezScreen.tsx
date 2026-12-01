import PassarCelular from '../../../components/PassarCelular';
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
    <PassarCelular
      nome={ator}
      contexto={`Rodada ${rodada} de ${totalRodadas}`}
      antes={<>
        <PlacarTimes times={times} pontos={pontos} />
        <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>
      </>}
      titulo="🎭 Quem faz a mímica:"
      dica={`📱 Passe o celular para ${ator}. Só ${ator} pode ver a tela!`}
      textoBotao={`🎭 Sou ${ator}, vamos lá!`}
      aoConfirmar={aoComecar}
    />
  );
}
