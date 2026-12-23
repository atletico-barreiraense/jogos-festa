// ============================================================
// Quem sou eu?: controla as fases do jogo.
// configurar -> vez de alguém -> celular na testa -> resumo -> (próxima vez | fim)
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { embaralhar } from '../../lib/sorteio';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { painelDosTimes, placarDePessoas, placarDeTimes, SELO_TV } from '../../lib/painel';
import { plural } from '../../lib/texto';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { pedirPermissaoMovimento } from '../../lib/queda';
import { CATEGORIAS } from '../../data/palavras';
import { CATEGORIA_NATAL } from '../../data/natal';
import { misturarBaralhos } from '../../lib/natal';
import { useAjustes } from '../../lib/ajustes';
import { paraCategoria, podeJogar, useCategoriasPersonalizadas } from '../../lib/categoriasPersonalizadas';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import FimTimes from '../../components/FimTimes';
import { ajustarTimes, maxTimes, pontosDosTimes, type Time } from '../../lib/times';
import { quemJoga, timesVencedores } from '../mimica/logic';
import {
  CONFIG_PADRAO_QUEMSOU, contarAcertos, corrigirJogada, jogadorDaVez, montarBaralho, vencedores, vezesPorRodada,
} from './logic';
import type { Carta, ConfigQuemSou, Jogada, PlacarQuemSou, Totais } from './types';
import RegrasQuemSou from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import VezScreen from './screens/VezScreen';
import JogandoScreen from './screens/JogandoScreen';
import ResumoScreen from './screens/ResumoScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'vez' }
  | { nome: 'jogando' }
  | { nome: 'resumo'; jogadas: Jogada[] }
  | { nome: 'fim'; vencedores: string[] }
  | { nome: 'fim-times'; vencedores: number[] };

type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function QuemSouGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigQuemSou>('quemsou:config', CONFIG_PADRAO_QUEMSOU);
  const config: ConfigQuemSou = { ...CONFIG_PADRAO_QUEMSOU, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarQuemSou>('quemsou:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('quemsou:usadas', []);
  const [minhas] = useCategoriasPersonalizadas();
  const categorias = [...CATEGORIAS, ...minhas.filter(podeJogar).map(paraCategoria)];

  // 🎄 Pacote de Natal (opcional): entra no lugar das categorias, ou misturado com elas
  const { natal } = useAjustes().ajustes;
  const novoBaralho = () => misturarBaralhos(
    montarBaralho(categorias, config.categorias, usadas), montarBaralho([CATEGORIA_NATAL], [CATEGORIA_NATAL.id], usadas), natal,
  );

  const salva = usePartidaSalva<{ fase: Fase; baralho: Carta[]; posicao: number; vez: number; totais: Totais; timesDaPartida: Time[] | null }>(); // 💾 continuando uma partida que parou no meio?
  // (as cartas que faltam são embaralhadas de novo: alguém pode ter visto as primeiras)
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [baralho, setBaralho] = useState<Carta[]>(() => embaralhar(salva?.baralho.slice(salva.posicao) ?? []));
  const [posicao, setPosicao] = useState(0);     // próxima carta do baralho
  const [vez, setVez] = useState(salva?.vez ?? 0);             // 0, 1, 2… (todas as vezes de todas as rodadas)
  const [totais, setTotais] = useState<Totais>(salva?.totais ?? {});

  // Em times (opcional): os mesmos times da Mímica. Ficam "congelados" durante a partida.
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const podeTimes = maxTimes(jogadores.length) >= 2;
  const times = podeTimes ? ajustarTimes(timesSalvos, jogadores, Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length))) : [];
  const [timesDaPartida, setTimesDaPartida] = useState<Time[] | null>(salva?.timesDaPartida ?? null);

  const porRodada = vezesPorRodada(jogadores, timesDaPartida);
  const totalVezes = porRodada * config.rodadas;
  const jogador = jogadorDaVez(jogadores, timesDaPartida, vez);
  const rodada = Math.floor(vez / porRodada) + 1;
  const timeDaVez = timesDaPartida ? timesDaPartida[quemJoga(timesDaPartida, vez).indiceTime] : null;

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, baralho, posicao, vez, totais, timesDaPartida }, [fase], situacaoDaFase(fase.nome, ['jogando']), `Rodada ${rodada} de ${config.rodadas}`);

  // App em segundo plano no meio da vez: pausa
  useEffect(() => {
    const aoSumir = () => { if (document.visibilityState === 'hidden' && fase.nome === 'jogando') setJanela('pausa'); };
    document.addEventListener('visibilitychange', aoSumir);
    return () => document.removeEventListener('visibilitychange', aoSumir);
  }, [fase.nome]);

  function novaPartida() {
    void pedirPermissaoMovimento();
    const emTimes = podeTimes && config.modo === 'times';
    if (emTimes) setTimesSalvos(times);
    setTimesDaPartida(emTimes ? times : null);
    setBaralho(novoBaralho());
    setPosicao(0);
    setVez(0);
    setTotais(Object.fromEntries(jogadores.map((j) => [j, 0])));
    setJanela(null);
    setFase({ nome: 'vez' });
  }

  function comecarVez() {
    void pedirPermissaoMovimento();
    // Se o baralho estiver acabando, embaralha de novo
    if (baralho.length - posicao < 40) {
      setBaralho(novoBaralho());
      setPosicao(0);
    }
    setFase({ nome: 'jogando' });
  }

  function fimDaVez(jogadas: Jogada[]) {
    setPosicao(posicao + jogadas.length);
    setUsadas([...usadas, ...jogadas.map((j) => j.carta.palavra)].slice(-200));
    setTotais({ ...totais, [jogador]: (totais[jogador] ?? 0) + contarAcertos(jogadas) });
    setFase({ nome: 'resumo', jogadas });
  }

  // O sensor errou? Tocar numa palavra do resumo corrige (e acerta a soma)
  function corrigir(indice: number) {
    if (fase.nome !== 'resumo') return;
    const jogadas = corrigirJogada(fase.jogadas, indice);
    setTotais({ ...totais, [jogador]: (totais[jogador] ?? 0) + contarAcertos(jogadas) - contarAcertos(fase.jogadas) });
    setFase({ nome: 'resumo', jogadas });
  }

  function depoisDoResumo() {
    if (vez + 1 >= totalVezes) {
      const timesGanharam = timesDaPartida ? timesVencedores(pontosDosTimes(timesDaPartida, totais)) : [];
      const ganharam = timesDaPartida ? timesGanharam.flatMap((i) => timesDaPartida[i].jogadores) : vencedores(totais);
      if (ganharam.length > 0) {
        const novo = { ...placar };
        for (const g of ganharam) novo[g] = (novo[g] ?? 0) + 1;
        setPlacar(novo);
      }
      setFase(timesDaPartida ? { nome: 'fim-times', vencedores: timesGanharam } : { nome: 'fim', vencedores: ganharam });
      return;
    }
    setVez(vez + 1);
    setFase({ nome: 'vez' });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(!emPartida ? null : timesDaPartida ? placarDeTimes(timesDaPartida, pontosDosTimes(timesDaPartida, totais)) : placarDePessoas(jogadores, totais));
  usePainel(
    fase.nome === 'jogando' ? { etapa: `Rodada ${rodada} de ${config.rodadas}`, time: timeDaVez, chamada: '🙈 Quem adivinha', pessoas: [jogador], texto: timeDaVez ? `Só o time ${timeDaVez.nome} dá dicas!` : 'Deem dicas da palavra que está na testa!' }
      : fase.nome === 'resumo' ? { chamada: `${jogador} fez ${plural(contarAcertos(fase.jogadas), 'acerto', 'acertos')}`, itens: fase.jogadas.map((j) => ({ rotulo: SELO_TV[j.resultado], texto: j.carta.palavra })) }
        : fase.nome === 'fim' ? { chamada: fase.vencedores.length ? '🏆 Venceu a partida' : 'Ninguém pontuou desta vez', pessoas: fase.vencedores, festa: fase.vencedores.length > 0 }
          : fase.nome === 'fim-times' && timesDaPartida ? painelDosTimes(timesDaPartida, fase.vencedores) : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasQuemSou />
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
          mensagem="A partida atual será perdida (as vitórias continuam salvas)."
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
          placar={placar}
          times={times}
          aoMudarTimes={setTimesSalvos}
          aoMudar={setConfig}
          aoComecar={novaPartida}
          aoVoltar={aoSair}
          aoVerRegras={() => setJanela('regras')}
        />
        {janelas}
      </>
    );
  }

  if (fase.nome === 'jogando') {
    return (
      <>
        <JogandoScreen
          key={vez}
          cartas={baralho.slice(posicao)}
          tempo={config.tempo}
          pausado={janela !== null}
          aoPausar={() => setJanela('pausa')}
          aoTerminar={fimDaVez}
        />
        {janelas}
      </>
    );
  }

  return (
    <>
      <div className="topo">
        <span className="sutil">🙈 Quem sou eu?</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'vez' && (
        <VezScreen jogador={jogador} rodada={rodada} totalRodadas={config.rodadas} totais={totais} jogadores={jogadores} times={timesDaPartida} time={timeDaVez} aoComecar={comecarVez} />
      )}
      {fase.nome === 'resumo' && (
        <ResumoScreen
          jogador={jogador}
          jogadas={fase.jogadas}
          textoContinuar={vez + 1 >= totalVezes ? '🏆 Ver resultado' : `▶️ Próximo: ${jogadorDaVez(jogadores, timesDaPartida, vez + 1)}`}
          aoCorrigir={corrigir}
          aoContinuar={depoisDoResumo}
        />
      )}
      {fase.nome === 'fim-times' && timesDaPartida && (
        <FimTimes
          times={timesDaPartida}
          pontos={pontosDosTimes(timesDaPartida, totais)}
          vencedores={fase.vencedores}
          aoJogarDeNovo={novaPartida}
          aoSair={() => setFase({ nome: 'config' })}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen
          vencedores={fase.vencedores}
          jogadores={jogadores}
          totais={totais}
          placar={placar}
          aoJogarDeNovo={novaPartida}
          aoSair={() => setFase({ nome: 'config' })}
        />
      )}
      {janelas}
    </>
  );
}
