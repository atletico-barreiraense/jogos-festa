// ============================================================
// Enigma de emojis: controla as fases do jogo.
// configurar -> enigma (dicas, resposta) -> … -> fim
// ============================================================
import { useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { painelDosTimes, placarDeTimes } from '../../lib/painel';
import { plural } from '../../lib/texto';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { ajustarTimes, maxTimes, type Time } from '../../lib/times';
import { useAjustes } from '../../lib/ajustes';
import { vezDoNatal } from '../../lib/natal';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import FimTimes from '../../components/FimTimes';
import { timesVencedores } from '../mimica/logic';
import { CATEGORIA_NATAL_EMOJIS, CONFIG_PADRAO_EMOJIS, sortearEnigma, timeDaVez, totalDeEnigmas } from './logic';
import type { ConfigEmojis, Enigma, Jogada, PlacarEmojis } from './types';
import RegrasEmojis from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import EnigmaScreen from './screens/EnigmaScreen';
import FimJuntosScreen from './screens/FimJuntosScreen';

type Fase = { nome: 'config' } | { nome: 'enigma'; enigma: Enigma } | { nome: 'fim'; recordeAnterior?: number };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function EmojisGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigEmojis>('emojis:config', CONFIG_PADRAO_EMOJIS);
  const [usadas, setUsadas] = useSalvo<string[]>('emojis:usadas', []);
  const [placar, setPlacar] = useSalvo<PlacarEmojis>('emojis:placar', { recordes: {} });
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = quantosTimes >= 2 ? ajustarTimes(timesSalvos, jogadores, quantosTimes) : [];
  const modo = configSalva.modo === 'times' && times.length >= 2 ? 'times' : 'juntos';
  const config: ConfigEmojis = { ...CONFIG_PADRAO_EMOJIS, ...configSalva, modo };

  const { natal } = useAjustes().ajustes; // 🎄 pacote de Natal (opcional)
  const salva = usePartidaSalva<{ fase: Fase; vez: number; jogadas: Jogada[]; timesDaPartida: Time[] }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [vez, setVez] = useState(salva?.vez ?? 0);
  const [jogadas, setJogadas] = useState<Jogada[]>(salva?.jogadas ?? []);
  const [timesDaPartida, setTimesDaPartida] = useState<Time[]>(salva?.timesDaPartida ?? times);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });

  const total = totalDeEnigmas(config, timesDaPartida.length || 1);
  useGuardarPartida({ fase, vez, jogadas, timesDaPartida }, [fase], situacaoDaFase(fase.nome), `Enigma ${vez + 1} de ${total}`);
  const indiceTime = timeDaVez(timesDaPartida, vez);
  const pontosTimes = timesDaPartida.map((_, i) => jogadas.filter((j) => j.indiceTime === i).reduce((s, j) => s + j.pontos, 0));
  const totalJuntos = jogadas.reduce((s, j) => s + j.pontos, 0);

  function proximoEnigma(lista: string[]) {
    const enigma = sortearEnigma(vezDoNatal(natal) ? [CATEGORIA_NATAL_EMOJIS.id] : config.categorias, lista);
    setUsadas([...lista, enigma.id].slice(-110));
    return enigma;
  }

  function comecar() {
    if (modo === 'times') setTimesSalvos(times);
    setTimesDaPartida(times);
    setVez(0);
    setJogadas([]);
    setJanela(null);
    setFase({ nome: 'enigma', enigma: proximoEnigma(usadas) });
  }

  function terminarEnigma(pontos: number) {
    if (fase.nome !== 'enigma') return;
    const novas = [...jogadas, { enigma: fase.enigma, pontos, indiceTime }];
    setJogadas(novas);
    if (vez + 1 >= total) {
      if (modo === 'juntos') {
        const soma = novas.reduce((s, j) => s + j.pontos, 0);
        const chave = String(config.rodadas);
        const anterior = placar.recordes?.[chave];
        if (soma > 0 && (anterior === undefined || soma > anterior)) setPlacar({ recordes: { ...placar.recordes, [chave]: soma } });
        setFase({ nome: 'fim', recordeAnterior: anterior });
      } else setFase({ nome: 'fim' });
      return;
    }
    setVez(vez + 1);
    setFase({ nome: 'enigma', enigma: proximoEnigma(usadas) });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(!emPartida ? null : modo === 'times' ? placarDeTimes(timesDaPartida, pontosTimes) : [{ nome: 'Grupo', emoji: '🧩', cor: '#7c3aed', pontos: String(totalJuntos) }]);
  usePainel(fase.nome !== 'fim' ? null : modo === 'times' ? painelDosTimes(timesDaPartida, timesVencedores(pontosTimes)) : { emojis: '🧩', titulo: `${plural(totalJuntos, 'ponto', 'pontos')} do grupo!`, festa: true });

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasEmojis />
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
          mensagem="Os pontos desta partida serão perdidos."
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
        <ConfigScreen jogadores={jogadores} config={config} times={times} placar={placar} aoMudar={setConfig} aoMudarTimes={setTimesSalvos} aoComecar={comecar} aoVoltar={aoSair} aoVerRegras={() => setJanela('regras')} />
        {janelas}
      </>
    );
  }

  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">🧩 Enigma de emojis</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'enigma' && (
        <EnigmaScreen
          key={`enigma-${vez}`}
          enigma={fase.enigma}
          vez={vez}
          total={total}
          time={modo === 'times' ? timesDaPartida[indiceTime] : null}
          times={modo === 'times' ? timesDaPartida : null}
          pontosTimes={pontosTimes}
          totalJuntos={totalJuntos}
          tempo={config.tempo}
          pausado={janela !== null}
          ultimo={vez + 1 >= total}
          aoTerminar={terminarEnigma}
        />
      )}
      {fase.nome === 'fim' && modo === 'juntos' && (
        <FimJuntosScreen jogadas={jogadas} recordeAnterior={fase.recordeAnterior} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {fase.nome === 'fim' && modo === 'times' && (
        <FimTimes times={timesDaPartida} pontos={pontosTimes} vencedores={timesVencedores(pontosTimes)} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
