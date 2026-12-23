// ============================================================
// Mímica: controla as fases do jogo.
// configurar (times) -> vez de um time -> mímica -> resumo -> (próxima vez | fim)
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { embaralhar } from '../../lib/sorteio';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { painelDosTimes, placarDeTimes } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { montarBaralho, type Carta } from '../../lib/baralho';
import { ajustarTimes, maxTimes, type Time } from '../../lib/times';
import { CATEGORIAS } from '../../data/palavras';
import { CATEGORIA_NATAL } from '../../data/natal';
import { misturarBaralhos } from '../../lib/natal';
import { useAjustes } from '../../lib/ajustes';
import { paraCategoria, podeJogar, useCategoriasPersonalizadas } from '../../lib/categoriasPersonalizadas';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import { CONFIG_PADRAO_MIMICA, quemJoga, timesVencedores, totalDeVezes } from './logic';
import type { ConfigMimica, Jogada, PlacarMimica, PontosTimes } from './types';
import RegrasMimica from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import VezScreen from './screens/VezScreen';
import AtuandoScreen from './screens/AtuandoScreen';
import ResumoScreen from './screens/ResumoScreen';
import FimTimes from '../../components/FimTimes';

type Fase =
  | { nome: 'config' }
  | { nome: 'vez' }
  | { nome: 'atuando' }
  | { nome: 'resumo'; jogadas: Jogada[] }
  | { nome: 'fim'; vencedores: number[] };

type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function MimicaGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigMimica>('mimica:config', CONFIG_PADRAO_MIMICA);
  const config: ConfigMimica = { ...CONFIG_PADRAO_MIMICA, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarMimica>('mimica:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('mimica:usadas', []);
  // Times ficam salvos para todos os jogos em equipe (chave "times")
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = ajustarTimes(timesSalvos, jogadores, quantosTimes);
  const [minhas] = useCategoriasPersonalizadas();
  const categorias = [...CATEGORIAS, ...minhas.filter(podeJogar).map(paraCategoria)];

  // 🎄 Pacote de Natal (opcional): entra no lugar das categorias, ou misturado com elas
  const { natal } = useAjustes().ajustes;
  const novoBaralho = () => misturarBaralhos(
    montarBaralho(categorias, config.categorias, usadas), montarBaralho([CATEGORIA_NATAL], [CATEGORIA_NATAL.id], usadas), natal,
  );

  const salva = usePartidaSalva<{ fase: Fase; baralho: Carta[]; posicao: number; vez: number; pontos: PontosTimes; timesDaPartida: Time[] }>(); // 💾 continuando uma partida que parou no meio?
  // (as cartas que faltam são embaralhadas de novo: alguém pode ter visto as primeiras)
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [baralho, setBaralho] = useState<Carta[]>(() => embaralhar(salva?.baralho.slice(salva.posicao) ?? []));
  const [posicao, setPosicao] = useState(0);
  const [vez, setVez] = useState(salva?.vez ?? 0);
  const [pontos, setPontos] = useState<PontosTimes>(salva?.pontos ?? []);
  // Os times "congelam" no começo da partida (mudar a lista no meio não bagunça o jogo)
  const [timesDaPartida, setTimesDaPartida] = useState<Time[]>(salva?.timesDaPartida ?? times);

  const { indiceTime, ator } = quemJoga(timesDaPartida, vez);
  const total = totalDeVezes(timesDaPartida, config);
  const rodada = Math.floor(vez / timesDaPartida.length) + 1;

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, baralho, posicao, vez, pontos, timesDaPartida }, [fase], situacaoDaFase(fase.nome, ['atuando']), `Rodada ${rodada} de ${config.rodadas}`);

  useEffect(() => {
    const aoSumir = () => { if (document.visibilityState === 'hidden' && fase.nome === 'atuando') setJanela('pausa'); };
    document.addEventListener('visibilitychange', aoSumir);
    return () => document.removeEventListener('visibilitychange', aoSumir);
  }, [fase.nome]);

  function novaPartida() {
    setTimesSalvos(times);
    setTimesDaPartida(times);
    setBaralho(novoBaralho());
    setPosicao(0);
    setVez(0);
    setPontos(times.map(() => 0));
    setJanela(null);
    setFase({ nome: 'vez' });
  }

  function comecarVez() {
    if (baralho.length - posicao < 40) {
      setBaralho(novoBaralho());
      setPosicao(0);
    }
    setFase({ nome: 'atuando' });
  }

  function fimDaVez(jogadas: Jogada[]) {
    setPosicao(posicao + jogadas.length);
    setUsadas([...usadas, ...jogadas.map((j) => j.carta.palavra)].slice(-200));
    const novos = [...pontos];
    novos[indiceTime] += jogadas.filter((j) => j.acertou).length;
    setPontos(novos);
    setFase({ nome: 'resumo', jogadas });
  }

  function depoisDoResumo() {
    if (vez + 1 >= total) {
      const ganharam = timesVencedores(pontos);
      if (ganharam.length > 0) {
        const novo = { ...placar };
        for (const i of ganharam) for (const j of timesDaPartida[i].jogadores) novo[j] = (novo[j] ?? 0) + 1;
        setPlacar(novo);
      }
      setFase({ nome: 'fim', vencedores: ganharam });
      return;
    }
    setVez(vez + 1);
    setFase({ nome: 'vez' });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  const timeDaVez = timesDaPartida[indiceTime];
  usePlacarNaTv(emPartida ? placarDeTimes(timesDaPartida, pontos) : null);
  usePainel(
    fase.nome === 'atuando' ? { etapa: `Rodada ${rodada} de ${config.rodadas}`, time: timeDaVez, chamada: '🎭 Fazendo mímica', pessoas: [ator], texto: `Só o time ${timeDaVez.nome} adivinha!` }
      : fase.nome === 'resumo' ? { time: timeDaVez, chamada: `${ator} fez a mímica`, itens: fase.jogadas.map((j) => ({ rotulo: j.acertou ? '✅' : j.tempo ? '⏰' : '⏭️', texto: j.carta.palavra })) }
        : fase.nome === 'fim' ? painelDosTimes(timesDaPartida, fase.vencedores) : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasMimica />
          <Botao onClick={() => setJanela(emPartida ? 'pausa' : null)}>Entendi!</Botao>
        </Janela>
      )}
      {janela === 'pausa' && (
        <Janela titulo="⏸️ Pausa" aoFechar={() => setJanela(null)}>
          <Botao cor="verde" onClick={() => setJanela(null)}>▶️ Continuar</Botao>
          <Botao cor="branco" onClick={() => setJanela('regras')}>❓ Como jogar</Botao>
          <Botao cor="vermelho" onClick={() => setJanela('confirmar-sair')}>🚪 Sair da partida</Botao>
        </Janela>
      )}
      {janela === 'confirmar-sair' && (
        <Confirmar
          titulo="🚪 Sair da partida?"
          mensagem="A partida atual será perdida."
          textoSim="Sim, sair"
          aoConfirmar={() => { setJanela(null); setFase({ nome: 'config' }); }}
          aoCancelar={() => setJanela('pausa')}
        />
      )}
    </>
  );

  if (fase.nome === 'config') {
    return (
      <>
        <ConfigScreen
          jogadores={jogadores}
          categorias={categorias}
          config={config}
          times={times}
          aoMudar={setConfig}
          aoMudarTimes={setTimesSalvos}
          aoComecar={novaPartida}
          aoVoltar={aoSair}
          aoVerRegras={() => setJanela('regras')}
        />
        {janelas}
      </>
    );
  }

  return (
    <>
      <div className="topo">
        <span className="sutil">🎭 Mímica</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'vez' && (
        <VezScreen
          times={timesDaPartida}
          pontos={pontos}
          indiceTime={indiceTime}
          ator={ator}
          rodada={rodada}
          totalRodadas={config.rodadas}
          aoComecar={comecarVez}
        />
      )}
      {fase.nome === 'atuando' && (
        <AtuandoScreen
          key={vez}
          cartas={baralho.slice(posicao)}
          tempo={config.tempo}
          time={timesDaPartida[indiceTime]}
          pausado={janela !== null}
          aoTerminar={fimDaVez}
        />
      )}
      {fase.nome === 'resumo' && (
        <ResumoScreen
          time={timesDaPartida[indiceTime]}
          ator={ator}
          jogadas={fase.jogadas}
          times={timesDaPartida}
          pontos={pontos}
          textoContinuar={vez + 1 >= total ? '🏆 Ver resultado' : `▶️ Próximo: Time ${timesDaPartida[(vez + 1) % timesDaPartida.length].nome}`}
          aoContinuar={depoisDoResumo}
        />
      )}
      {fase.nome === 'fim' && (
        <FimTimes
          times={timesDaPartida}
          pontos={pontos}
          vencedores={fase.vencedores}
          aoJogarDeNovo={novaPartida}
          aoSair={() => setFase({ nome: 'config' })}
        />
      )}
      {janelas}
    </>
  );
}
