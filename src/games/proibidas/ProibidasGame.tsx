// ============================================================
// Palavras proibidas: controla as fases do jogo.
// configurar (times) -> vez de um time -> explicando -> resumo -> (próxima vez | fim)
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { ajustarTimes, maxTimes, type Time } from '../../lib/times';
import { PROIBIDAS_NATAL } from '../../data/natal';
import { misturarBaralhos } from '../../lib/natal';
import { useAjustes } from '../../lib/ajustes';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import FimTimes from '../../components/FimTimes';
import { quemJoga, timesVencedores } from '../mimica/logic';
import { CONFIG_PADRAO_PROIBIDAS, montarBaralhoProibidas, pontosDaVez } from './logic';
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
  | { nome: 'fim'; vencedores: number[] };

type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function ProibidasGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigProibidas>('proibidas:config', CONFIG_PADRAO_PROIBIDAS);
  const config: ConfigProibidas = { ...CONFIG_PADRAO_PROIBIDAS, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarProibidas>('proibidas:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('proibidas:usadas', []);
  // Os mesmos times da Mímica (chave "times")
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = ajustarTimes(timesSalvos, jogadores, quantosTimes);

  // 🎄 Pacote de Natal (opcional)
  const { natal } = useAjustes().ajustes;
  const novoBaralho = () => misturarBaralhos(montarBaralhoProibidas(usadas), montarBaralhoProibidas(usadas, PROIBIDAS_NATAL), natal);

  const [fase, setFase] = useState<Fase>({ nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [baralho, setBaralho] = useState<CartaProibida[]>([]);
  const [posicao, setPosicao] = useState(0);
  const [vez, setVez] = useState(0);
  const [pontos, setPontos] = useState<number[]>([]);
  const [timesDaPartida, setTimesDaPartida] = useState<Time[]>(times);

  const { indiceTime, ator: explicador } = quemJoga(timesDaPartida, vez);
  // O fiscal é quem vai explicar na próxima vez (é de outro time)
  const fiscal = quemJoga(timesDaPartida, vez + 1).ator;
  const total = timesDaPartida.length * config.rodadas;
  const rodada = Math.floor(vez / timesDaPartida.length) + 1;

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });

  useEffect(() => {
    const aoSumir = () => { if (document.visibilityState === 'hidden' && fase.nome === 'explicando') setJanela('pausa'); };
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
    if (baralho.length - posicao < 30) {
      setBaralho(novoBaralho());
      setPosicao(0);
    }
    setFase({ nome: 'explicando' });
  }

  function fimDaVez(jogadas: JogadaProibida[]) {
    setPosicao(posicao + jogadas.length);
    setUsadas([...usadas, ...jogadas.map((j) => j.carta.palavra)].slice(-100));
    const novos = [...pontos];
    novos[indiceTime] += pontosDaVez(jogadas, config);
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

  return (
    <>
      <div className="topo">
        <span className="sutil">🚫 Palavras proibidas</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'vez' && (
        <VezScreen
          times={timesDaPartida}
          pontos={pontos}
          indiceTime={indiceTime}
          explicador={explicador}
          fiscal={fiscal}
          rodada={rodada}
          totalRodadas={config.rodadas}
          aoComecar={comecarVez}
        />
      )}
      {fase.nome === 'explicando' && (
        <ExplicandoScreen
          key={vez}
          cartas={baralho.slice(posicao)}
          config={config}
          time={timesDaPartida[indiceTime]}
          pausado={janela !== null}
          aoTerminar={fimDaVez}
        />
      )}
      {fase.nome === 'resumo' && (
        <ResumoScreen
          time={timesDaPartida[indiceTime]}
          explicador={explicador}
          jogadas={fase.jogadas}
          config={config}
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
