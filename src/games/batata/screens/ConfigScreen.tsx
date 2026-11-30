import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import type { ConfigBatata, DuracaoBatata, ModoBatata, PlacarBatata } from '../types';

type Props = {
  jogadores: string[];
  config: ConfigBatata;
  placar: PlacarBatata;
  aoMudar: (c: ConfigBatata) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerRegras: () => void;
};

const MODOS: { valor: ModoBatata; icone: string; titulo: string; texto: string }[] = [
  { valor: 'mao', icone: '🤲', titulo: 'Mão em mão', texto: 'Passe o celular na mão. Jogou? Perdeu!' },
  { valor: 'mesa', icone: '📱', titulo: 'Na mesa', texto: 'O celular fica parado no meio de todos.' },
];

const DURACOES: { valor: DuracaoBatata; texto: string }[] = [
  { valor: 'curta', texto: '⚡ Curta' },
  { valor: 'media', texto: '⏱️ Média' },
  { valor: 'longa', texto: '🐢 Longa' },
];

export default function ConfigScreen({ jogadores, config, placar, aoMudar, aoComecar, aoVoltar, aoVerRegras }: Props) {
  const mudar = (parte: Partial<ConfigBatata>) => aoMudar({ ...config, ...parte });
  const ranking = [...jogadores].filter((j) => (placar[j] ?? 0) > 0).sort((a, b) => (placar[b] ?? 0) - (placar[a] ?? 0)).slice(0, 3);

  return (
    <div className="tela">
      <Topo
        titulo="🥔 Batata quente"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande balancar">🥔</div>
        <p>Fale algo do tema e passe adiante… antes que <strong>exploda</strong>! 💥</p>
      </div>

      {ranking.length > 0 && (
        <div className="cartao">
          <span className="rotulo">🏆 Mais vitórias</span>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            {ranking.map((j, i) => (
              <span key={j} className="nome-avatar" style={{ gap: 6 }}>
                {['🥇', '🥈', '🥉'][i]} <Avatar nome={j} tamanho={28} /> {j} ({placar[j]})
              </span>
            ))}
          </div>
        </div>
      )}

      <section className="cartao">
        <span className="rotulo">Como passar a batata</span>
        <div className="escolhas">
          {MODOS.map((m) => (
            <button key={m.valor} className={`escolha ${config.modo === m.valor ? 'ativa' : ''}`} onClick={() => mudar({ modo: m.valor })}>
              <span className="escolha-icone">{m.icone}</span>
              <strong>{m.titulo}</strong>
              <small>{m.texto}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">💣 Tempo da bomba (secreto)</span>
        <div className="opcoes">
          {DURACOES.map((d) => (
            <button key={d.valor} className={`opcao ${config.duracao === d.valor ? 'ativa' : ''}`} onClick={() => mudar({ duracao: d.valor })}>
              {d.texto}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>Ninguém sabe quando vai explodir: o tempo é sorteado a cada rodada.</p>
      </section>

      <section className="cartao">
        <span className="rotulo">❤️ Vidas de cada um</span>
        <div className="contador">
          <button onClick={() => mudar({ vidas: config.vidas - 1 })} disabled={config.vidas <= 1} aria-label="Menos">−</button>
          <span>{config.vidas}</span>
          <button onClick={() => mudar({ vidas: config.vidas + 1 })} disabled={config.vidas >= 3} aria-label="Mais">+</button>
        </div>
        <p className="sutil" style={{ textAlign: 'center', marginTop: 8 }}>
          {config.vidas === 1 ? 'Explodiu, saiu! Partida rápida.' : `Quem ficar com a batata ${config.vidas} vezes sai do jogo.`}
        </p>
      </section>

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>▶️ Começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
