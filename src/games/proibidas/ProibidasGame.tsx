// ============================================================
// Palavras proibidas: controla as fases do jogo.
// configurar (times) -> vez de um time -> explicando -> resumo -> (próxima vez | fim)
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
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { ajustarTimes, maxTimes, pontosDosTimes, type Time } from '../../lib/times';
import { PROIBIDAS_NATAL } from '../../data/natal';
import { misturarBaralhos } from '../../lib/natal';
import { useAjustes } from '../../lib/ajustes';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import FimTimes from '../../components/FimTimes';
import { quemJoga, timesVencedores } from '../mimica/logic';
import { vencedores } from '../quemsou/logic';
import FimScreen from '../quemsou/screens/FimScreen';
import NaTesta from '../../components/NaTesta';
import { pedirPermissaoMovimento } from '../../lib/queda';
import CartaNaTesta from './CartaNaTesta';
import { CONFIG_PADRAO_PROIBIDAS, corrigirJogada, montarBaralhoProibidas, pontosDaVez } from './logic';
import type { CartaProibida, ConfigProibidas, JogadaProibida, PlacarProibidas } from './types';
import RegrasProibidas from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import VezScreen from './screens/VezScreen';
import ExplicandoScreen from './screens/ExplicandoScreen';
import ResumoScreen from './screens/ResumoScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'vez' }
  | { nome: 'explicando' }
  | { nome: 'resumo'; jogadas: JogadaProibida[] }
  | { nome: 'fim'; vencedores: string[] }
  | { nome: 'fim-times'; vencedores: number[] };

type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function ProibidasGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigProibidas>('proibidas:config', CONFIG_PADRAO_PROIBIDAS);
  const config: ConfigProibidas = { ...CONFIG_PADRAO_PROIBIDAS, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarProibidas>('proibidas:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('proibidas:usadas', []);
  // Os mesmos times da Mímica (chave "times")
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const podeTimes = maxTimes(jogadores.length) >= 2;
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = podeTimes ? ajustarTimes(timesSalvos, jogadores, quantosTimes) : [];

  // 🎄 Pacote de Natal (opcional)
  const { natal } = useAjustes().ajustes;
  const novoBaralho = () => misturarBaralhos(montarBaralhoProibidas(usadas), montarBaralhoProibidas(usadas, PROIBIDAS_NATAL), natal);

  const salva = usePartidaSalva<{ fase: Fase; baralho: CartaProibida[]; posicao: number; vez: number; totais: Record<string, number>; timesDaPartida: Time[] | null }>(); // 💾 continuando uma partida que parou no meio?
  // (as cartas que faltam são embaralhadas de novo: alguém pode ter visto as primeiras)
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [baralho, setBaralho] = useState<CartaProibida[]>(() => embaralhar(salva?.baralho.slice(salva.posicao) ?? []));
  const [posicao, setPosicao] = useState(0);
  const [vez, setVez] = useState(salva?.vez ?? 0);
  const [totais, setTotais] = useState<Record<string, number>>(salva?.totais ?? {}); // pontos de cada pessoa (o time soma os seus)
  const [timesDaPartida, setTimesDaPartida] = useState<Time[] | null>(salva?.timesDaPartida ?? null); // null = cada um por si

  // De quem é a vez: na testa, é quem adivinha; na mão, é quem explica
  const atorDa = (v: number) => (timesDaPartida ? quemJoga(timesDaPartida, v).ator : jogadores[v % jogadores.length]);
  const ator = atorDa(vez);
  const time = timesDaPartida ? timesDaPartida[quemJoga(timesDaPartida, vez).indiceTime] : null;
  // O fiscal (só em times, com o celular na mão) é quem joga na próxima vez: é de outro time
  const fiscal = time && config.jeito === 'mao' ? atorDa(vez + 1) : null;
  const porRodada = timesDaPartida ? timesDaPartida.length : jogadores.length;
  const totalRodadas = timesDaPartida ? config.rodadas : config.rodadasCada;
  const total = porRodada * totalRodadas;
  const rodada = Math.floor(vez / porRodada) + 1;

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, baralho, posicao, vez, totais, timesDaPartida }, [fase], situacaoDaFase(fase.nome, ['explicando']), `Rodada ${rodada} de ${totalRodadas}`);

  useEffect(() => {
    const aoSumir = () => { if (document.visibilityState === 'hidden' && fase.nome === 'explicando') setJanela('pausa'); };
    document.addEventListener('visibilitychange', aoSumir);
    return () => document.removeEventListener('visibilitychange', aoSumir);
  }, [fase.nome]);

  function novaPartida() {
    const emTimes = podeTimes && config.modo === 'times';
    if (config.jeito === 'testa') void pedirPermissaoMovimento();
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
    if (config.jeito === 'testa') void pedirPermissaoMovimento();
    if (baralho.length - posicao < 30) {
      setBaralho(novoBaralho());
      setPosicao(0);
    }
    setFase({ nome: 'explicando' });
  }

  function fimDaVez(jogadas: JogadaProibida[]) {
    setPosicao(posicao + jogadas.length);
    setUsadas([...usadas, ...jogadas.map((j) => j.carta.palavra)].slice(-100));
    setTotais({ ...totais, [ator]: (totais[ator] ?? 0) + pontosDaVez(jogadas, config) });
    setFase({ nome: 'resumo', jogadas });
  }

  // Marcou errado? Tocar numa palavra do resumo corrige (e acerta os pontos)
  function corrigir(indice: number) {
    if (fase.nome !== 'resumo') return;
    const jogadas = corrigirJogada(fase.jogadas, indice);
    setTotais({ ...totais, [ator]: (totais[ator] ?? 0) + pontosDaVez(jogadas, config) - pontosDaVez(fase.jogadas, config) });
    setFase({ nome: 'resumo', jogadas });
  }

  function depoisDoResumo() {
    if (vez + 1 >= total) {
      const timesGanharam = timesDaPartida ? timesVencedores(pontosDosTimes(timesDaPartida, totais)) : [];
      const ganharam = timesDaPartida ? timesGanharam.flatMap((i) => timesDaPartida[i].jogadores) : vencedores(totais);
      if (ganharam.length > 0) {
        const novo = { ...placar };
        for (const j of ganharam) novo[j] = (novo[j] ?? 0) + 1;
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
    fase.nome === 'explicando' ? { etapa: `Rodada ${rodada} de ${totalRodadas}`, time, chamada: config.jeito === 'testa' ? '🙈 Quem adivinha' : '🗣️ Quem explica', pessoas: [ator], texto: fiscal ? `De olho nas proibidas: ${fiscal}` : 'Não vale falar as palavras proibidas! 🚫' }
      : fase.nome === 'resumo' ? { chamada: `A vez de ${ator}`, itens: fase.jogadas.map((j) => ({ rotulo: SELO_TV[j.resultado], texto: j.carta.palavra })) }
        : fase.nome === 'fim' ? { chamada: fase.vencedores.length ? '🏆 Venceu a partida' : 'Ninguém pontuou desta vez', pessoas: fase.vencedores, festa: fase.vencedores.length > 0 }
          : fase.nome === 'fim-times' && timesDaPartida ? painelDosTimes(timesDaPartida, fase.vencedores) : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasProibidas />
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

  // 🙈 Celular na testa: tela cheia, igual ao Quem sou eu?
  if (fase.nome === 'explicando' && config.jeito === 'testa') {
    return (
      <>
        <NaTesta
          key={vez}
          cartas={baralho.slice(posicao)}
          tempo={config.tempo}
          pausado={janela !== null}
          aoPausar={() => setJanela('pausa')}
          aoTerminar={fimDaVez}
          rotulo={() => (time ? `${time.emoji} ${time.nome}` : ator)}
          comProibida
        >
          {(carta) => <CartaNaTesta carta={carta} />}
        </NaTesta>
        {janelas}
      </>
    );
  }

  return (
    <>
      <div className="topo">
        <span className="sutil">🚫 Palavras proibidas</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'vez' && (
        <VezScreen
          jeito={config.jeito}
          times={timesDaPartida}
          time={time}
          jogadores={jogadores}
          totais={totais}
          ator={ator}
          fiscal={fiscal}
          rodada={rodada}
          totalRodadas={totalRodadas}
          aoComecar={comecarVez}
        />
      )}
      {fase.nome === 'explicando' && (
        <ExplicandoScreen
          key={vez}
          cartas={baralho.slice(posicao)}
          config={config}
          time={time}
          comFiscal={fiscal !== null}
          pausado={janela !== null}
          aoTerminar={fimDaVez}
        />
      )}
      {fase.nome === 'resumo' && (
        <ResumoScreen
          time={time}
          ator={ator}
          jogadas={fase.jogadas}
          config={config}
          times={timesDaPartida}
          jogadores={jogadores}
          totais={totais}
          aoCorrigir={corrigir}
          textoContinuar={vez + 1 >= total ? '🏆 Ver resultado'
            : `▶️ Próximo: ${timesDaPartida ? `Time ${timesDaPartida[(vez + 1) % timesDaPartida.length].nome}` : atorDa(vez + 1)}`}
          aoContinuar={depoisDoResumo}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen
          vencedores={fase.vencedores}
          jogadores={jogadores}
          totais={totais}
          placar={placar}
          rotulo="⭐ Pontos nesta partida"
          aoJogarDeNovo={novaPartida}
          aoSair={() => setFase({ nome: 'config' })}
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
      {janelas}
    </>
  );
}
