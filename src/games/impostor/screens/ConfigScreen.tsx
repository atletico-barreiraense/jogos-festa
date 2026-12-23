import Botao from '../../../components/Botao';
import Topo from '../../../components/Topo';
import { AvisoNatal } from '../../../components/EscolhaNatal';
import Interruptor from '../../../components/Interruptor';
import { useSalvo } from '../../../lib/useSalvo';
import { CATEGORIAS, type Categoria } from '../../../data/palavras';
import { maxImpostores, MIN_JOGADORES_PALHACO, MIN_JOGADORES_TESTEMUNHA, SEGUNDOS_RELAMPAGO, testemunhaVale } from '../logic';
import type { Config, Modo, Rodadas, TipoDica } from '../types';

type Props = {
  totalJogadores: number;
  config: Config;
  aoMudar: (config: Config) => void;
  aoComecar: () => void;
  aoVoltar: () => void;
  aoVerPlacar: () => void;
  aoVerRegras: () => void;
  minhasCategorias: Categoria[];   // personalizadas que já dá para jogar
  comPares: Set<string>;           // ids das categorias que funcionam no modo parecida
  aoAbrirCategorias: () => void;
};

const MODOS: { valor: Modo; icone: string; titulo: string; texto: string }[] = [
  { valor: 'classico', icone: '🎭', titulo: 'Clássico', texto: 'O impostor sabe que é o impostor.' },
  { valor: 'parecida', icone: '🔀', titulo: 'Palavra parecida', texto: 'O impostor recebe outra palavra e nem sabe!' },
  { valor: 'pergunta', icone: '💬', titulo: 'Pergunta diferente', texto: 'Todos respondem uma pergunta; o impostor recebeu outra!' },
];

const RODADAS: { valor: Rodadas; icone: string; titulo: string; texto: string }[] = [
  { valor: 'falas', icone: '🗣️', titulo: 'Falas', texto: 'Cada um diz algo sobre a palavra, na roda.' },
  { valor: 'perguntas', icone: '❓', titulo: 'Perguntas', texto: 'O app sorteia quem pergunta para quem.' },
  { valor: 'mimica', icone: '🤸', titulo: 'Mímica', texto: 'Sem falar: cada um faz uma mímica da palavra.' },
  { valor: 'relampago', icone: '⚡', titulo: 'Relâmpago', texto: 'Uma palavra, 5 segundos cada, e já vota!' },
  { valor: 'desenho', icone: '🎨', titulo: 'Desenhado', texto: 'Um desenho só: cada um faz um traço por vez.' },
];

const OPCOES_DICA: { valor: TipoDica; texto: string; explica: string }[] = [
  { valor: 'nenhuma', texto: '😈 Sem dica', explica: 'O impostor não recebe nenhuma pista. Modo difícil!' },
  { valor: 'categoria', texto: '📂 Categoria', explica: 'O impostor fica sabendo só a categoria (ex.: "Comida").' },
  { valor: 'palavra', texto: '💡 Dica vaga', explica: 'O impostor recebe uma pista vaga sobre a palavra. Bom para iniciantes.' },
];

const OPCOES_TEMPO = [0, 30, 60, 90];
const OPCOES_TEMPO_MIMICA = [0, 10, 15, 20];
/** As opções de tempo para cada tipo de rodada (o relâmpago tem tempo fixo). */
const temposDe = (rodadas: Rodadas) =>
  rodadas === 'mimica' ? OPCOES_TEMPO_MIMICA : rodadas === 'relampago' || rodadas === 'desenho' ? [] : OPCOES_TEMPO;

/** Os cúmplices estão bloqueados agora? (modo Parecida ou poucos jogadores para 2 impostores) */
function motivoCumplicesAgora(config: Config, maximo: number): boolean {
  return config.modo !== 'classico' || maximo < 2;
}

// Tela para escolher como vai ser a partida.
export default function ConfigScreen({
  totalJogadores, config, aoMudar, aoComecar, aoVoltar, aoVerPlacar, aoVerRegras,
  minhasCategorias, comPares, aoAbrirCategorias,
}: Props) {
  // No modo parecida, só aparecem as categorias suas que têm palavras parecidas suficientes
  const minhasVisiveis = config.modo === 'parecida' ? minhasCategorias.filter((c) => comPares.has(c.id)) : minhasCategorias;
  const escolhidaSumiu = config.categoriaId.startsWith('minha-') && !minhasVisiveis.some((c) => c.id === config.categoriaId);
  const maximo = maxImpostores(totalJogadores);
  const impostores = Math.min(config.numImpostores, maximo);
  const mudar = (parte: Partial<Config>) => aoMudar({ ...config, ...parte });
  const pergunta = config.modo === 'pergunta';
  const [maisOpcoes, setMaisOpcoes] = useSalvo<boolean>('impostor:mais-opcoes', false);

  // Resumo do que está valendo nas "Mais opções" (aparece com o bloco fechado)
  const resumo = [
    config.modo === 'classico' ? OPCOES_DICA.find((o) => o.valor === config.dica)?.texto : null,
    pergunta ? null
      : config.rodadas === 'relampago' ? `⚡ ${SEGUNDOS_RELAMPAGO}s`
      : config.rodadas === 'desenho' ? '🎨'
      : config.tempoFala ? `⏱️ ${config.tempoFala}s` : '⏱️ sem tempo',
    config.cumplices && !motivoCumplicesAgora(config, maximo) ? '🤝' : null,
    config.surpresa ? '🎲' : null,
    config.palhaco && totalJogadores >= MIN_JOGADORES_PALHACO ? '🤡' : null,
    testemunhaVale(config, totalJogadores) ? '🔍' : null,
  ].filter(Boolean).join(' · ');

  // Quando um extra não pode ser usado agora, explicamos o porquê.
  const motivoCumplices =
    config.modo !== 'classico' ? 'Só no modo Clássico (nos outros o impostor nem sabe que é)'
    : maximo < 2 ? 'Precisa de 7 jogadores ou mais (para ter 2 impostores)'
    : undefined;
  const motivoPalhaco = totalJogadores < MIN_JOGADORES_PALHACO ? `Precisa de ${MIN_JOGADORES_PALHACO} jogadores ou mais` : undefined;
  const motivoTestemunha =
    totalJogadores < MIN_JOGADORES_TESTEMUNHA ? `Precisa de ${MIN_JOGADORES_TESTEMUNHA} jogadores ou mais`
    : impostores > 1 ? 'Só com 1 impostor'
    : undefined;

  return (
    <div className="tela">
      <Topo
        titulo="🕵️ Impostor"
        aoVoltar={aoVoltar}
        direita={<button className="botao-redondo" onClick={aoVerRegras} aria-label="Como jogar">❓</button>}
      />

      <AvisoNatal />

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
        <span className="rotulo">Modo</span>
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

      {pergunta ? (
        <p className="cartao sutil" style={{ textAlign: 'center' }}>
          💬 Cada um responde escondido. Depois, todos veem a pergunta do grupo e as respostas, e votam em quem destoou. Pegaram o impostor? O grupo vence na hora.
        </p>
      ) : <section className="cartao">
        <span className="rotulo">Rodadas</span>
        <div className="escolhas">
          {RODADAS.map((r) => (
            <button key={r.valor} className={`escolha ${config.rodadas === r.valor ? 'ativa' : ''}`} onClick={() => mudar({ rodadas: r.valor, tempoFala: temposDe(r.valor).includes(config.tempoFala) ? config.tempoFala : 0 })}>
              <span className="escolha-icone">{r.icone}</span>
              <strong>{r.titulo}</strong>
              <small>{r.texto}</small>
            </button>
          ))}
        </div>
      </section>}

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
        {impostores >= 2 && (
          <p className="aviso" style={{ textAlign: 'center', marginTop: 8 }}>
            🎯 Com 2 ou mais, o jogo continua até eliminarem <strong>todos</strong> os impostores!
          </p>
        )}
      </section>

      {!pergunta && <section className="cartao">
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

        {minhasVisiveis.length > 0 && (
          <>
            <span className="rotulo" style={{ marginTop: 12 }}>Suas categorias</span>
            <div className="opcoes">
              {minhasVisiveis.map((c) => (
                <button
                  key={c.id}
                  className={`opcao ${config.categoriaId === c.id ? 'ativa' : ''}`}
                  onClick={() => mudar({ categoriaId: c.id })}
                >
                  {c.icone} {c.nome}
                </button>
              ))}
            </div>
          </>
        )}
        {escolhidaSumiu && (
          <p className="aviso" style={{ marginTop: 8 }}>
            ⚠️ A categoria que vocês escolheram não tem palavras parecidas suficientes (mínimo 3). Será sorteada uma pronta.
          </p>
        )}
        <Botao cor="fantasma" style={{ marginTop: 12, minHeight: 50, fontSize: '1.05rem' }} onClick={aoAbrirCategorias}>
          📝 Minhas categorias
        </Botao>
      </section>}

      {/* Opções menos usadas ficam recolhidas (a tela fica mais curta) */}
      <button
        className={`mais-opcoes ${maisOpcoes ? 'aberto' : ''}`}
        aria-expanded={maisOpcoes}
        onClick={() => setMaisOpcoes(!maisOpcoes)}
      >
        <span className="mais-opcoes-titulo">⚙️ Mais opções</span>
        {!maisOpcoes && <span className="mais-opcoes-resumo">{resumo}</span>}
        <span className="mais-opcoes-seta" aria-hidden>⌄</span>
      </button>

      {maisOpcoes && <div className="mais-opcoes-conteudo">
      {/* A dica só existe no Clássico: no Parecida o impostor nem sabe que é impostor */}
      {config.modo === 'classico' && (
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
      )}

      {!pergunta && temposDe(config.rodadas).length > 0 && <section className="cartao">
        <span className="rotulo">⏱️ Tempo por {config.rodadas === 'perguntas' ? 'pergunta' : config.rodadas === 'mimica' ? 'mímica' : 'fala'}</span>
        <div className="opcoes">
          {temposDe(config.rodadas).map((t) => (
            <button key={t} className={`opcao ${config.tempoFala === t ? 'ativa' : ''}`} onClick={() => mudar({ tempoFala: t })}>
              {t === 0 ? 'Sem tempo' : `${t}s`}
            </button>
          ))}
        </div>
      </section>}

      <span className="rotulo" style={{ margin: '4px 0 -6px' }}>✨ Extras</span>
      <Interruptor
        icone="🤝"
        titulo="Cúmplices"
        descricao={
          config.cumplices && impostores < 2
            ? '⚠️ Escolha 2 impostores ou mais para valer.'
            : 'Com 2 ou mais impostores, cada impostor vê na carta quem é o parceiro.'
        }
        ligado={config.cumplices}
        // Ligar os cúmplices já coloca 2 impostores (se ainda tiver só 1).
        aoMudar={(cumplices) => mudar(cumplices ? { cumplices, numImpostores: Math.max(2, impostores) } : { cumplices })}
        desativado={!!motivoCumplices}
        motivo={motivoCumplices}
      />
      <Interruptor
        icone="🎲"
        titulo="Rodada surpresa"
        descricao="Rara: de vez em quando, ninguém (ou todo mundo) é impostor!"
        ligado={config.surpresa}
        aoMudar={(surpresa) => mudar({ surpresa })}
      />
      <Interruptor
        icone="🤡"
        titulo="Palhaço"
        descricao="Um inocente sabe a palavra, mas ganha se for votado."
        ligado={config.palhaco}
        aoMudar={(palhaco) => mudar({ palhaco })}
        desativado={!!motivoPalhaco}
        motivo={motivoPalhaco}
      />
      <Interruptor
        icone="🔍"
        titulo="Testemunha"
        descricao={
          config.testemunha && impostores > 1
            ? '⚠️ Só vale com 1 impostor: com 2 ou mais, a testemunha não entra.'
            : 'Um inocente sabe quem é o impostor. Se o impostor for pego, ainda pode apontar a testemunha e roubar a vitória!'
        }
        ligado={config.testemunha}
        aoMudar={(testemunha) => mudar(testemunha ? { testemunha, numImpostores: 1 } : { testemunha })}
        desativado={totalJogadores < MIN_JOGADORES_TESTEMUNHA}
        motivo={motivoTestemunha}
      />
      </div>}

      {/* Botão de começar fixo no rodapé: sempre à mão, mesmo com a tela comprida */}
      <div className="rodape-fixo">
        <Botao cor="verde" onClick={aoComecar}>▶️ Sortear e começar</Botao>
      </div>
      <Botao cor="fantasma" onClick={aoVerRegras}>❓ Como jogar</Botao>
    </div>
  );
}
