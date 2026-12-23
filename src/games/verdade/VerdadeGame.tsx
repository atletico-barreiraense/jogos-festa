// ============================================================
// Verdade ou desafio: controla as fases do jogo.
// configurar -> turnos (garrafa, escolha, carta) -> o mais corajoso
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
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import { CONFIG_PADRAO_VERDADE, girarGarrafa, MAX_VERDADES_SEGUIDAS, registrar, sortearCarta, lideres } from './logic';
import type { ConfigVerdade, PlacarVerdade, Tipo } from './types';
import RegrasVerdade from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import TurnoScreen from './screens/TurnoScreen';
import FimScreen from './screens/FimScreen';

type Fase = { nome: 'config' } | { nome: 'turno' } | { nome: 'fim' };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function VerdadeGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigVerdade>('verdade:config', CONFIG_PADRAO_VERDADE);
  const config: ConfigVerdade = { ...CONFIG_PADRAO_VERDADE, ...configSalva };
  const [usadas, setUsadas] = useSalvo<string[]>('verdade:usadas', []);

  const salva = usePartidaSalva<{ fase: Fase; rodada: number; escolhido: string; verdadesSeguidas: Record<string, number>; placar: PlacarVerdade }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [rodada, setRodada] = useState(salva?.rodada ?? 1);
  const [escolhido, setEscolhido] = useState(salva?.escolhido ?? '');
  const [verdadesSeguidas, setVerdadesSeguidas] = useState<Record<string, number>>(salva?.verdadesSeguidas ?? {});
  const [placar, setPlacar] = useState<PlacarVerdade>(salva?.placar ?? {});

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, rodada, escolhido, verdadesSeguidas, placar }, [fase, rodada], situacaoDaFase(fase.nome), `Rodada ${rodada} de ${config.rodadas}`);

  function novaPartida() {
    setRodada(1);
    setEscolhido(girarGarrafa(jogadores, null));
    setVerdadesSeguidas({});
    setPlacar(Object.fromEntries(jogadores.map((j) => [j, { pontos: 0, galinhas: 0 }])));
    setJanela(null);
    setFase({ nome: 'turno' });
  }

  function sortear(tipo: Tipo) {
    const carta = sortearCarta(config, tipo, escolhido, jogadores, usadas);
    setUsadas([...usadas, carta.texto].slice(-120));
    return carta;
  }

  function fimDoTurno(tipo: Tipo, cumpriu: boolean) {
    setPlacar(registrar(placar, escolhido, cumpriu));
    setVerdadesSeguidas({ ...verdadesSeguidas, [escolhido]: tipo === 'verdade' ? (verdadesSeguidas[escolhido] ?? 0) + 1 : 0 });
    if (rodada >= config.rodadas) {
      setFase({ nome: 'fim' });
      return;
    }
    setRodada(rodada + 1);
    setEscolhido(girarGarrafa(jogadores, escolhido));
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  const pontosVd = Object.fromEntries(jogadores.map((j) => [j, placar[j]?.pontos ?? 0]));
  usePlacarNaTv(emPartida ? placarDePessoas(jogadores, pontosVd) : null);
  usePainel(fase.nome === 'fim' ? { chamada: '🏆 Quem mais cumpriu', pessoas: lideres(placar, 'pontos'), festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasVerdade />
          <Botao onClick={() => setJanela(emPartida ? 'pausa' : null)}>Entendi!</Botao>
        </Janela>
      )}
      {janela === 'pausa' && (
        <Janela titulo="⏸️ Pausa" aoFechar={() => setJanela(null)}>
          <Botao cor="verde" onClick={() => setJanela(null)}>▶️ Continuar</Botao>
          <Botao cor="branco" onClick={() => setJanela('regras')}>❓ Como jogar</Botao>
          <Botao cor="laranja" onClick={() => { setJanela(null); setFase({ nome: 'fim' }); }}>🦁 Encerrar e ver o resultado</Botao>
          <Botao cor="vermelho" onClick={() => setJanela('confirmar-sair')}>🚪 Sair da partida</Botao>
        </Janela>
      )}
      {janela === 'confirmar-sair' && (
        <Confirmar
          titulo="🚪 Sair da partida?"
          mensagem="O placar desta partida será perdido."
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
        <ConfigScreen config={config} aoMudar={setConfig} aoComecar={novaPartida} aoVoltar={aoSair} aoVerRegras={() => setJanela('regras')} />
        {janelas}
      </>
    );
  }

  return (
    <>
      <div className="topo">
        <span className="sutil">🔥 Verdade ou desafio</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'turno' && (
        <TurnoScreen
          key={rodada}
          rodada={rodada}
          totalRodadas={config.rodadas}
          jogadores={jogadores}
          escolhido={escolhido}
          obrigadoDesafio={(verdadesSeguidas[escolhido] ?? 0) >= MAX_VERDADES_SEGUIDAS}
          pausado={janela !== null}
          sortear={sortear}
          aoTerminar={fimDoTurno}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen jogadores={jogadores} placar={placar} aoJogarDeNovo={novaPartida} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
