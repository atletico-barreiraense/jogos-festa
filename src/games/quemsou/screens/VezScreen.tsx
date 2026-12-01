import PassarCelular from '../../../components/PassarCelular';
import type { Totais } from '../types';

type Props = {
  jogador: string;
  rodada: number;
  totalRodadas: number;
  totais: Totais;
  jogadores: string[];
  aoComecar: () => void;
};

// Antes de cada vez: de quem é e como jogar.
export default function VezScreen({ jogador, rodada, totalRodadas, totais, jogadores, aoComecar }: Props) {
  return (
    <PassarCelular
      nome={jogador}
      contexto={`Rodada ${rodada} de ${totalRodadas}`}
      dica={Object.values(totais).some((t) => t > 0) ? `Placar: ${jogadores.map((j) => `${j} ${totais[j] ?? 0}`).join(' · ')}` : null}
      textoBotao={`🙈 Sou ${jogador}, vamos lá!`}
      aoConfirmar={aoComecar}
    >
      <div className="cartao" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p>🙈 Coloque o celular <strong>na testa, deitado de lado</strong>, com a tela virada para os amigos.</p>
        <p>⬇️ <strong>Abaixe a cabeça</strong> quando acertar.</p>
        <p>⬆️ <strong>Levante a cabeça</strong> para pular.</p>
      </div>
    </PassarCelular>
  );
}
