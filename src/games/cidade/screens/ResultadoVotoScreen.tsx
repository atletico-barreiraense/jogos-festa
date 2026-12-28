import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { eliminarNaVotacao, NINGUEM_SAI, PAPEIS } from '../logic';
import type { Partida } from '../types';
import { usePainel } from '../../../lib/usePainel';
import ForamJunto from './ForamJunto';

type Props = {
  partida: Partida;                  // antes de tirar o eliminado
  eliminado: string | null;
  contagem: [string, number][];
  secreta: boolean;
  revelarPapel: boolean;
  fimDeJogo: boolean;
  aoContinuar: () => void;
};

const TEMPO_SUSPENSE = 1800;

// Resultado da votação, com um suspense antes de revelar.
export default function ResultadoVotoScreen({ partida, eliminado, contagem, secreta, revelarPapel, fimDeJogo, aoContinuar }: Props) {
  const [revelado, setRevelado] = useState(eliminado === null);
  const juntos = eliminarNaVotacao(partida, eliminado).saidas.slice(partida.saidas.length + 1); // o par e quem o Pavio curto levou
  const coringa = eliminado !== null && partida.papeis[eliminado] === 'coringa'; // a partida acaba aqui: já pode contar
  const mostrarPapel = revelarPapel || coringa;

  useEffect(() => {
    if (eliminado === null) { vibrar('empate'); return; }
    tocar('suspense');
    vibrar('suspense');
    const id = setTimeout(() => {
      setRevelado(true);
      if (!mostrarPapel) { tocar('revelar'); vibrar('alerta'); return; } // o som não pode entregar o papel
      const lobo = partida.papeis[eliminado] === 'lobisomem';
      tocar(lobo ? 'acerto' : 'derrota');
      vibrar(lobo ? 'pegou' : 'errou');
    }, TEMPO_SUSPENSE);
    return () => clearTimeout(id);
  }, []); // eslint-disable-line

  usePainel(
    !revelado ? { emojis: '🥁', titulo: 'A cidade decidiu…' }
      : eliminado ? { chamada: '🗳️ Saiu da cidade', pessoas: [eliminado, ...juntos.map((s) => s.nome)], texto: juntos.length ? undefined : mostrarPapel ? `${PAPEIS[partida.papeis[eliminado]].icone} Era ${PAPEIS[partida.papeis[eliminado]].nome}` : 'O papel só será revelado no fim… 🤫' }
        : { emojis: '⚖️', titulo: 'Ninguém saiu hoje' },
  );

  if (!revelado) {
    return (
      <div className="tela tela-centro" key="suspense">
        <div className="emoji-grande pulsando">🥁</div>
        <h1>A cidade decidiu…</h1>
      </div>
    );
  }

  return (
    <div className="tela tela-centro" key="revelado">
      {eliminado ? (
        <>
          <p className="sutil">🗳️ A cidade decidiu</p>
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Avatar nome={eliminado} tamanho={92} />
            <p className="gigante">{eliminado} saiu da cidade!</p>
          </div>
          {mostrarPapel
            ? <p className="selo">{PAPEIS[partida.papeis[eliminado]].icone} Era {PAPEIS[partida.papeis[eliminado]].nome}</p>
            : <p className="sutil">O papel só será revelado no fim… 🤫</p>}
          {coringa && <p>Era tudo o que o Coringa queria! 🎉</p>}
          <ForamJunto saidas={juntos} revelarPapel={revelarPapel} />
        </>
      ) : (
        <>
          <div className="emoji-grande aparecer">⚖️</div>
          <h1>Ninguém saiu hoje</h1>
          <p>{contagem[0]?.[0] === NINGUEM_SAI ? 'A cidade preferiu não tirar ninguém.' : 'Deu empate na votação.'}</p>
        </>
      )}

      {secreta && contagem.length > 0 && (
        <div className="cartao" style={{ width: '100%' }}>
          <p className="sutil" style={{ marginBottom: 6 }}>Votos</p>
          {contagem.map(([nome, n]) => (
            <p key={nome}><strong>{nome === NINGUEM_SAI ? '🙅 Ninguém sai' : nome}</strong>: {n} voto{n === 1 ? '' : 's'}</p>
          ))}
        </div>
      )}

      <Botao cor={fimDeJogo ? 'verde' : 'amarelo'} className="empurra" onClick={aoContinuar}>
        {fimDeJogo ? '🏁 Ver quem venceu' : '🌙 Anoitecer'}
      </Botao>
    </div>
  );
}
