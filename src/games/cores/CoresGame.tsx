// ============================================================
// Ordem das cores: controla as fases do jogo.
// cada um: configurar -> vez -> jogando -> resultado -> (próxima pessoa) … -> fim
// em roda: configurar -> roda -> fim-roda
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { useEntradaNaTv, usePlacarNaTv } from '../../lib/usePainel';
import type { LinhaPlacar } from '../../lib/painel';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import { classificar, CONFIG_PADRAO, contarCertas, novaMesa, registrarVitoria, resultadoDe, textoTempo, trocar, vencedores } from './logic';
import type { ConfigCores, Jogada, Mesa, PlacarCores, ResultadoCores } from './types';
import RegrasCores from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import VezScreen from './screens/VezScreen';
import JogandoScreen from './screens/JogandoScreen';
import ResultadoScreen from './screens/ResultadoScreen';
import RodaScreen from './screens/RodaScreen';
import FimScreen from './screens/FimScreen';

type Fase = 'config' | 'vez' | 'jogando' | 'resultado' | 'roda' | 'fim';
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

const linha = (r: ResultadoCores): LinhaPlacar => ({ nome: r.quem, pontos: r.acertou ? `${r.conferidas}× ${textoTempo(r.segundos)}` : `${r.certas} no lugar`, fora: false });

export default function CoresGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigCores>('cores:config', CONFIG_PADRAO);
  const config: ConfigCores = { ...CONFIG_PADRAO, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarCores>('cores:placar', {});

  const salva = usePartidaSalva<{ fase: { nome: Fase }; inicio: number; vez: number; mesa: Mesa; resultados: ResultadoCores[]; jogadas: Jogada[] }>(); // 💾 continuando?
  const [fase, setFase] = useState<Fase>(salva?.fase.nome ?? 'config');
  const [inicio, setInicio] = useState(salva?.inicio ?? 0);  // quem começa
  const [vez, setVez] = useState(salva?.vez ?? 0);           // quantas pessoas já jogaram
  const [mesa, setMesa] = useState<Mesa>(salva?.mesa ?? novaMesa(config.quantas));
  const [resultados, setResultados] = useState<ResultadoCores[]>(salva?.resultados ?? []);
  const [jogadas, setJogadas] = useState<Jogada[]>(salva?.jogadas ?? []);
  const [janela, setJanela] = useState<JanelaAberta>(null);

  const quem = jogadores[(inicio + vez) % jogadores.length];
  const contexto = config.modo === 'cada' ? `Pessoa ${Math.min(vez + 1, jogadores.length)} de ${jogadores.length}` : `Troca ${vez + 1}`;

  const emPartida = fase !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  usePlacarNaTv(emPartida && resultados.length > 0 ? classificar(resultados).map(linha) : null);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase === 'fim') setFase('config');
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase: { nome: fase }, inicio, vez, mesa, resultados, jogadas }, [fase, vez, mesa.ordem, mesa.conferidas], situacaoDaFase(fase), contexto);

  function comecar() {
    setInicio(Math.floor(Math.random() * jogadores.length));
    setVez(0);
    setMesa(novaMesa(config.quantas));
    setResultados([]);
    setJogadas([]);
    setJanela(null);
    setFase(config.modo === 'cada' ? 'vez' : 'roda');
  }

  /** Cada um: a pessoa completou ou o tempo acabou. */
  function terminou(final: Mesa) {
    setMesa(final);
    setResultados([...resultados, resultadoDe(quem, final)]);
    setFase('resultado');
  }

  function proxima() {
    if (vez + 1 < jogadores.length) {
      setVez(vez + 1);
      setMesa(novaMesa(config.quantas));
      setFase('vez');
      return;
    }
    setPlacar(registrarVitoria(placar, vencedores(resultados)));
    setFase('fim');
  }

  /** Em roda: trocou duas; o app conta e passa a vez. */
  function trocouNaRoda(a: number, b: number) {
    const ordem = trocar(mesa.ordem, a, b);
    const certas = contarCertas(ordem, mesa.resposta);
    setMesa({ ...mesa, ordem });
    setJogadas([...jogadas, { quem, cores: [mesa.ordem[a], mesa.ordem[b]], certas }]);
    if (certas < ordem.length) { setVez(vez + 1); return; }
    setPlacar(registrarVitoria(placar, [quem]));
    setFase('fim');
  }

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasCores />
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
          mensagem="O que já foi jogado nesta partida será perdido."
          textoSim="Sim, sair"
          aoConfirmar={() => { setJanela(null); setFase('config'); }}
          aoCancelar={() => setJanela('pausa')}
        />
      )}
    </>
  );

  if (fase === 'config') {
    return (
      <>
        <ConfigScreen jogadores={jogadores} config={config} placar={placar} aoMudar={setConfig} aoComecar={comecar} aoVoltar={aoSair} aoVerRegras={() => setJanela('regras')} />
        {janelas}
      </>
    );
  }

  return (
    <>
      {fase !== 'fim' && (
        <div className="topo">
          <span className="sutil">🌈 Ordem das cores</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase === 'vez' && <VezScreen key={`vez-${vez}`} quem={quem} contexto={contexto} config={config} aoComecar={() => setFase('jogando')} />}
      {fase === 'jogando' && (
        <JogandoScreen key={`jogando-${vez}`} quem={quem} contexto={contexto} config={config} mesa={mesa} pausado={janela !== null} aoMudar={setMesa} aoTerminar={terminou} />
      )}
      {fase === 'resultado' && (
        <ResultadoScreen key={`resultado-${vez}`} mesa={mesa} resultado={resultados[resultados.length - 1]} contexto={contexto} ultima={vez + 1 >= jogadores.length} aoContinuar={proxima} />
      )}
      {fase === 'roda' && <RodaScreen quem={quem} mesa={mesa} jogadas={jogadas} aoTrocar={trocouNaRoda} />}
      {fase === 'fim' && (
        <FimScreen modo={config.modo} mesa={mesa} resultados={resultados} jogadas={jogadas} aoJogarDeNovo={comecar} aoSair={() => setFase('config')} />
      )}
      {janelas}
    </>
  );
}
