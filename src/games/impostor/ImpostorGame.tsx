// ============================================================
// Controla as fases do jogo do Impostor:
// configurar -> revelar papéis -> falas -> votação -> resultado
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { calcularPontos, maisVotados, novaPartida, somarPlacar } from './logic';
import type { Config, Decisao, Partida, Placar, Resultado, Votos } from './types';
import ConfigScreen from './screens/ConfigScreen';
import RevealScreen from './screens/RevealScreen';
import TalkScreen from './screens/TalkScreen';
import VoteScreen from './screens/VoteScreen';
import ResultScreen from './screens/ResultScreen';
import PlacarScreen from './screens/PlacarScreen';
import Botao from '../../components/Botao';

type Fase =
  | { nome: 'config' }
  | { nome: 'placar' }
  | { nome: 'revelar' }
  | { nome: 'falas' }
  | { nome: 'votacao' }
  | { nome: 'aviso-empate'; empatados: string[] }
  | { nome: 'desempate'; empatados: string[] }
  | { nome: 'resultado'; resultado: Resultado };

const CONFIG_PADRAO: Config = { numImpostores: 1, categoriaId: 'aleatoria', dica: 'palavra', tempoFala: 0 };

export default function ImpostorGame({ jogadores, aoSair }: PropsDoJogo) {
  // Coisas salvas no aparelho:
  const [config, setConfig] = useSalvo<Config>('impostor:config', CONFIG_PADRAO);
  const [usadas, setUsadas] = useSalvo<string[]>('impostor:usadas', []);
  const [placar, setPlacar] = useSalvo<Placar>('impostor:placar', {});
  // Coisas só desta partida:
  const [fase, setFase] = useState<Fase>({ nome: 'config' });
  const [partida, setPartida] = useState<Partida | null>(null);
  const [decisao, setDecisao] = useState<Decisao | null>(null);

  function comecar() {
    const nova = novaPartida(jogadores, config, usadas);
    setUsadas([...usadas, nova.palavra.palavra].slice(-150)); // guarda só as últimas 150
    setPartida(nova);
    setDecisao(null);
    setFase({ nome: 'revelar' });
  }

  function cancelar() {
    if (window.confirm('Cancelar esta partida?')) setFase({ nome: 'config' });
  }

  // Primeira votação terminou: um mais votado, ou empate?
  function fimDaVotacao(votos: Votos) {
    const topo = maisVotados(votos);
    if (topo.length === 1) setFase({ nome: 'resultado', resultado: { votos, acusado: topo[0] } });
    else setFase({ nome: 'aviso-empate', empatados: topo });
  }

  // Desempate: se empatar de novo, ninguém é acusado.
  function fimDoDesempate(votos: Votos) {
    const topo = maisVotados(votos);
    setFase({ nome: 'resultado', resultado: { votos, acusado: topo.length === 1 ? topo[0] : null } });
  }

  function decidir(resultado: Resultado, impostorAcertou: boolean) {
    if (!partida || decisao) return; // garante que os pontos só entram uma vez
    const ganhos = calcularPontos(partida, resultado.votos, resultado.acusado, impostorAcertou);
    setDecisao({ impostorAcertou, ganhos });
    setPlacar(somarPlacar(placar, ganhos));
  }

  if (fase.nome === 'placar') {
    return (
      <PlacarScreen jogadores={jogadores} placar={placar} aoZerar={() => setPlacar({})} aoVoltar={() => setFase({ nome: 'config' })} />
    );
  }

  if (fase.nome === 'config' || !partida) {
    return (
      <ConfigScreen
        totalJogadores={jogadores.length}
        config={config}
        aoMudar={setConfig}
        aoComecar={comecar}
        aoVoltar={aoSair}
        aoVerPlacar={() => setFase({ nome: 'placar' })}
      />
    );
  }

  switch (fase.nome) {
    case 'revelar':
      return <RevealScreen partida={partida} dica={config.dica} aoTerminar={() => setFase({ nome: 'falas' })} aoSair={cancelar} />;

    case 'falas':
      return <TalkScreen ordemFala={partida.ordemFala} tempoFala={config.tempoFala} aoVotar={() => setFase({ nome: 'votacao' })} />;

    case 'votacao':
      return <VoteScreen key="votacao" eleitores={partida.jogadores} candidatos={partida.jogadores} desempate={false} aoTerminar={fimDaVotacao} />;

    case 'aviso-empate':
      return (
        <div className="tela tela-centro">
          <div className="emoji-grande">⚖️</div>
          <h1>Empate!</h1>
          <p style={{ fontSize: '1.3rem' }}>Ficaram empatados: <strong>{fase.empatados.join(', ')}</strong></p>
          <p>Vamos votar de novo, só entre eles. Se empatar outra vez, ninguém é acusado.</p>
          <Botao className="empurra" onClick={() => setFase({ nome: 'desempate', empatados: fase.empatados })}>
            Começar desempate
          </Botao>
        </div>
      );

    case 'desempate':
      return <VoteScreen key="desempate" eleitores={partida.jogadores} candidatos={fase.empatados} desempate aoTerminar={fimDoDesempate} />;

    case 'resultado':
      return (
        <ResultScreen
          partida={partida}
          resultado={fase.resultado}
          decisao={decisao}
          placar={placar}
          aoDecidir={(acertou) => decidir(fase.resultado, acertou)}
          aoJogarDeNovo={() => setFase({ nome: 'config' })}
          aoSair={aoSair}
        />
      );
  }
}
