import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { PONTOS_POR_DICAS } from '../logic';
import type { Jogada } from '../types';

type Props = { jogadas: Jogada[]; recordeAnterior: number | undefined; aoJogarDeNovo: () => void; aoSair: () => void };

// Fim do modo "todos juntos": total, acertos de primeira e recorde.
export default function FimJuntosScreen({ jogadas, recordeAnterior, aoJogarDeNovo, aoSair }: Props) {
  const total = jogadas.reduce((s, j) => s + j.pontos, 0);
  const maximo = jogadas.length * PONTOS_POR_DICAS[0];
  const deCara = jogadas.filter((j) => j.pontos === PONTOS_POR_DICAS[0]).length;
  const novoRecorde = total > 0 && (recordeAnterior === undefined || total > recordeAnterior);
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  return (
    <div className="tela tela-centro">
      {novoRecorde && <Confete />}
      <div className="emoji-grande aparecer">{total >= maximo * 0.7 ? '🧠' : total >= maximo * 0.4 ? '😎' : '🤔'}</div>
      <h1>Fim dos enigmas!</h1>
      <p className="gigante">{total} <span style={{ fontSize: '1.2rem' }}>de {maximo} pontos</span></p>
      {novoRecorde && <p className="selo">🏆 Novo recorde do perfil!</p>}
      {!novoRecorde && recordeAnterior !== undefined && <p className="sutil">Recorde: {recordeAnterior} pontos</p>}
      <p className="cartao">⚡ Sem precisar de dica: <strong>{deCara}</strong> de {jogadas.length}</p>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
