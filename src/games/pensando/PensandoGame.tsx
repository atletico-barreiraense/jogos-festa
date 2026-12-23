// ============================================================
// Pensando igual: controla as fases do jogo.
// configurar -> tema -> respostas (vez de cada um) -> revelação (juntar e contar) -> … -> fim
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
import { TEMAS_NATAL } from '../../data/natal';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import { agrupar, CONFIG_PADRAO_PENSANDO, destaques, ordemDaRodada, registrarVitoria, somarRodada, sortearTema, TEMAS } from './logic';
import type { ConfigPensando, Ficha, Grupo, PlacarPensando, Resposta } from './types';
import RegrasPensando from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import TemaScreen from './screens/TemaScreen';
import EscreverScreen from './screens/EscreverScreen';
import RevelacaoScreen from './screens/RevelacaoScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'tema'; tema: string }
  | { nome: 'escrever'; tema: string; respostas: Resposta[] }
  | { nome: 'revelacao'; tema: string; grupos: Grupo[]; contado: boolean }
  | { nome: 'fim'; vencedores: string[] };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function PensandoGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigPensando>('pensando:config', CONFIG_PADRAO_PENSANDO);
  const config: ConfigPensando = { ...CONFIG_PADRAO_PENSANDO, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarPensando>('pensando:placar', {});
  const [usados, setUsados] = useSalvo<string[]>('pensando:usadas', []);

  const { natal } = useAjustes().ajustes; // 🎄 pacote de Natal (opcional)
  const salva = usePartidaSalva<{ fase: Fase; numero: number; inicio: number; fichas: Record<string, Ficha> }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [numero, setNumero] = useState(salva?.numero ?? 0);
  const [inicio, setInicio] = useState(salva?.inicio ?? 0);
  const [fichas, setFichas] = useState<Record<string, Ficha>>(salva?.fichas ?? {});

  const ordem = ordemDaRodada(jogadores, inicio + numero);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, numero, inicio, fichas }, [fase], situacaoDaFase(fase.nome), `Rodada ${numero + 1} de ${config.rodadas}`);

  function sortear(evitar: string[] = []) {
    const tema = sortearTema([...usados, ...evitar], vezDoNatal(natal) ? TEMAS_NATAL : TEMAS);
    setUsados([...usados, tema].slice(-120));
    return tema;
  }

  function comecar() {
    setInicio(Math.floor(Math.random() * jogadores.length));
    setNumero(0);
    setFichas({});
    setJanela(null);
    setFase({ nome: 'tema', tema: sortear() });
  }

  function responder(texto: string) {
    if (fase.nome !== 'escrever') return;
    const respostas = [...fase.respostas, { autor: ordem[fase.respostas.length], texto }];
    if (respostas.length >= ordem.length) setFase({ nome: 'revelacao', tema: fase.tema, grupos: agrupar(respostas), contado: false });
    else setFase({ ...fase, respostas });
  }

  function contar(grupos: Grupo[]) {
    if (fase.nome !== 'revelacao' || fase.contado) return;
    setFichas(somarRodada(fichas, grupos));
    setFase({ ...fase, grupos, contado: true });
  }

  function depoisDaRevelacao() {
    if (numero + 1 < config.rodadas) {
      setNumero(numero + 1);
      setFase({ nome: 'tema', tema: sortear() });
      return;
    }
    const vencedores = destaques(jogadores, fichas, 'pontos');
    const finais = vencedores.length ? vencedores : [...jogadores];
    setPlacar(registrarVitoria(placar, finais));
    setFase({ nome: 'fim', vencedores: finais });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida ? placarDePessoas(jogadores, Object.fromEntries(jogadores.map((j) => [j, fichas[j]?.pontos ?? 0]))) : null);
  usePainel(
    fase.nome === 'tema' ? { etapa: `Rodada ${numero + 1} de ${config.rodadas}`, chamada: '💭 Pensem igual à maioria!', titulo: fase.tema }
      : fase.nome === 'escrever' ? { etapa: `Rodada ${numero + 1} de ${config.rodadas}`, titulo: fase.tema, texto: `✍️ Agora escreve: ${ordem[fase.respostas.length]} (${fase.respostas.length + 1} de ${ordem.length})` }
        : fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: fase.vencedores, festa: true } : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasPensando />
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
          <span className="sutil">💭 Pensando igual</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'tema' && (
        <TemaScreen
          key={`tema-${numero}`}
          rodada={numero}
          totalRodadas={config.rodadas}
          tema={fase.tema}
          aoTrocar={() => setFase({ nome: 'tema', tema: sortear([fase.tema]) })}
          aoComecar={() => setFase({ nome: 'escrever', tema: fase.tema, respostas: [] })}
        />
      )}
      {fase.nome === 'escrever' && (
        <EscreverScreen
          key={`escrever-${numero}-${fase.respostas.length}`}
          quem={ordem[fase.respostas.length]}
          tema={fase.tema}
          indice={fase.respostas.length}
          total={ordem.length}
          aoResponder={responder}
        />
      )}
      {fase.nome === 'revelacao' && (
        <RevelacaoScreen
          key={`revelacao-${numero}`}
          tema={fase.tema}
          inicial={fase.grupos}
          rodada={numero}
          totalRodadas={config.rodadas}
          jogadores={jogadores}
          fichas={fase.contado ? fichas : null}
          aoContar={contar}
          aoContinuar={depoisDaRevelacao}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen jogadores={jogadores} fichas={fichas} vencedores={fase.vencedores} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
