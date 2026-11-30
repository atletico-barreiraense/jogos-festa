import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { avaliacao, PONTOS_MAXIMOS } from '../logic';
import type { Jogada } from '../types';

type Props = { jogadas: Jogada[]; recordeAnterior: number | undefined; aoJogarDeNovo: () => void; aoSair: () => void };

// Fim do modo "todos juntos": total, avaliação e recorde.
export default function FimJuntosScreen({ jogadas, recordeAnterior, aoJogarDeNovo, aoSair }: Props) {
  const total = jogadas.reduce((s, j) => s + j.pontos, 0);
  const { emoji, titulo } = avaliacao(total, jogadas.length);
  const novoRecorde = recordeAnterior === undefined || total > recordeAnterior;
  const naMosca = jogadas.filter((j) => j.pontos === 4).length;

  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);

  return (
    <div className="tela tela-centro">
      {(novoRecorde || total >= jogadas.length * 2) && <Confete />}
      <div className="emoji-grande aparecer">{emoji}</div>
      <h1>{titulo}</h1>
      <p className="gigante">{total} <span style={{ fontSize: '1.2rem' }}>de {jogadas.length * PONTOS_MAXIMOS} pontos</span></p>
      {novoRecorde && total > 0 && <p className="selo">🏆 Novo recorde do perfil!</p>}
      {!novoRecorde && recordeAnterior !== undefined && <p className="sutil">Recorde: {recordeAnterior} pontos</p>}
      <p className="cartao">🎯 Na mosca: <strong>{naMosca}</strong> de {jogadas.length} dicas</p>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
