import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { CATEGORIAS } from '../../../data/palavras';
import { maxImpostores } from '../logic';
import type { Config, TipoDica } from '../types';

type Props = {
  totalJogadores: number;
  config: Config;
  aoMudar: (config: Config) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerPlacar: () => void;
  aoVerRegras: () => void;
};

const OPCOES_DICA: { valor: TipoDica; texto: string; explica: string }[] = [
  { valor: 'nenhuma', texto: '😈 Sem dica', explica: 'O impostor não recebe nenhuma pista. Modo difícil!' },
  { valor: 'categoria', texto: '📂 Categoria', explica: 'O impostor fica sabendo só a categoria (ex.: "Comida").' },
  { valor: 'palavra', texto: '💡 Dica vaga', explica: 'O impostor recebe uma pista vaga sobre a palavra. Bom para iniciantes.' },
];

const OPCOES_TEMPO = [0, 30, 60, 90];

// Tela para escolher como vai ser a partida.
export default function ConfigScreen({ totalJogadores, config, aoMudar, aoComecar, aoVoltar, aoVerPlacar, aoVerRegras }: Props) {
  const maximo = maxImpostores(totalJogadores);
  const impostores = Math.min(config.numImpostores, maximo);
  const mudar = (parte: Partial<Config>) => aoMudar({ ...config, ...parte });

  return (
    <div className="tela">
      <Topo
        titulo="🕵️ Impostor"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      {/* Acesso bem visível ao placar, histórico e destaques */}
      <button className="cartao-jogo" style={{ padding: '14px 18px' }} onClick={aoVerPlacar}>
        <span className="icone" style={{ fontSize: '2.2rem' }}>🏆</span>
        <span style={{ flex: 1 }}>
          <strong style={{ fontSize: '1.15rem' }}>Placar, histórico e destaques</strong>
          <span className="sutil">Quem está ganhando e como foram as partidas</span>
        </span>
        <span aria-hidden style={{ fontSize: '1.4rem' }}>›</span>
      </button>

      <section className="cartao">
        <span className="rotulo">Quantos impostores?</span>
        <div className="contador">
          <button onClick={() => mudar({ numImpostores: impostores - 1 })} disabled={impostores <= 1} aria-label="Menos">−</button>
          <span>{impostores}</span>
          <button onClick={() => mudar({ numImpostores: impostores + 1 })} disabled={impostores >= maximo} aria-label="Mais">+</button>
        </div>
        <p className="sutil" style={{ textAlign: 'center', marginTop: 8 }}>
          Com {totalJogadores} jogadores, o máximo é {maximo}.
        </p>
      </section>

      <section className="cartao">
        <span className="rotulo">Categoria</span>
        <div className="opcoes">
          <button
            className={`opcao ${config.categoriaId === 'aleatoria' ? 'ativa' : ''}`}
            onClick={() => mudar({ categoriaId: 'aleatoria' })}
          >
            🎲 Aleatória
          </button>
          {CATEGORIAS.map((c) => (
            <button
              key={c.id}
              className={`opcao ${config.categoriaId === c.id ? 'ativa' : ''}`}
              onClick={() => mudar({ categoriaId: c.id })}
            >
              {c.icone} {c.nome}
            </button>
          ))}
        </div>
      </section>

      <section className="cartao">
        <span className="rotulo">Dica para o impostor</span>
        <div className="opcoes">
          {OPCOES_DICA.map((o) => (
            <button key={o.valor} className={`opcao ${config.dica === o.valor ? 'ativa' : ''}`} onClick={() => mudar({ dica: o.valor })}>
              {o.texto}
            </button>
          ))}
        </div>
        <p className="sutil" style={{ marginTop: 8 }}>{OPCOES_DICA.find((o) => o.valor === config.dica)?.explica}</p>
      </section>

      <section className="cartao">
        <span className="rotulo">⏱️ Tempo por fala</span>
        <div className="opcoes">
          {OPCOES_TEMPO.map((t) => (
            <button key={t} className={`opcao ${config.tempoFala === t ? 'ativa' : ''}`} onClick={() => mudar({ tempoFala: t })}>
              {t === 0 ? 'Sem tempo' : `${t}s`}
            </button>
          ))}
        </div>
      </section>

      <Botao cor="verde" onClick={aoComecar}>▶️ Sortear e começar</Botao>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
