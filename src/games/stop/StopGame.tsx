// ============================================================
// Stop relâmpago: controla as fases do jogo.
// configurar -> letra -> respostas em roda -> 💥 -> próxima letra… -> fim
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDeVidas } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  CONFIG_PADRAO_STOP, perderVida, proximoVivo, sortearCategoria, sortearLetra, tempoDaLetra, vencedor,
} from './logic';
import type { Categoria, ConfigStop, PlacarStop } from './types';
import RegrasStop from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import JogoScreen from './screens/JogoScreen';
import ExplosaoScreen from './screens/ExplosaoScreen';
import FimScreen from './screens/FimScreen';

type Rodada = { letra: string; numeroLetra: number; atual: string; categoria: Categoria; usadas: string[]; vez: number };
type Fase =
  | { nome: 'config' }
  | { nome: 'jogando' }
  | { nome: 'explosao'; quem: string; motivo: 'tempo' | 'naovaleu' }
  | { nome: 'fim'; vencedor: string };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function StopGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigStop>('stop:config', CONFIG_PADRAO_STOP);
  const config: ConfigStop = { ...CONFIG_PADRAO_STOP, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarStop>('stop:placar', {});

  const [fase, setFase] = useState<Fase>({ nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [vidas, setVidas] = useState<Record<string, number>>({});
  const [rodada, setRodada] = useState<Rodada | null>(null);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });

  function novaLetra(quemComeca: string, numeroLetra: number, anterior: string | null) {
    const categoria = sortearCategoria([]);
    setRodada({ letra: sortearLetra(config, anterior), numeroLetra, atual: quemComeca, categoria, usadas: [categoria.nome], vez: 0 });
    setFase({ nome: 'jogando' });
  }

  function comecar() {
    setVidas(Object.fromEntries(jogadores.map((j) => [j, config.vidas])));
    setJanela(null);
    novaLetra(jogadores[Math.floor(Math.random() * jogadores.length)], 0, null);
  }

  function valeu() {
    if (!rodada) return;
    const categoria = sortearCategoria(rodada.usadas);
    setRodada({ ...rodada, atual: proximoVivo(jogadores, vidas, rodada.atual), categoria, usadas: [...rodada.usadas, categoria.nome], vez: rodada.vez + 1 });
  }

  function trocarCategoria() {
    if (!rodada) return;
    const categoria = sortearCategoria(rodada.usadas);
    setRodada({ ...rodada, categoria, usadas: [...rodada.usadas, categoria.nome], vez: rodada.vez + 1 });
  }

  function perder(motivo: 'tempo' | 'naovaleu') {
    if (!rodada || fase.nome !== 'jogando') return;
    setVidas(perderVida(vidas, rodada.atual));
    setFase({ nome: 'explosao', quem: rodada.atual, motivo });
  }

  function depoisDaExplosao() {
    if (!rodada || fase.nome !== 'explosao') return;
    const quemVenceu = vencedor(jogadores, vidas);
    if (quemVenceu) {
      setPlacar({ ...placar, [quemVenceu]: (placar[quemVenceu] ?? 0) + 1 });
      setFase({ nome: 'fim', vencedor: quemVenceu });
      return;
    }
    novaLetra(proximoVivo(jogadores, vidas, fase.quem), rodada.numeroLetra + 1, rodada.letra);
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida ? placarDeVidas(jogadores, vidas) : null);
  usePainel(
    fase.nome === 'explosao' ? { emojis: '💥', chamada: fase.motivo === 'tempo' ? 'Acabou o tempo de' : 'Não valeu a resposta de', pessoas: [fase.quem] }
      : fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: [fase.vencedor], festa: true } : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasStop />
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

  if (fase.nome === 'config' || !rodada) {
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
          <span className="sutil">⚡ Stop relâmpago</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'jogando' && (
        <JogoScreen
          key={`letra-${rodada.numeroLetra}`}
          jogadores={jogadores}
          vidas={vidas}
          atual={rodada.atual}
          letra={rodada.letra}
          categoria={rodada.categoria}
          tempo={tempoDaLetra(config, rodada.numeroLetra)}
          numeroLetra={rodada.numeroLetra}
          vez={rodada.vez}
          pausado={janela !== null}
          aoValeu={valeu}
          aoPerder={perder}
          aoTrocarCategoria={trocarCategoria}
        />
      )}
      {fase.nome === 'explosao' && (
        <ExplosaoScreen
          key={`explosao-${rodada.numeroLetra}`}
          quem={fase.quem}
          vidas={vidas[fase.quem] ?? 0}
          motivo={fase.motivo}
          fimDeJogo={vencedor(jogadores, vidas) !== null}
          aoContinuar={depoisDaExplosao}
        />
      )}
      {fase.nome === 'fim' && <FimScreen vencedor={fase.vencedor} letras={rodada.numeroLetra + 1} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />}
      {janelas}
    </>
  );
}
