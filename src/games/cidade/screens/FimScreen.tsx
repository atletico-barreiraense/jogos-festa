import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { PAPEIS } from '../logic';
import type { Partida, Vencedor } from '../types';

type Props = {
  partida: Partida;
  vencedor: Vencedor;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// Fim: quem venceu e o papel de todo mundo.
export default function FimScreen({ partida, vencedor, aoJogarDeNovo, aoSair }: Props) {
  const cidade = vencedor === 'cidade';
  useEffect(() => {
    tocar('vitoria');
    vibrar(cidade ? 'vitoria' : 'derrota');
  }, []); // eslint-disable-line

  const saida = (nome: string) => partida.saidas.find((s) => s.nome === nome);

  return (
    <div className="tela">
      <Confete />
      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande aparecer">{cidade ? '🏡' : '🐺'}</div>
        <h1>{cidade ? 'A cidade venceu!' : 'Os lobisomens venceram!'}</h1>
        <p>{cidade ? 'Todos os lobisomens foram descobertos. 🎉' : 'A matilha tomou conta da cidade… 🌕'}</p>
      </div>

      <ol className="lista">
        {partida.jogadores.map((nome) => {
          const papel = PAPEIS[partida.papeis[nome]];
          const s = saida(nome);
          const venceu = papel.time === vencedor;
          return (
            <li key={nome} style={s ? { opacity: 0.7 } : undefined}>
              <Avatar nome={nome} tamanho={38} />
              <span className="nome">
                {nome}
                <small className="sutil" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600 }}>
                  {s ? (s.como === 'ataque' ? `🌙 saiu na noite ${s.dia} (ataque)` : `🗳️ saiu no dia ${s.dia} (votação)`) : 'ficou até o fim'}
                </small>
              </span>
              <span title={papel.nome}>{papel.icone} {papel.nome}</span>
              {venceu && <span aria-label="venceu">🏆</span>}
            </li>
          );
        })}
      </ol>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
