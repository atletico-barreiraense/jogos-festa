import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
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
    <div className="tela tela-centro">
      <p className="sutil">Rodada {rodada} de {totalRodadas}</p>
      <p style={{ fontSize: '1.2rem' }}>📱 Vez de</p>
      <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <Avatar nome={jogador} tamanho={88} />
        <p className="gigante">{jogador}</p>
      </div>

      <div className="cartao" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p>🙈 Coloque o celular <strong>na testa, deitado de lado</strong>, com a tela virada para os amigos.</p>
        <p>⬇️ <strong>Abaixe a cabeça</strong> quando acertar.</p>
        <p>⬆️ <strong>Levante a cabeça</strong> para pular.</p>
      </div>

      {Object.values(totais).some((t) => t > 0) && (
        <p className="sutil">
          Placar: {jogadores.map((j) => `${j} ${totais[j] ?? 0}`).join(' · ')}
        </p>
      )}

      <Botao cor="verde" className="empurra" onClick={aoComecar}>🙈 Sou {jogador}, vamos lá!</Botao>
    </div>
  );
}
