// ============================================================
// Telefone sem fio desenhado: controla as fases do jogo.
// configurar -> corrente (vez de cada um) -> revelação -> (próxima corrente) -> fim
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { useEntradaNaTv, usePainel } from '../../lib/usePainel';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import { CONFIG_PADRAO_TELEFONE, ordemDaCorrente, sortearFrase } from './logic';
import type { ConfigTelefone, Corrente, Passo } from './types';
import RegrasTelefone from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import TurnoScreen from './screens/TurnoScreen';
import RevelacaoScreen from './screens/RevelacaoScreen';
import FimScreen from './screens/FimScreen';

type Fase = { nome: 'config' } | { nome: 'turno' } | { nome: 'revelacao' } | { nome: 'fim' };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function TelefoneGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigTelefone>('telefone:config', CONFIG_PADRAO_TELEFONE);
  const config: ConfigTelefone = { ...CONFIG_PADRAO_TELEFONE, ...configSalva };
  const [usadas, setUsadas] = useSalvo<string[]>('telefone:usadas', []);

  const salva = usePartidaSalva<{ fase: Fase; rodada: number; inicio: number; correntes: Corrente[] }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [rodada, setRodada] = useState(salva?.rodada ?? 0);
  const [inicio, setInicio] = useState(salva?.inicio ?? 0);       // quem começa a 1ª corrente (muda a cada partida)
  const [correntes, setCorrentes] = useState<Corrente[]>(salva?.correntes ?? []);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, rodada, inicio, correntes }, [fase, correntes], situacaoDaFase(fase.nome), `Rodada ${rodada + 1} de ${config.rodadas}`);

  const ordem = ordemDaCorrente(jogadores, inicio + rodada);
  const corrente = correntes[rodada] ?? { passos: [] };

  function comecar() {
    setInicio(Math.floor(Math.random() * jogadores.length));
    setRodada(0);
    setCorrentes([{ passos: [] }]);
    setJanela(null);
    setFase({ nome: 'turno' });
  }

  function entregar(passo: Passo) {
    const atualizada = { passos: [...corrente.passos, passo] };
    setCorrentes(correntes.map((c, i) => (i === rodada ? atualizada : c)));
    if (atualizada.passos.length >= ordem.length) setFase({ nome: 'revelacao' });
  }

  function depoisDaRevelacao() {
    if (rodada + 1 < config.rodadas) {
      setRodada(rodada + 1);
      setCorrentes([...correntes, { passos: [] }]);
      setFase({ nome: 'turno' });
    } else {
      setFase({ nome: 'fim' });
    }
  }

  function sortear() {
    const frase = sortearFrase(usadas);
    setUsadas([...usadas, frase].slice(-60));
    return frase;
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePainel(fase.nome === 'fim' ? { emojis: '🎬', titulo: 'Fim! Qual foi a corrente mais engraçada?', festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasTelefone />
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
          mensagem="Os desenhos desta partida serão perdidos."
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
        <ConfigScreen jogadores={jogadores} config={config} aoMudar={setConfig} aoComecar={comecar} aoVoltar={aoSair} aoVerRegras={() => setJanela('regras')} />
        {janelas}
      </>
    );
  }

  const indice = corrente.passos.length;
  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">✏️ Telefone sem fio</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'turno' && indice < ordem.length && (
        <TurnoScreen
          key={`${rodada}-${indice}`}
          rodada={rodada}
          totalRodadas={config.rodadas}
          ordem={ordem}
          indice={indice}
          anterior={corrente.passos[indice - 1] ?? null}
          tempoDesenho={config.tempoDesenho}
          pausado={janela !== null}
          sortearFrase={sortear}
          aoEntregar={entregar}
        />
      )}
      {fase.nome === 'revelacao' && (
        <RevelacaoScreen key={`rev-${rodada}`} corrente={corrente} rodada={rodada} totalRodadas={config.rodadas} aoContinuar={depoisDaRevelacao} />
      )}
      {fase.nome === 'fim' && <FimScreen correntes={correntes} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />}
      {janelas}
    </>
  );
}
