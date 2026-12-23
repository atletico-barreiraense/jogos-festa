import PassarCelular from '../../../components/PassarCelular';
import PlacarTimes from '../../../components/PlacarTimes';
import { pontosDosTimes, type Time } from '../../../lib/times';
import type { Totais } from '../types';

type Props = {
  jogador: string;
  rodada: number;
  totalRodadas: number;
  totais: Totais;
  jogadores: string[];
  times: Time[] | null;   // null = cada um por si
  time: Time | null;      // o time da vez
  aoComecar: () => void;
};

// Antes de cada vez: de quem é e como jogar.
export default function VezScreen({ jogador, rodada, totalRodadas, totais, jogadores, times, time, aoComecar }: Props) {
  return (
    <PassarCelular
      nome={jogador}
      contexto={`Rodada ${rodada} de ${totalRodadas}`}
      antes={times && time && <>
        <PlacarTimes times={times} pontos={pontosDosTimes(times, totais)} />
        <div className="faixa-time aparecer" style={{ background: time.cor }}>Vez do Time {time.emoji} {time.nome}</div>
      </>}
      dica={!times && Object.values(totais).some((t) => t > 0) ? `Placar: ${jogadores.map((j) => `${j} ${totais[j] ?? 0}`).join(' · ')}` : null}
      textoBotao={`🙈 Sou ${jogador}, vamos lá!`}
      aoConfirmar={aoComecar}
    >
      <div className="cartao" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p>🙈 Coloque o celular <strong>na testa, deitado de lado</strong>, com a tela virada para os amigos.</p>
        {time && <p>🗣️ Só o Time {time.emoji} {time.nome} dá as dicas.</p>}
        <p>⬇️ <strong>Abaixe a cabeça</strong> quando acertar.</p>
        <p>⬆️ <strong>Levante a cabeça</strong> para pular.</p>
      </div>
    </PassarCelular>
  );
}
