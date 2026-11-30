import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { plural } from '../../../lib/texto';
import { vivos } from '../logic';
import type { Partida } from '../types';

type Props = {
  partida: Partida;
  eliminado: string | null;   // quem saiu nesta votação (null = empate)
  eliminados: string[];       // todos que já saíram
  numVotacao: number;         // número da PRÓXIMA votação
  aoContinuar: () => void;
};

// Modo eliminação (2+ impostores): mostra quem saiu e quantos impostores ainda restam.
export default function EliminacaoScreen({ partida, eliminado, eliminados, numVotacao, aoContinuar }: Props) {
  const eraImpostor = eliminado !== null && partida.impostores.includes(eliminado);
  const restantes = vivos(partida, eliminados);
  const impostoresRestantes = restantes.filter((j) => partida.impostores.includes(j)).length;

  useEffect(() => {
    tocar(eraImpostor ? 'vitoria' : 'derrota');
    // (inocente: a vibração "errou" já tocou na revelação, logo antes desta tela)
    if (eliminado === null) vibrar('empate');
    else if (eraImpostor) vibrar('pegou');
  }, []); // eslint-disable-line

  return (
    <div className="tela tela-centro">
      {eliminado === null ? (
        <>
          <div className="emoji-grande balancar">⚖️</div>
          <h1>Empate!</h1>
          <p style={{ fontSize: '1.2rem' }}>Ninguém saiu desta vez.</p>
        </>
      ) : (
        <>
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Avatar nome={eliminado} tamanho={88} />
            <h1>{eraImpostor ? `🎯 ${eliminado} era impostor!` : `😱 ${eliminado} era inocente!`}</h1>
          </div>
          <p style={{ fontSize: '1.2rem' }}>
            {eraImpostor ? 'Boa! Mas o jogo ainda não acabou…' : `${eliminado} saiu do jogo. Os impostores continuam entre vocês…`}
          </p>
        </>
      )}

      <div className="cartao aparecer" style={{ animationDelay: '.2s' }}>
        <p className="gigante">🕵️ {impostoresRestantes}</p>
        <p>{impostoresRestantes === 1 ? 'impostor ainda está' : 'impostores ainda estão'} no jogo</p>
        <p className="sutil" style={{ marginTop: 6 }}>{plural(restantes.length, 'jogador continua', 'jogadores continuam')}</p>
      </div>

      {eliminados.length > 0 && (
        <div className="cartao" style={{ textAlign: 'left' }}>
          <p className="rotulo">Fora do jogo (só assistem):</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {eliminados.map((n) => (
              <span key={n} className="nome-avatar" style={{ gap: 6, opacity: 0.85 }}>
                <Avatar nome={n} tamanho={28} /> {n} {partida.impostores.includes(n) ? '🕵️' : '😇'}
              </span>
            ))}
          </div>
        </div>
      )}

      <Botao cor="verde" className="empurra" onClick={aoContinuar}>
        ▶️ Próxima rodada ({numVotacao}ª votação)
      </Botao>
    </div>
  );
}
