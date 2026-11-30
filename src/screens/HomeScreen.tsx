import Botao from '../components/Botao';
import BotaoInstalar from '../components/BotaoInstalar';
import { atualizacaoEhDownload, atualizarAgora, useVersaoNova } from '../lib/atualizacao';
import { JOGOS } from '../games/registry';
import type { FichaDoJogo } from '../games/tipos';

type Props = {
  totalJogadores: number;
  aoEscolherJogo: (jogo: FichaDoJogo) => void;
  aoAbrirJogadores: () => void;
  aoAbrirAjustes: () => void;
};

// Tela inicial: um cartão para cada brincadeira do cardápio.
export default function HomeScreen({ totalJogadores, aoEscolherJogo, aoAbrirJogadores, aoAbrirAjustes }: Props) {
  const versaoNova = useVersaoNova();
  return (
    <div className="tela">
      {versaoNova && (
        <button className="aviso-versao aparecer" onClick={atualizarAgora}>
          ✨ <span>
            <strong>{atualizacaoEhDownload() ? 'Nova versão do app!' : 'Nova versão disponível!'}</strong>{' '}
            {atualizacaoEhDownload() ? 'Toque para baixar' : 'Toque para atualizar'}
          </span> ➜
        </button>
      )}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button className="botao-redondo" onClick={aoAbrirAjustes} aria-label="Ajustes">⚙️</button>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🎉</div>
        <h1>Jogos de Festa</h1>
        <p className="sutil">Um celular só, passando de mão em mão</p>
      </div>

      <h2>Escolha a brincadeira</h2>
      {JOGOS.map((jogo, i) => (
        <button
          key={jogo.id}
          className="cartao-jogo aparecer"
          style={{ animationDelay: `${0.1 + i * 0.08}s` }}
          onClick={() => aoEscolherJogo(jogo)}
        >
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
