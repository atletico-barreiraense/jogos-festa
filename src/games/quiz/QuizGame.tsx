// ============================================================
// Quiz em times: controla as fases do jogo.
// configurar -> vez (roleta + dificuldade) -> pergunta (e roubada) -> … -> fim
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDeTimes } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { ajustarTimes, maxTimes, type Time } from '../../lib/times';
import { useTodosJogadores } from '../../components/Avatar';
import { useAjustes } from '../../lib/ajustes';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  alternativas, avancar, categoriasDaRoleta, CONFIG_PADRAO_QUIZ, MAX_INDIVIDUAL, montarParticipantes, quemLe, sortearCategoria, sortearPergunta, vencedor,
} from './logic';
import type { ConfigQuiz, Nivel, Participante, PlacarQuiz, Pergunta } from './types';
import RegrasQuiz from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import VezScreen from './screens/VezScreen';
import PerguntaScreen from './screens/PerguntaScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'vez'; categoria: string }
  | { nome: 'pergunta'; pergunta: Pergunta; opcoes: string[] }
  | { nome: 'fim'; vencedor: number };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function QuizGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigQuiz>('quiz:config', CONFIG_PADRAO_QUIZ);
  const [usadas, setUsadas] = useSalvo<string[]>('quiz:usadas', []);
  const [placar, setPlacar] = useSalvo<PlacarQuiz>('quiz:placar', {});
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const pessoas = useTodosJogadores().filter((j) => jogadores.includes(j.nome));

  // Ajusta o modo ao tamanho do grupo (times precisa de 4+; cada um por si, até 8)
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = quantosTimes >= 2 ? ajustarTimes(timesSalvos, jogadores, quantosTimes) : [];
  let modo = configSalva.modo ?? CONFIG_PADRAO_QUIZ.modo;
  if (modo === 'times' && times.length < 2) modo = 'individual';
  if (modo === 'individual' && jogadores.length > MAX_INDIVIDUAL) modo = 'times';
  const config: ConfigQuiz = { ...CONFIG_PADRAO_QUIZ, ...configSalva, modo };

  // 🎄 Pacote de Natal (opcional): mais uma categoria na roleta, ou a única
  const roleta = categoriasDaRoleta(config.categorias, useAjustes().ajustes.natal);
  const salva = usePartidaSalva<{ fase: Fase; participantes: Participante[]; posicoes: number[]; vez: number }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [participantes, setParticipantes] = useState<Participante[]>(salva?.participantes ?? []);
  const [posicoes, setPosicoes] = useState<number[]>(salva?.posicoes ?? []);
  const [vez, setVez] = useState(salva?.vez ?? 0);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, participantes, posicoes, vez }, [fase], situacaoDaFase(fase.nome, ['pergunta']), `${vez + 1}ª pergunta`);

  const atual = participantes.length ? vez % participantes.length : 0;

  function comecar() {
    if (modo === 'times') setTimesSalvos(times);
    const ps = montarParticipantes(config, times, pessoas.length ? pessoas : jogadores.map((n) => ({ nome: n, emoji: '🙂', cor: '#8b5cf6' })));
    setParticipantes(ps);
    setPosicoes(ps.map(() => 0));
    setVez(0);
    setJanela(null);
    setFase({ nome: 'vez', categoria: sortearCategoria(roleta) });
  }

  function escolherNivel(nivel: Nivel) {
    if (fase.nome !== 'vez') return;
    const pergunta = sortearPergunta(fase.categoria, nivel, usadas);
    setUsadas([...usadas, pergunta.id].slice(-200));
    setFase({ nome: 'pergunta', pergunta, opcoes: alternativas(pergunta) });
  }

  function continuar() {
    const v = vencedor(posicoes, config.trilha);
    if (v !== null) {
      const novo = { ...placar };
      for (const j of participantes[v].jogadores) novo[j] = (novo[j] ?? 0) + 1;
      setPlacar(novo);
      setFase({ nome: 'fim', vencedor: v });
      return;
    }
    setVez(vez + 1);
    setFase({ nome: 'vez', categoria: sortearCategoria(roleta) });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida && participantes.length ? placarDeTimes(participantes, posicoes, config.trilha) : null);
  usePainel(fase.nome === 'fim' && participantes[fase.vencedor] ? { chamada: '🏆 Chegou primeiro', emojis: participantes[fase.vencedor].emoji, titulo: participantes[fase.vencedor].nome, festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasQuiz />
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
          mensagem="A partida será encerrada sem vencedor."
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
          placar={placar}
          aoMudar={setConfig}
          aoMudarTimes={setTimesSalvos}
          aoComecar={comecar}
          aoVoltar={aoSair}
          aoVerRegras={() => setJanela('regras')}
        />
        {janelas}
      </>
    );
  }

  const p = participantes[atual];
  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">🧠 Quiz</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'vez' && (
        <VezScreen
          key={`vez-${vez}`}
          participantes={participantes}
          posicoes={posicoes}
          trilha={config.trilha}
          atual={atual}
          quemLe={quemLe(p, Math.floor(vez / participantes.length))}
          categorias={roleta}
          sorteada={fase.categoria}
          aoEscolherNivel={escolherNivel}
        />
      )}
      {fase.nome === 'pergunta' && (
        <PerguntaScreen
          key={`pergunta-${vez}`}
          participantes={participantes}
          posicoes={posicoes}
          trilha={config.trilha}
          atual={atual}
          pergunta={fase.pergunta}
          opcoes={fase.opcoes}
          tempo={config.tempo}
          pausado={janela !== null}
          aoAndar={(quem, casas) => setPosicoes((ps) => avancar(ps, quem, casas, config.trilha))}
          aoContinuar={continuar}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen participantes={participantes} posicoes={posicoes} trilha={config.trilha} vencedor={fase.vencedor} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
