// ============================================================
// Termômetro: controla as fases do jogo.
// configurar -> dica (vê o alvo) -> palpite do grupo -> revelação -> … -> fim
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
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import FimTimes from '../../components/FimTimes';
import { timesVencedores } from '../mimica/logic';
import {
  chaveEscala, CONFIG_PADRAO_TERMOMETRO, pontuar, quemDaDica, sortearAlvo, sortearEscala, totalDeVezes,
} from './logic';
import type { ConfigTermometro, Escala, Jogada, PlacarTermometro } from './types';
import RegrasTermometro from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import DicaScreen from './screens/DicaScreen';
import PalpiteScreen from './screens/PalpiteScreen';
import RevelacaoScreen from './screens/RevelacaoScreen';
import FimJuntosScreen from './screens/FimJuntosScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'dica'; escala: Escala; alvo: number; trocou: boolean }
  | { nome: 'palpite'; escala: Escala; alvo: number }
  | { nome: 'revelacao' }
  | { nome: 'fim'; recordeAnterior?: number };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function TermometroGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigTermometro>('termometro:config', CONFIG_PADRAO_TERMOMETRO);
  const config: ConfigTermometro = { ...CONFIG_PADRAO_TERMOMETRO, ...configSalva };
  const [usadas, setUsadas] = useSalvo<string[]>('termometro:usadas', []);
  const [placar, setPlacar] = useSalvo<PlacarTermometro>('termometro:placar', { recordes: {} });
  // Times ficam salvos para todos os jogos em equipe (chave "times")
  const [timesSalvos, setTimesSalvos] = useSalvo<Time[]>('times', []);
  const quantosTimes = Math.min(Math.max(2, timesSalvos.length), maxTimes(jogadores.length));
  const times = quantosTimes >= 2 ? ajustarTimes(timesSalvos, jogadores, quantosTimes) : [];
  const modo = config.modo === 'times' && times.length >= 2 ? 'times' : 'juntos';
  const configValida: ConfigTermometro = { ...config, modo };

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

  const total = totalDeVezes(configValida, timesDaPartida.length || 1);
  useGuardarPartida({ fase, vez, jogadas, timesDaPartida }, [fase], situacaoDaFase(fase.nome), `Dica ${vez + 1} de ${total}`);
  const { pessoa, indiceTime } = quemDaDica(configValida, jogadores, timesDaPartida, vez);
  const timeDaVez = modo === 'times' ? timesDaPartida[indiceTime] : null;
  const pontosTimes = timesDaPartida.map((_, i) => jogadas.filter((j) => j.indiceTime === i).reduce((s, j) => s + j.pontos, 0));
  const totalJuntos = jogadas.reduce((s, j) => s + j.pontos, 0);

  function novaEscala(evitar?: Escala) {
    const escala = sortearEscala(usadas, undefined, evitar);
    setUsadas([...usadas, chaveEscala(escala)].slice(-60));
    return escala;
  }

  function comecar() {
    if (modo === 'times') setTimesSalvos(times);
    setTimesDaPartida(times);
    setVez(0);
    setJogadas([]);
    setJanela(null);
    setFase({ nome: 'dica', escala: novaEscala(), alvo: sortearAlvo(), trocou: false });
  }

  function confirmarPalpite(palpite: number) {
    if (fase.nome !== 'palpite') return;
    setJogadas([...jogadas, { escala: fase.escala, alvo: fase.alvo, palpite, pontos: pontuar(fase.alvo, palpite), quemDeuDica: pessoa, indiceTime }]);
    setFase({ nome: 'revelacao' });
  }

  function proxima() {
    if (vez + 1 >= total) {
      if (modo === 'juntos') {
        const chave = String(config.rodadas);
        const anterior = placar.recordes?.[chave];
        if (anterior === undefined || totalJuntos > anterior) setPlacar({ recordes: { ...placar.recordes, [chave]: totalJuntos } });
        setFase({ nome: 'fim', recordeAnterior: anterior });
      } else {
        setFase({ nome: 'fim' });
      }
      return;
    }
    setVez(vez + 1);
    setFase({ nome: 'dica', escala: novaEscala(), alvo: sortearAlvo(), trocou: false });
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(!emPartida ? null : modo === 'times' ? placarDeTimes(timesDaPartida, pontosTimes) : [{ nome: 'Grupo', emoji: '🌡️', cor: '#7c3aed', pontos: String(totalJuntos) }]);
  const jogadaTv = jogadas[jogadas.length - 1];
  usePainel(
    fase.nome === 'dica' ? { etapa: `Dica ${vez + 1} de ${total}`, time: timeDaVez, chamada: `${pessoa} está pensando numa dica…`, medidor: { ...fase.escala } } // sem o alvo!
      : fase.nome === 'revelacao' && jogadaTv ? { etapa: `Dica ${vez + 1} de ${total}`, medidor: { ...jogadaTv.escala, ponteiro: jogadaTv.palpite, alvo: jogadaTv.alvo }, titulo: `+${plural(jogadaTv.pontos, 'ponto', 'pontos')}`, festa: jogadaTv.pontos === 4 }
        : fase.nome === 'fim' ? (modo === 'times' ? painelDosTimes(timesDaPartida, timesVencedores(pontosTimes)) : { emojis: '🌡️', titulo: `${plural(totalJuntos, 'ponto', 'pontos')} do grupo!`, festa: true }) : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasTermometro />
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
        <ConfigScreen
          jogadores={jogadores}
          config={configValida}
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

  const ultima = jogadas[jogadas.length - 1];
  const proximoTime = modo === 'times' ? timesDaPartida[(vez + 1) % timesDaPartida.length] : null;
  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">🌡️ Termômetro</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'dica' && (
        <DicaScreen
          key={`dica-${vez}`}
          pessoa={pessoa}
          time={timeDaVez}
          escala={fase.escala}
          alvo={fase.alvo}
          vez={vez}
          total={total}
          podeTrocar={!fase.trocou}
          aoTrocarEscala={() => setFase({ ...fase, escala: novaEscala(fase.escala), trocou: true })}
          aoEsconder={() => setFase({ nome: 'palpite', escala: fase.escala, alvo: fase.alvo })}
        />
      )}
      {fase.nome === 'palpite' && (
        <PalpiteScreen key={`palpite-${vez}`} pessoa={pessoa} time={timeDaVez} escala={fase.escala} tempo={config.tempo} pausado={janela !== null} aoConfirmar={confirmarPalpite} />
      )}
      {fase.nome === 'revelacao' && ultima && (
        <RevelacaoScreen
          key={`rev-${vez}`}
          jogada={ultima}
          times={modo === 'times' ? timesDaPartida : null}
          pontosTimes={pontosTimes}
          totalJuntos={totalJuntos}
          textoContinuar={vez + 1 >= total ? '🏁 Ver resultado' : proximoTime ? `▶️ Próximo: Time ${proximoTime.emoji} ${proximoTime.nome}` : '▶️ Próxima dica'}
          aoContinuar={proxima}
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
