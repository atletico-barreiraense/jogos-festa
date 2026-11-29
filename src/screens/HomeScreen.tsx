import Botao from '../components/Botao';
import BotaoInstalar from '../components/BotaoInstalar';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';

type Props = {
  totalJogadores: number;
  aoEscolherJogo: (jogo: FichaDoJogo) => void;
  aoAbrirJogadores: () => void;
};

// Tela inicial: um cartão para cada brincadeira do cardápio.
export default function HomeScreen({ totalJogadores, aoEscolherJogo, aoAbrirJogadores }: Props) {
  return (
    <div className="tela">
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <div className="emoji-grande">🎉</div>
        <h1>Jogos de Festa</h1>
        <p className="sutil">Um celular só, passando de mão em mão</p>
      </div>

      <h2>Escolha a brincadeira</h2>
      {JOGOS.map((jogo) => (
        <button key={jogo.id} className="cartao-jogo" onClick={() => aoEscolherJogo(jogo)}>
          <span className="icone">{jogo.icone}</span>
          <span>
            <strong>{jogo.nome}</strong>
            <span>{jogo.descricao}</span>
          </span>
        </button>
      ))}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <BotaoInstalar />
        <Botao cor="branco" onClick={aoAbrirJogadores}>
          👥 Jogadores ({totalJogadores})
        </Botao>
      </div>
    </div>
  );
}
