// ============================================================
// Controla as fases do jogo do Impostor:
// configurar -> revelar papéis -> falas -> votação -> resultado
// Também cuida do menu de pausa, do botão voltar e da tela acesa.
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDePessoas } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { vibrar } from '../../lib/sons';
import {
  avaliarRodada, calcularPontos, CONFIG_PADRAO, cumplicesValem, desfechoDe, ELIMINACAO_INICIAL, maisVotados,
  maxImpostores, MAX_HISTORICO, NINGUEM, novaPartida, PARTIDAS_ENTRE_SURPRESAS, registrarPartida, somarPlacar,
  usaEliminacao, vivos,
} from './logic';
import EliminacaoScreen from './screens/EliminacaoScreen';
import CategoriasScreen from '../../screens/CategoriasScreen';
import { CATEGORIAS, PARECIDAS } from '../../data/palavras';
import { CATEGORIA_NATAL, PARECIDAS_NATAL } from '../../data/natal';
import { vezDoNatal } from '../../lib/natal';
import { useAjustes } from '../../lib/ajustes';
import {
  MIN_PARES, paraCategoria, paresDe, podeJogar, useCategoriasPersonalizadas,
} from '../../lib/categoriasPersonalizadas';
import { nomeCandidato } from './screens/Candidato';
import type { Config, Decisao, Desfecho, EstadoEliminacao, Partida, Placar, RegistroPartida, Resultado, Votos } from './types';
import ConfigScreen from './screens/ConfigScreen';
import RevealScreen from './screens/RevealScreen';
import TalkScreen from './screens/TalkScreen';
import DesenhoScreen from './screens/DesenhoScreen';
import RespostasScreen from './screens/RespostasScreen';
import VoteScreen from './screens/VoteScreen';
import ResultScreen from './screens/ResultScreen';
import PlacarScreen from './screens/PlacarScreen';
import Regras from './Regras';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';

type Fase =
  | { nome: 'config' }
  | { nome: 'placar' }
  | { nome: 'categorias' }   // "Minhas categorias"
  | { nome: 'revelar' }
  | { nome: 'falas' }
  | { nome: 'votacao' }
  | { nome: 'aviso-empate'; empatados: string[] }
  | { nome: 'desempate'; empatados: string[] }
  | { nome: 'resultado'; resultado: Resultado }
  | { nome: 'eliminacao'; eliminado: string | null };   // modo eliminação: entre uma votação e outra

// Janelas que podem aparecer por cima da tela
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair' | 'confirmar-recomecar';

export default function ImpostorGame({ jogadores, aoSair }: PropsDoJogo) {
  // Coisas salvas no aparelho:
  const [configSalva, setConfig] = useSalvo<Config>('impostor:config', CONFIG_PADRAO);
  // Configurações salvas por versões antigas não têm os campos novos: completamos com o padrão.
  const config: Config = { ...CONFIG_PADRAO, ...configSalva };
  // Rodada surpresa: quantas partidas normais desde a última (começa liberada).
  const [desdeSurpresa, setDesdeSurpresa] = useSalvo<number>('impostor:desde-surpresa', PARTIDAS_ENTRE_SURPRESAS);
  const [usadas, setUsadas] = useSalvo<string[]>('impostor:usadas', []);
  const [placar, setPlacar] = useSalvo<Placar>('impostor:placar', {});
  const [historico, setHistorico] = useSalvo<RegistroPartida[]>('impostor:historico', []);
  const [minhas, setMinhas] = useCategoriasPersonalizadas();
  // Categorias que dá para jogar: as prontas + as personalizadas com palavras suficientes
  const minhasJogaveis = minhas.filter(podeJogar);
  const categorias = [...CATEGORIAS, ...minhasJogaveis.map(paraCategoria)];
  const pares = {
    ...PARECIDAS,
    ...Object.fromEntries(minhasJogaveis.map((c) => [c.id, paresDe(c).length >= MIN_PARES ? paresDe(c) : []])),
  };
  const { ajustes } = useAjustes();
  // Coisas só desta partida:
  const salva = usePartidaSalva<{ fase: Fase; partida: Partida | null; eliminacao: EstadoEliminacao; numVotacao: number; respostas: Record<string, string> | null }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [partida, setPartida] = useState<Partida | null>(salva?.partida ?? null);
  const [decisao, setDecisao] = useState<Decisao | null>(null);
  const [janela, setJanela] = useState<JanelaAberta>(null);
  // Modo eliminação (2+ impostores): quem já saiu e os votos certos até agora
  const [eliminacao, setEliminacao] = useState<EstadoEliminacao>(salva?.eliminacao ?? ELIMINACAO_INICIAL);
  const [numVotacao, setNumVotacao] = useState(salva?.numVotacao ?? 1); // 1ª votação, 2ª votação...
  // Modo "Pergunta diferente": as respostas de cada um (escritas uma vez só por partida)
  const [respostas, setRespostas] = useState<Record<string, string> | null>(salva?.respostas ?? null);

  const emPartida = fase.nome !== 'config' && fase.nome !== 'placar' && fase.nome !== 'categorias';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);

  // Botão voltar do celular: fecha janelas, abre a pausa no meio da partida
  // ou volta uma tela fora dela.
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else if (fase.nome === 'placar' || fase.nome === 'categorias') setFase({ nome: 'config' });
    else aoSair();
  });
  useGuardarPartida({ fase, partida, eliminacao, numVotacao, respostas }, [fase, eliminacao, respostas, decisao], !emPartida ? 'fora' : decisao ? 'acabou' : 'guardar', numVotacao > 1 ? `${numVotacao}ª votação` : 'Papéis já sorteados');

  function comecar() {
    // 🎄 Pacote de Natal (opcional): esta partida é com a categoria de Natal?
    const configDaPartida = vezDoNatal(ajustes.natal) ? { ...config, categoriaId: CATEGORIA_NATAL.id } : config;
    const nova = novaPartida(jogadores, configDaPartida, usadas, {
      podeSurpresa: desdeSurpresa >= PARTIDAS_ENTRE_SURPRESAS,
      categorias: [...categorias, CATEGORIA_NATAL],
      pares: { ...pares, [CATEGORIA_NATAL.id]: PARECIDAS_NATAL },
    });
    setDesdeSurpresa(nova.surpresa ? 0 : desdeSurpresa + 1);
    setUsadas([...usadas, nova.palavra.palavra].slice(-150)); // guarda só as últimas 150
    setPartida(nova);
    setDecisao(null);
    setEliminacao(ELIMINACAO_INICIAL);
    setNumVotacao(1);
    setRespostas(null);
    setJanela(null);
    setFase({ nome: 'revelar' });
  }

  // Primeira votação terminou: um mais votado, ou empate?
  function fimDaVotacao(votos: Votos) {
    const topo = maisVotados(votos);
    if (topo.length === 1) setFase({ nome: 'resultado', resultado: { votos, acusado: topo[0] } });
    else {
      vibrar('empate');
      setFase({ nome: 'aviso-empate', empatados: topo });
    }
  }

  // Desempate: se empatar de novo, ninguém é acusado.
  function fimDoDesempate(votos: Votos) {
    const topo = maisVotados(votos);
    setFase({ nome: 'resultado', resultado: { votos, acusado: topo.length === 1 ? topo[0] : null } });
  }

  function decidir(resultado: Resultado, impostorAcertou: boolean, apontada: string | null = null) {
    if (!partida || decisao) return; // garante que os pontos só entram uma vez

    let ganhos: Placar;
    let desfecho: Desfecho;
    let eliminados: string[] = [];

    if (usaEliminacao(partida)) {
      // 2+ impostores: a partida só acaba quando eliminarem todos (ou os impostores vencerem)
      const rodada = avaliarRodada(partida, eliminacao, resultado.votos, resultado.acusado, impostorAcertou);
      setEliminacao(rodada.estado);
      if (!rodada.fim) {
        setNumVotacao(numVotacao + 1);
        setFase({ nome: 'eliminacao', eliminado: rodada.eliminado });
        return;
      }
      ({ ganhos, desfecho } = rodada);
      eliminados = rodada.estado.eliminados;
    } else {
      ganhos = calcularPontos(partida, resultado.votos, resultado.acusado, impostorAcertou, apontada);
      desfecho = desfechoDe(partida, resultado.acusado, impostorAcertou, apontada);
    }

    setDecisao({ impostorAcertou, ganhos, desfecho, eliminados, apontada });
    setPlacar(somarPlacar(placar, ganhos));
    const registro = registrarPartida(partida, resultado.acusado, impostorAcertou, ganhos, { desfecho, eliminados, apontada });
    setHistorico([...historico, registro].slice(-MAX_HISTORICO)); // guarda só as últimas partidas
  }

  // Quem ainda está no jogo (no modo eliminação, quem já saiu não fala nem vota)
  const noJogo = partida ? vivos(partida, eliminacao.eliminados) : [];

  // Janelas por cima da tela (pausa, regras, confirmações)
  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida && jogadores.some((j) => placar[j]) ? placarDePessoas(jogadores, placar) : null);
  usePainel(
    fase.nome === 'aviso-empate'
      ? { emojis: '⚖️', titulo: 'Empate!', pessoas: fase.empatados.filter((n) => n !== NINGUEM), texto: 'Vamos votar de novo, só entre eles.' }
      : fase.nome === 'eliminacao' && partida
        ? fase.eliminado === null
          ? { emojis: '⚖️', titulo: 'Empate!', texto: 'Ninguém saiu desta vez.' }
          : { chamada: 'Saiu do jogo', pessoas: [fase.eliminado], titulo: partida.impostores.includes(fase.eliminado) ? '🎯 Era impostor!' : '😱 Era inocente!', texto: 'Ainda tem impostor entre vocês…' }
        : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <Regras />
          <Botao onClick={() => setJanela(emPartida ? 'pausa' : null)}>Entendi!</Botao>
        </Janela>
      )}
      {janela === 'pausa' && (
        <Janela titulo="⏸️ Pausa" aoFechar={() => setJanela(null)}>
          <Botao cor="verde" onClick={() => setJanela(null)}>▶️ Continuar</Botao>
          <Botao cor="branco" onClick={() => setJanela('regras')}>❓ Como jogar</Botao>
          <Botao cor="laranja" onClick={() => setJanela('confirmar-recomecar')}>🔁 Sortear outra palavra</Botao>
          <Botao cor="vermelho" onClick={() => setJanela('confirmar-sair')}>🚪 Sair da partida</Botao>
        </Janela>
      )}
      {janela === 'confirmar-recomecar' && (
        <Confirmar
          titulo="🔁 Recomeçar?"
          mensagem="Uma nova palavra e novos impostores serão sorteados. Esta partida não vale pontos."
          textoSim="Sim, sortear de novo"
          aoConfirmar={comecar}
          aoCancelar={() => setJanela('pausa')}
        />
      )}
      {janela === 'confirmar-sair' && (
        <Confirmar
          titulo="🚪 Sair da partida?"
          mensagem="A partida atual será perdida (o placar continua salvo)."
          textoSim="Sim, sair"
          aoConfirmar={() => { setJanela(null); setFase({ nome: 'config' }); }}
          aoCancelar={() => setJanela('pausa')}
        />
      )}
    </>
  );

  if (fase.nome === 'placar') {
    return (
      <PlacarScreen
        jogadores={jogadores}
        placar={placar}
        historico={historico}
        aoZerar={() => { setPlacar({}); setHistorico([]); }}
        aoVoltar={() => setFase({ nome: 'config' })}
      />
    );
  }

  if (fase.nome === 'categorias') {
    return (
      <CategoriasScreen
        minhas={minhas}
        setMinhas={(lista) => {
          setMinhas(lista);
          // Se a categoria escolhida foi apagada, volta para "Aleatória"
          if (config.categoriaId.startsWith('minha-') && !lista.some((c) => c.id === config.categoriaId)) {
            setConfig({ ...config, categoriaId: 'aleatoria' });
          }
        }}
        aoVoltar={() => setFase({ nome: 'config' })}
      />
    );
  }

  if (fase.nome === 'config' || !partida) {
    return (
      <>
        <ConfigScreen
          totalJogadores={jogadores.length}
          config={config}
          aoMudar={setConfig}
          aoComecar={comecar}
          aoVoltar={aoSair}
          aoVerPlacar={() => setFase({ nome: 'placar' })}
          aoVerRegras={() => setJanela('regras')}
          minhasCategorias={minhasJogaveis.map(paraCategoria)}
          comPares={new Set(Object.keys(pares).filter((id) => pares[id].length > 0))}
          aoAbrirCategorias={() => setFase({ nome: 'categorias' })}
        />
        {janelas}
      </>
    );
  }

  return (
    <>
      {/* Barrinha do topo com o botão de pausa, em todas as fases da partida */}
      <div className="topo">
        <span className="sutil">🕵️ Impostor</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {telaDaFase()}
      {janelas}
    </>
  );

  function telaDaFase() {
    if (!partida) return null;
    switch (fase.nome) {
      case 'revelar':
        return (
          <RevealScreen
            partida={partida}
            dica={config.dica}
            rodadas={config.rodadas}
            cumplices={cumplicesValem(config, jogadores.length)}
            numImpostores={Math.min(config.numImpostores, maxImpostores(jogadores.length))}
            aoTerminar={() => setFase({ nome: 'falas' })}
          />
        );

      case 'falas':
        if (partida.modo === 'pergunta') {
          return (
            <RespostasScreen
              partida={partida}
              vivos={noJogo}
              respostas={respostas}
              aoResponder={setRespostas}
              aoVotar={() => setFase({ nome: 'votacao' })}
            />
          );
        }
        if (config.rodadas === 'desenho') {
          return (
            <DesenhoScreen
              key={numVotacao}
              ordem={partida.ordemFala.filter((j) => noJogo.includes(j))}
              aoVotar={() => setFase({ nome: 'votacao' })}
            />
          );
        }
        return (
          <TalkScreen
            key={numVotacao}
            ordemFala={partida.ordemFala.filter((j) => noJogo.includes(j))}
            rodadas={config.rodadas}
            tempoFala={config.tempoFala}
            pausado={janela !== null}
            aoVotar={() => setFase({ nome: 'votacao' })}
          />
        );

      case 'votacao':
        return (
          <VoteScreen
            key="votacao"
            eleitores={noJogo}
            // Com a rodada surpresa ligada, sempre existe a opção "Ninguém é impostor"
            // (em toda partida, para não entregar quando é surpresa). Só na 1ª votação.
            candidatos={config.surpresa && numVotacao === 1 ? [...noJogo, NINGUEM] : noJogo}
            desempate={false}
            aoTerminar={fimDaVotacao}
          />
        );

      case 'aviso-empate':
        return (
          <div className="tela tela-centro">
            <div className="emoji-grande balancar">⚖️</div>
            <h1>Empate!</h1>
            <p style={{ fontSize: '1.3rem' }}>Ficaram empatados: <strong>{fase.empatados.map(nomeCandidato).join(', ')}</strong></p>
            <p>
              Vamos votar de novo, só entre eles. Se empatar outra vez,{' '}
              {usaEliminacao(partida) ? 'ninguém sai e o jogo continua.' : 'ninguém é acusado.'}
            </p>
            <Botao className="empurra" onClick={() => setFase({ nome: 'desempate', empatados: fase.empatados })}>
              Começar desempate
            </Botao>
          </div>
        );

      case 'desempate':
        return <VoteScreen key="desempate" eleitores={noJogo} candidatos={fase.empatados} desempate aoTerminar={fimDoDesempate} />;

      case 'eliminacao':
        return (
          <EliminacaoScreen
            partida={partida}
            eliminado={fase.eliminado}
            eliminados={eliminacao.eliminados}
            numVotacao={numVotacao}
            aoContinuar={() => setFase({ nome: 'falas' })}
          />
        );

      case 'resultado':
        return (
          <ResultScreen
            partida={partida}
            resultado={fase.resultado}
            decisao={decisao}
            placar={placar}
            aoDecidir={(acertou, apontada) => decidir(fase.resultado, acertou, apontada ?? null)}
            aoJogarDeNovo={comecar}
            aoSair={() => setFase({ nome: 'config' })}
            aoVerPlacar={() => setFase({ nome: 'placar' })}
          />
        );
      default:
        return null;
    }
  }
}
