// ============================================================
// Quem é mais provável…: controla as fases do jogo.
// configurar -> perguntas (uma por vez) -> o mais provável da noite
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
import { CONFIG_PADRAO_PROVAVEL, darTitulo, sortearPerguntas, campeoes } from './logic';
import type { ConfigProvavel, Titulos } from './types';
import RegrasProvavel from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import PerguntaScreen from './screens/PerguntaScreen';
import FimScreen from './screens/FimScreen';

type Fase = { nome: 'config' } | { nome: 'perguntas' } | { nome: 'fim' };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

export default function ProvavelGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigProvavel>('provavel:config', CONFIG_PADRAO_PROVAVEL);
  const config: ConfigProvavel = { ...CONFIG_PADRAO_PROVAVEL, ...configSalva };
  const [usadas, setUsadas] = useSalvo<string[]>('provavel:usadas', []);

  const salva = usePartidaSalva<{ fase: Fase; perguntas: string[]; indice: number; titulos: Titulos }>(); // 💾 continuando uma partida que parou no meio?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [perguntas, setPerguntas] = useState<string[]>(salva?.perguntas ?? []);
  const [indice, setIndice] = useState(salva?.indice ?? 0);
  const [titulos, setTitulos] = useState<Titulos>(salva?.titulos ?? {});

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, perguntas, indice, titulos }, [fase, indice], situacaoDaFase(fase.nome), `Pergunta ${indice + 1} de ${perguntas.length}`);

  function novaPartida() {
    const lista = sortearPerguntas(config, usadas);
    setUsadas([...usadas, ...lista].slice(-80));
    setPerguntas(lista);
    setIndice(0);
    setTitulos({});
    setJanela(null);
    setFase({ nome: 'perguntas' });
  }

  function proxima(ganhadores: string[]) {
    setTitulos(darTitulo(titulos, ganhadores, perguntas[indice]));
    if (indice + 1 >= perguntas.length) setFase({ nome: 'fim' });
    else setIndice(indice + 1);
  }

  // 📺 O que a TV mostra (só o que todos já podem ver)
  usePlacarNaTv(emPartida && Object.keys(titulos).length ? placarDePessoas(jogadores, Object.fromEntries(jogadores.map((j) => [j, titulos[j]?.length ?? 0]))) : null);
  usePainel(fase.nome === 'fim' ? { emojis: '👑', chamada: 'Quem ganhou mais títulos na noite', pessoas: campeoes(jogadores, titulos), festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasProvavel />
          <Botao onClick={() => setJanela(emPartida ? 'pausa' : null)}>Entendi!</Botao>
        </Janela>
      )}
      {janela === 'pausa' && (
        <Janela titulo="⏸️ Pausa" aoFechar={() => setJanela(null)}>
          <Botao cor="verde" onClick={() => setJanela(null)}>▶️ Continuar</Botao>
          <Botao cor="branco" onClick={() => setJanela('regras')}>❓ Como jogar</Botao>
          <Botao cor="laranja" onClick={() => { setJanela(null); setFase({ nome: 'fim' }); }}>👑 Encerrar e ver os títulos</Botao>
          <Botao cor="vermelho" onClick={() => setJanela('confirmar-sair')}>🚪 Sair da partida</Botao>
        </Janela>
      )}
      {janela === 'confirmar-sair' && (
        <Confirmar
          titulo="🚪 Sair da partida?"
          mensagem="Os títulos desta partida serão perdidos."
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
        <span className="sutil">🙋 Quem é mais provável…</span>
        <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
      </div>
      {fase.nome === 'perguntas' && (
        <PerguntaScreen
          key={indice}
          pergunta={perguntas[indice]}
          numero={indice + 1}
          total={perguntas.length}
          jogadores={jogadores}
          modo={config.modo}
          ultima={indice + 1 >= perguntas.length}
          aoTerminar={proxima}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen jogadores={jogadores} titulos={titulos} aoJogarDeNovo={novaPartida} aoSair={() => setFase({ nome: 'config' })} />
      )}
      {janelas}
    </>
  );
}
