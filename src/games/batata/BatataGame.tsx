// ============================================================
// Batata quente: controla as fases do jogo.
// configurar -> preparar rodada -> rodada -> explosão -> (próxima rodada | fim)
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDeVidas } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { pedirPermissaoMovimento } from '../../lib/queda';
import { sortearUm } from '../../lib/sorteio';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  CONFIG_PADRAO_BATATA, perderVida, proximo, sortearTema, sortearTempoBomba, vencedor, vidasIniciais,
} from './logic';
import type { ConfigBatata, MotivoExplosao, PlacarBatata, Vidas } from './types';
import RegrasBatata from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import PrepararScreen from './screens/PrepararScreen';
import RodadaScreen from './screens/RodadaScreen';
import ExplosaoScreen from './screens/ExplosaoScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'preparar' }
  | { nome: 'rodada'; tema: string; tempoMs: number }
  | { nome: 'explosao'; quem: string; motivo: MotivoExplosao; tema: string }
  | { nome: 'fim'; vencedor: string };

type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function BatataGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigBatata>('batata:config', CONFIG_PADRAO_BATATA);
  const config: ConfigBatata = { ...CONFIG_PADRAO_BATATA, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarBatata>('batata:placar', {});
  const [temasRecentes, setTemasRecentes] = useSalvo<string[]>('batata:temas-recentes', []);

  const [fase, setFase] = useState<Fase>({ nome: 'config' });
  const [vidas, setVidas] = useState<Vidas>({});
  const [comecaCom, setComecaCom] = useState('');
  const [rodada, setRodada] = useState(1);
  const [janela, setJanela] = useState<JanelaAberta>(null);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);

  // Botão voltar: fecha janelas; no meio da partida abre a pausa; na configuração, sai.
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });

  // Se o app for para segundo plano no meio da rodada, pausa (para a bomba não explodir sozinha)
  useEffect(() => {
    const aoSumir = () => { if (document.visibilityState === 'hidden' && fase.nome === 'rodada') setJanela('pausa'); };
    document.addEventListener('visibilitychange', aoSumir);
    return () => document.removeEventListener('visibilitychange', aoSumir);
  }, [fase.nome]);

  function novaPartida() {
    void pedirPermissaoMovimento(); // iPhone: precisa pedir para usar o detector de "celular jogado"
    setVidas(vidasIniciais(jogadores, config.vidas));
    setComecaCom(sortearUm(jogadores));
    setRodada(1);
    setJanela(null);
    setFase({ nome: 'preparar' });
  }

  function comecarRodada() {
    const tema = sortearTema(temasRecentes);
    setTemasRecentes([...temasRecentes, tema].slice(-40));
    setFase({ nome: 'rodada', tema, tempoMs: sortearTempoBomba(config.duracao) });
  }

  function aoExplodir(quem: string, motivo: MotivoExplosao) {
    if (fase.nome !== 'rodada') return;
    setVidas(perderVida(vidas, quem));
    setFase({ nome: 'explosao', quem, motivo, tema: fase.tema });
  }

  function depoisDaExplosao(quem: string) {
    const ganhou = vencedor(jogadores, vidas);
    if (ganhou) {
      setPlacar({ ...placar, [ganhou]: (placar[ganhou] ?? 0) + 1 });
      setFase({ nome: 'fim', vencedor: ganhou });
      return;
    }
    // Quem perdeu começa a próxima rodada (se ainda estiver no jogo)
    setComecaCom((vidas[quem] ?? 0) > 0 ? quem : proximo(jogadores, vidas, quem));
    setRodada(rodada + 1);
    setFase({ nome: 'preparar' });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida ? placarDeVidas(jogadores, vidas) : null);
  usePainel(
    fase.nome === 'rodada' ? { etapa: `Rodada ${rodada}`, chamada: '🥔 Falem algo do tema e passem!', titulo: fase.tema, texto: 'A bomba pode explodir a qualquer momento… 💣' }
      : fase.nome === 'explosao' ? { emojis: '💥', chamada: 'Explodiu com', pessoas: [fase.quem], texto: fase.motivo === 'jogou' ? 'Celular jogado não vale!' : 'Perdeu uma vida!' }
        : fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: [fase.vencedor], festa: true } : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasBatata />
          <Botao onClick={() => setJanela(emPartida ? 'pausa' : null)}>Entendi!</Botao>
        </Janela>
      )}
      {janela === 'pausa' && (
        <Janela titulo="⏸️ Pausa" aoFechar={() => setJanela(null)}>
          <p className="sutil" style={{ textAlign: 'center' }}>A bomba está parada. 💣</p>
          <Botao cor="verde" onClick={() => setJanela(null)}>▶️ Continuar</Botao>
          <Botao cor="branco" onClick={() => setJanela('regras')}>❓ Como jogar</Botao>
          <Botao cor="vermelho" onClick={() => setJanela('confirmar-sair')}>🚪 Sair da partida</Botao>
        </Janela>
      )}
      {janela === 'confirmar-sair' && (
        <Confirmar
          titulo="🚪 Sair da partida?"
          mensagem="A partida atual será perdida (as vitórias continuam salvas)."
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
          placar={placar}
          aoMudar={setConfig}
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
        <span className="sutil">🥔 Batata quente</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'preparar' && (
        <PrepararScreen rodada={rodada} jogadores={jogadores} vidas={vidas} comecaCom={comecaCom} modo={config.modo} aoComecar={comecarRodada} />
      )}
      {fase.nome === 'rodada' && (
        <RodadaScreen
          key={rodada}
          jogadores={jogadores}
          vidas={vidas}
          comecaCom={comecaCom}
          tema={fase.tema}
          tempoMs={fase.tempoMs}
          modo={config.modo}
          pausado={janela !== null}
          aoExplodir={aoExplodir}
        />
      )}
      {fase.nome === 'explosao' && (
        <ExplosaoScreen
          quem={fase.quem}
          motivo={fase.motivo}
          vidasRestantes={vidas[fase.quem] ?? 0}
          tema={fase.tema}
          textoContinuar={vencedor(jogadores, vidas) ? '🏆 Ver quem venceu' : '▶️ Próxima rodada'}
          aoContinuar={() => depoisDaExplosao(fase.quem)}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen
          vencedor={fase.vencedor}
          jogadores={jogadores}
          placar={placar}
          aoJogarDeNovo={novaPartida}
          aoSair={() => setFase({ nome: 'config' })}
        />
      )}
      {janelas}
    </>
  );
}
