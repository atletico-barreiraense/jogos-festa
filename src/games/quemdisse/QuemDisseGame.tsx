// ============================================================
// Quem disse?: controla as fases do jogo.
// configurar -> pergunta -> respostas (vez de cada um) -> detetive -> revelação -> … -> fim
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDePessoas } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { useAjustes } from '../../lib/ajustes';
import { vezDoNatal } from '../../lib/natal';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  CONFIG_PADRAO_QUEMDISSE, destaques, detetiveDaRodada, embaralharRespostas, quemEscreve, registrarVitoria, somarRodada,
  sortearPergunta, totalDeRodadas,
} from './logic';
import type { ConfigQuemDisse, Ficha, Pergunta, PlacarQuemDisse, Resposta, Rodada } from './types';
import RegrasQuemDisse from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import PerguntaScreen from './screens/PerguntaScreen';
import EscreverScreen from './screens/EscreverScreen';
import DetetiveScreen from './screens/DetetiveScreen';
import RevelacaoScreen from './screens/RevelacaoScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'pergunta'; pergunta: Pergunta }
  | { nome: 'escrever'; pergunta: Pergunta; respostas: Resposta[] }
  | { nome: 'detetive'; pergunta: Pergunta; respostas: Resposta[] }
  | { nome: 'revelacao'; rodada: Rodada }
  | { nome: 'fim'; vencedores: string[] };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function QuemDisseGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigQuemDisse>('quemdisse:config', CONFIG_PADRAO_QUEMDISSE);
  const config: ConfigQuemDisse = { ...CONFIG_PADRAO_QUEMDISSE, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarQuemDisse>('quemdisse:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('quemdisse:usadas', []);

  const { natal } = useAjustes().ajustes; // 🎄 pacote de Natal (opcional)
  const salva = usePartidaSalva<{ fase: Fase; numero: number; inicio: number; fichas: Record<string, Ficha> }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [numero, setNumero] = useState(salva?.numero ?? 0);        // número da rodada
  const [inicio, setInicio] = useState(salva?.inicio ?? 0);        // quem é o primeiro detetive
  const [fichas, setFichas] = useState<Record<string, Ficha>>(salva?.fichas ?? {});

  const total = totalDeRodadas(config, jogadores.length);
  const detetive = detetiveDaRodada(jogadores, inicio, numero);
  const escritores = quemEscreve(jogadores, detetive);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, numero, inicio, fichas }, [fase], situacaoDaFase(fase.nome), `Rodada ${numero + 1} de ${total}`);

  function sortear(evitar: string[] = []): Pergunta {
    const pergunta = sortearPergunta(config.temas, [...usadas, ...evitar], vezDoNatal(natal));
    setUsadas([...usadas, pergunta.texto].slice(-80));
    return pergunta;
  }

  function comecar() {
    setInicio(Math.floor(Math.random() * jogadores.length));
    setNumero(0);
    setFichas({});
    setJanela(null);
    setFase({ nome: 'pergunta', pergunta: sortear() });
  }

  function responder(texto: string) {
    if (fase.nome !== 'escrever') return;
    const respostas = [...fase.respostas, { autor: escritores[fase.respostas.length], texto }];
    if (respostas.length >= escritores.length) setFase({ nome: 'detetive', pergunta: fase.pergunta, respostas: embaralharRespostas(respostas) });
    else setFase({ ...fase, respostas });
  }

  function investigar(palpites: string[]) {
    if (fase.nome !== 'detetive') return;
    const rodada: Rodada = { pergunta: fase.pergunta, detetive, respostas: fase.respostas, palpites };
    setFichas(somarRodada(fichas, rodada));
    setFase({ nome: 'revelacao', rodada });
  }

  function depoisDaRevelacao() {
    if (numero + 1 < total) {
      setNumero(numero + 1);
      setFase({ nome: 'pergunta', pergunta: sortear() });
      return;
    }
    const vencedores = destaques(jogadores, fichas, 'pontos');
    const finais = vencedores.length ? vencedores : [...jogadores];
    setPlacar(registrarVitoria(placar, finais));
    setFase({ nome: 'fim', vencedores: finais });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  // (na revelação, o placar some até a última resposta ser mostrada: ele entregaria os acertos)
  usePlacarNaTv(emPartida && fase.nome !== 'revelacao' ? placarDePessoas(jogadores, Object.fromEntries(jogadores.map((j) => [j, fichas[j]?.pontos ?? 0]))) : null);
  usePainel(
    fase.nome === 'pergunta' ? { etapa: `Rodada ${numero + 1} de ${total}`, chamada: `🕵️ Quem investiga: ${detetive}`, titulo: fase.pergunta.texto }
      : fase.nome === 'escrever' ? { etapa: `Rodada ${numero + 1} de ${total}`, titulo: fase.pergunta.texto, texto: `✍️ Agora escreve: ${escritores[fase.respostas.length]} (${fase.respostas.length + 1} de ${escritores.length})` }
        : fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: fase.vencedores, festa: true } : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasQuemDisse />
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
          mensagem="As respostas e os pontos desta partida serão perdidos."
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
        <ConfigScreen jogadores={jogadores} config={config} placar={placar} aoMudar={setConfig} aoComecar={comecar} aoVoltar={aoSair} aoVerRegras={() => setJanela('regras')} />
        {janelas}
      </>
    );
  }

  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">🗣️ Quem disse?</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'pergunta' && (
        <PerguntaScreen
          key={`pergunta-${numero}`}
          rodada={numero}
          totalRodadas={total}
          detetive={detetive}
          pergunta={fase.pergunta}
          aoTrocar={() => setFase({ nome: 'pergunta', pergunta: sortear([fase.pergunta.texto]) })}
          aoUsar={(pergunta) => setFase({ nome: 'escrever', pergunta, respostas: [] })}
        />
      )}
      {fase.nome === 'escrever' && (
        <EscreverScreen
          key={`escrever-${numero}-${fase.respostas.length}`}
          quem={escritores[fase.respostas.length]}
          pergunta={fase.pergunta.texto}
          indice={fase.respostas.length}
          total={escritores.length}
          aoResponder={responder}
        />
      )}
      {fase.nome === 'detetive' && (
        <DetetiveScreen key={`detetive-${numero}`} detetive={detetive} pergunta={fase.pergunta.texto} respostas={fase.respostas} aoTerminar={investigar} />
      )}
      {fase.nome === 'revelacao' && (
        <RevelacaoScreen key={`revelacao-${numero}`} rodada={fase.rodada} numero={numero} totalRodadas={total} fichas={fichas} jogadores={jogadores} aoContinuar={depoisDaRevelacao} />
      )}
      {fase.nome === 'fim' && (
        <FimScreen jogadores={jogadores} fichas={fichas} vencedores={fase.vencedores} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
