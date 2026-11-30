import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { vibrar } from '../../../lib/sons';
import type { Jogada } from '../types';

type Props = {
  jogador: string;
  jogadas: Jogada[];
  textoContinuar: string;
  aoContinuar: () => void;
};

// Fim da vez: o que foi acertado e o que foi pulado.
export default function ResumoScreen({ jogador, jogadas, textoContinuar, aoContinuar }: Props) {
  const acertos = jogadas.filter((j) => j.acertou).length;
  useEffect(() => { const id = setTimeout(() => vibrar(acertos > 0 ? 'pegou' : 'errou'), 900); return () => clearTimeout(id); }, []); // eslint-disable-line

  return (
    <div className="tela">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div className="emoji-grande aparecer">⏰</div>
        <h1>Tempo!</h1>
        <div className="nome-avatar"><Avatar nome={jogador} tamanho={44} /> <strong style={{ fontSize: '1.3rem' }}>{jogador}</strong></div>
        <p className="gigante">{acertos} {acertos === 1 ? 'acerto' : 'acertos'}</p>
      </div>

      <ul className="lista">
        {jogadas.map((j, i) => (
          <li key={i} className="aparecer" style={{ animationDelay: `${Math.min(i, 10) * 0.05}s`, opacity: j.acertou ? 1 : 0.75 }}>
            <span>{j.acertou ? '✅' : j.tempo ? '⏰' : '⏭️'}</span>
            <span className="nome">{j.carta.palavra}</span>
            <small>{j.carta.icone}</small>
          </li>
        ))}
      </ul>

      <Botao cor="verde" className="empurra" onClick={aoContinuar}>{textoContinuar}</Botao>
    </div>
  );
}
