// ============================================================
// Mais ou menos: controla as fases do jogo.
// configurar -> vez de cada pessoa (duplas até errar) -> … -> fim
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
import { CONFIG_PADRAO_MAIS_OU_MENOS, ordemDasVezes, vencedores } from './logic';
import type { ConfigMaisOuMenos, PlacarMaisOuMenos, ResultadoPessoa } from './types';
import RegrasMaisOuMenos from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import TurnoScreen from './screens/TurnoScreen';
import FimScreen from './screens/FimScreen';

type Fase = { nome: 'config' } | { nome: 'turno' } | { nome: 'fim'; novoRecorde: { nome: string; sequencia: number } | null };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function MaisOuMenosGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigMaisOuMenos>('maisoumenos:config', CONFIG_PADRAO_MAIS_OU_MENOS);
  const config: ConfigMaisOuMenos = { ...CONFIG_PADRAO_MAIS_OU_MENOS, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarMaisOuMenos>('maisoumenos:placar', { vitorias: {} });

  const salva = usePartidaSalva<{ fase: Fase; vez: number; resultados: Record<string, ResultadoPessoa>; vistas: string[] }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [vez, setVez] = useState(salva?.vez ?? 0);
  const [resultados, setResultados] = useState<Record<string, ResultadoPessoa>>(salva?.resultados ?? {});
  const [vistas, setVistas] = useState<string[]>(salva?.vistas ?? []);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });

  const ordem = ordemDasVezes(jogadores, config.rodadas);
  useGuardarPartida({ fase, vez, resultados, vistas }, [fase, vez], situacaoDaFase(fase.nome), `Vez ${vez + 1} de ${ordem.length}`);

  function comecar() {
    setVez(0);
    setResultados(Object.fromEntries(jogadores.map((j) => [j, { acertos: 0, melhorSequencia: 0 }])));
    setVistas([]);
    setJanela(null);
    setFase({ nome: 'turno' });
  }

  function fimDaVez(sequencia: number) {
    const pessoa = ordem[vez];
    const atual = resultados[pessoa] ?? { acertos: 0, melhorSequencia: 0 };
    const novos = { ...resultados, [pessoa]: { acertos: atual.acertos + sequencia, melhorSequencia: Math.max(atual.melhorSequencia, sequencia) } };
    setResultados(novos);
    if (vez + 1 < ordem.length) { setVez(vez + 1); return; }

    // Fim da partida: vitórias e recorde de sequência do perfil
    const ganharam = vencedores(novos);
    const vitorias = { ...placar.vitorias };
    for (const n of ganharam) vitorias[n] = (vitorias[n] ?? 0) + 1;
    const melhor = Object.entries(novos).sort((a, b) => b[1].melhorSequencia - a[1].melhorSequencia)[0];
    const bateu = melhor && melhor[1].melhorSequencia > 0 && melhor[1].melhorSequencia > (placar.recorde?.sequencia ?? 0);
    const recorde = bateu ? { nome: melhor[0], sequencia: melhor[1].melhorSequencia } : placar.recorde;
    setPlacar({ vitorias, recorde });
    setFase({ nome: 'fim', novoRecorde: bateu ? recorde! : null });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida ? placarDePessoas(jogadores, Object.fromEntries(jogadores.map((j) => [j, resultados[j]?.acertos ?? 0]))) : null);
  usePainel(fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: vencedores(resultados), festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasMaisOuMenos />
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
          mensagem="Os acertos desta partida serão perdidos."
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
          <span className="sutil">⚖️ Mais ou menos</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'turno' && (
        <TurnoScreen
          key={`vez-${vez}`}
          pessoa={ordem[vez]}
          vez={vez}
          totalVezes={ordem.length}
          tipos={config.tipos}
          tempo={config.tempo}
          pausado={janela !== null}
          vistas={vistas}
          resultados={resultados}
          proxima={ordem[vez + 1] ?? null}
          aoMarcarVista={(c) => setVistas((v) => [...v, c])}
          aoTerminar={fimDaVez}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen resultados={resultados} vencedores={vencedores(resultados)} novoRecorde={fase.novoRecorde} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
