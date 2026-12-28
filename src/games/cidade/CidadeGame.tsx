// ============================================================
// Cidade dorme: controla as fases do jogo.
// configurar -> noite -> amanhecer (conversa) -> votação -> resultado -> noite… -> fim
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { tocar } from '../../lib/sons';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  apurarVotos, CONFIG_PADRAO_CIDADE, eliminarNaVotacao, novaPartida as sortearPartida,
  registrarPartida, resolverNoite, vencedor, PAPEIS } from './logic';
import { regrasDoDia, sortearAcontecimento } from './acontecimentos';
import type { AcoesNoite, ConfigCidade, Partida, PlacarCidade, ResultadoNoite, Vencedor } from './types';
import RegrasCidade from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import NoiteScreen from './screens/NoiteScreen';
import AmanhecerScreen from './screens/AmanhecerScreen';
import VotacaoScreen from './screens/VotacaoScreen';
import ResultadoVotoScreen from './screens/ResultadoVotoScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'noite' }
  | { nome: 'amanhecer'; resultado: ResultadoNoite }
  | { nome: 'votacao' }
  | { nome: 'resultado-voto'; eliminado: string | null; contagem: [string, number][] }
  | { nome: 'fim'; vencedor: Vencedor };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function CidadeGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigCidade>('cidade:config', CONFIG_PADRAO_CIDADE);
  const config: ConfigCidade = { ...CONFIG_PADRAO_CIDADE, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarCidade>('cidade:placar', {});

  const salva = usePartidaSalva<{ fase: Fase; partida: Partida | null }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [partida, setPartida] = useState<Partida | null>(salva?.partida ?? null);
  const [janela, setJanela] = useState<JanelaAberta>(null);

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida && fase.nome !== 'fim') setJanela('pausa');
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else aoSair();
  });
  useGuardarPartida({ fase, partida }, [fase], situacaoDaFase(fase.nome), partida ? `Dia ${partida.dia}` : '');

  // De noite, o fundo do app escurece (e clareia de novo ao amanhecer)
  const noite = fase.nome === 'noite';
  useEffect(() => {
    document.documentElement.classList.toggle('modo-noite', noite);
    return () => document.documentElement.classList.remove('modo-noite');
  }, [noite]);

  function comecar() {
    setPartida(sortearPartida(jogadores, config));
    setJanela(null);
    tocar('suspense');
    setFase({ nome: 'noite' });
  }

  function terminar(p: Partida, quem: Vencedor) {
    setPlacar(registrarPartida(placar, p, quem));
    setFase({ nome: 'fim', vencedor: quem });
  }

  function fimDaNoite(acoes: AcoesNoite) {
    if (!partida) return;
    const { partida: depois, resultado } = resolverNoite(partida, acoes);
    setPartida(vencedor(depois) ? depois : sortearAcontecimento(depois, config));
    setFase({ nome: 'amanhecer', resultado });
  }

  function fimDaVotacao(votos: Record<string, string>) {
    const { eliminado, contagem } = apurarVotos(votos);
    setFase({ nome: 'resultado-voto', eliminado, contagem });
  }

  function depoisDoResultado(eliminado: string | null) {
    if (!partida) return;
    const depois = eliminarNaVotacao(partida, eliminado);
    setPartida(depois);
    const quem = vencedor(depois);
    if (quem) terminar(depois, quem);
    else setFase({ nome: 'noite' });
  }

  const dia = partida ? regrasDoDia(partida, config) : null; // o acontecimento de hoje pode mudar o tempo e a votação

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida && partida ? partida.jogadores.map((nome) => {
    const saida = partida.saidas.find((s) => s.nome === nome);
    return { nome, pontos: saida ? (config.revelarPapel || fase.nome === 'fim' ? PAPEIS[saida.papel].icone : '💤') : '', fora: !!saida };
  }) : null);
  usePainel(
    fase.nome === 'votacao' && !dia?.secreta ? { emojis: '🗳️', titulo: 'Quem sai da cidade?', texto: 'Contem até 3 e apontem todos juntos!' }
      : fase.nome === 'fim' && partida ? {
        emojis: { cidade: '🏘️', lobisomens: '🐺', coringa: '🃏' }[fase.vencedor], festa: true,
        titulo: { cidade: 'A cidade venceu!', lobisomens: 'Os lobisomens venceram!', coringa: 'O Coringa venceu!' }[fase.vencedor],
        itens: partida.jogadores.map((n) => ({ rotulo: PAPEIS[partida.papeis[n]].icone, texto: n, detalhe: PAPEIS[partida.papeis[n]].nome })),
      } : null,
  );

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasCidade />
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

  if (fase.nome === 'config' || !partida || !dia) {
    return (
      <>
        <ConfigScreen
          jogadores={jogadores}
          config={config}
          placar={placar}
          aoMudar={setConfig}
          aoZerarPlacar={() => setPlacar({})}
          aoComecar={comecar}
          aoVoltar={aoSair}
          aoVerRegras={() => setJanela('regras')}
        />
        {janelas}
      </>
    );
  }

  const quemVenceu = vencedor(partida);
  return (
    <>
      {fase.nome !== 'fim' && (
        <div className="topo">
          <span className="sutil">🐺 Cidade dorme</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'noite' && <NoiteScreen key={`noite-${partida.dia}`} partida={partida} fantasmas={config.fantasmas} aoTerminar={fimDaNoite} />}
      {fase.nome === 'amanhecer' && (
        <AmanhecerScreen
          key={`dia-${partida.dia}`}
          partida={partida}
          resultado={fase.resultado}
          revelarPapel={config.revelarPapel}
          tempoConversa={dia.tempo}
          fimDeJogo={quemVenceu !== null}
          pausado={janela !== null}
          aoVotar={() => setFase({ nome: 'votacao' })}
          aoVerFim={() => quemVenceu && terminar(partida, quemVenceu)}
        />
      )}
      {fase.nome === 'votacao' && <VotacaoScreen key={`voto-${partida.dia}`} partida={partida} secreta={dia.secreta} alguemSai={dia.alguemSai} aoTerminar={fimDaVotacao} />}
      {fase.nome === 'resultado-voto' && (
        <ResultadoVotoScreen
          key={`resultado-${partida.dia}`}
          partida={partida}
          eliminado={fase.eliminado}
          contagem={fase.contagem}
          secreta={dia.secreta}
          revelarPapel={config.revelarPapel}
          fimDeJogo={vencedor(eliminarNaVotacao(partida, fase.eliminado)) !== null}
          aoContinuar={() => depoisDoResultado(fase.eliminado)}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen partida={partida} vencedor={fase.vencedor} aoJogarDeNovo={comecar} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
