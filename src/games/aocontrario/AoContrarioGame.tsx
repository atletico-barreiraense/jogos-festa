// ============================================================
// Voz ao contrário: controla as fases do jogo.
// configurar -> mestre (grava a frase) -> ouvir -> imitar (cada um) -> show (cada um) -> palpite -> frase -> … -> fim
// Os sons ficam só na memória. Por isso, se o app fechar no meio, a rodada recomeça na vez do mestre.
// ============================================================
import { useEffect, useState } from 'react';
import type { PropsDoJogo } from '../tipos';
import { useSalvo } from '../../lib/useSalvo';
import { useVoltar } from '../../lib/voltar';
import { useGuardarPartida, usePartidaSalva } from '../../components/AbrirJogo';
import { situacaoDaFase } from '../../lib/partida';
import { useTelaAcesa } from '../../lib/useTelaAcesa';
import { placarDePessoas } from '../../lib/painel';
import { useEntradaNaTv, usePainel, usePlacarNaTv } from '../../lib/usePainel';
import { soltarSom, type Audio } from '../../lib/microfone';
import Botao from '../../components/Botao';
import Janela from '../../components/Janela';
import Confirmar from '../../components/Confirmar';
import {
  atualizarMarcas, CONFIG_PADRAO, ganhosDaRodada, papeisDaRodada, registrarVitoria, SEM_MARCAS, somar, sortearFrase, vencedores,
} from './logic';
import { darNota, inverter } from './nota';
import type { ConfigAoContrario, Marcas, PlacarAoContrario, SonsDaRodada } from './types';
import RegrasAoContrario from './Regras';
import ConfigScreen from './screens/ConfigScreen';
import MestreScreen from './screens/MestreScreen';
import OuvirScreen from './screens/OuvirScreen';
import ImitarScreen from './screens/ImitarScreen';
import ShowScreen from './screens/ShowScreen';
import { FraseScreen, PalpiteScreen } from './screens/AdivinharScreen';
import FimScreen from './screens/FimScreen';

type Fase =
  | { nome: 'config' }
  | { nome: 'mestre'; frase: string }
  | { nome: 'ouvir'; frase: string }
  | { nome: 'imitar'; frase: string; indice: number }
  | { nome: 'show'; frase: string; indice: number; notas: Record<string, number> }
  | { nome: 'palpite'; frase: string; notas: Record<string, number> }
  | { nome: 'frase'; frase: string; adivinhou: string | null; ganhos: Record<string, number> }
  | { nome: 'fim'; vencedores: string[] };
type JanelaAberta = null | 'pausa' | 'regras' | 'confirmar-sair';

// Estas precisam dos sons, que não são salvos: ao continuar, volta para a vez do mestre
const PRECISAM_DO_SOM = ['ouvir', 'imitar', 'show', 'palpite'];

export default function AoContrarioGame({ jogadores, aoSair }: PropsDoJogo) {
  const [configSalva, setConfig] = useSalvo<ConfigAoContrario>('aocontrario:config', CONFIG_PADRAO);
  const config: ConfigAoContrario = { ...CONFIG_PADRAO, ...configSalva };
  const [placar, setPlacar] = useSalvo<PlacarAoContrario>('aocontrario:placar', {});
  const [usadas, setUsadas] = useSalvo<string[]>('aocontrario:usadas', []);

  const salva = usePartidaSalva<{ fase: Fase; numero: number; inicio: number; pontos: Record<string, number>; marcas: Marcas }>(); // 💾 continuando?
  const [fase, setFase] = useState<Fase>(salva?.fase ?? { nome: 'config' });
  const [janela, setJanela] = useState<JanelaAberta>(null);
  const [numero, setNumero] = useState(salva?.numero ?? 0);
  const [inicio, setInicio] = useState(salva?.inicio ?? 0);
  const [pontos, setPontos] = useState<Record<string, number>>(salva?.pontos ?? {});
  const [marcas, setMarcas] = useState<Marcas>(salva?.marcas ?? SEM_MARCAS);
  const [sons, setSons] = useState<SonsDaRodada | null>(null);
  const [melhorSom, setMelhorSom] = useState<Audio | null>(null);

  const { mestre, imitadores } = papeisDaRodada(jogadores, inicio + numero);
  const etapa = `Rodada ${numero + 1} de ${config.rodadas}`;
  const ultima = numero + 1 >= config.rodadas;

  const emPartida = fase.nome !== 'config';
  useTelaAcesa(emPartida);
  useEntradaNaTv(!emPartida, jogadores);
  useEffect(() => soltarSom, []);
  useVoltar(() => {
    if (janela) setJanela(null);
    else if (fase.nome === 'fim') setFase({ nome: 'config' });
    else if (emPartida) setJanela('pausa');
    else aoSair();
  });
  useGuardarPartida({ fase, numero, inicio, pontos, marcas }, [fase], situacaoDaFase(fase.nome, PRECISAM_DO_SOM), etapa);

  function sortear() {
    const frase = sortearFrase(usadas);
    setUsadas([...usadas, frase].slice(-80));
    return frase;
  }

  function comecar() {
    setInicio(Math.floor(Math.random() * jogadores.length));
    setNumero(0);
    setPontos({});
    setMarcas(SEM_MARCAS);
    setSons(null);
    setMelhorSom(null);
    setJanela(null);
    setFase({ nome: 'mestre', frase: sortear() });
  }

  function gravou(frase: string, original: Audio) {
    setSons({ original, aoContrario: inverter(original), imitacoes: [] });
    setFase({ nome: 'ouvir', frase });
  }

  function imitou(gravado: Audio | null) {
    if (fase.nome !== 'imitar' || !sons) return;
    const imitacoes = gravado ? [...sons.imitacoes, { autor: imitadores[fase.indice], desvirado: inverter(gravado) }] : sons.imitacoes;
    setSons({ ...sons, imitacoes });
    if (fase.indice + 1 < imitadores.length) setFase({ ...fase, indice: fase.indice + 1 });
    else if (imitacoes.length > 0) setFase({ nome: 'show', frase: fase.frase, indice: 0, notas: {} });
    else setFase({ nome: 'palpite', frase: fase.frase, notas: {} });
  }

  function mostrou(nota: number) {
    if (fase.nome !== 'show' || !sons) return;
    const { autor, desvirado } = sons.imitacoes[fase.indice];
    const notas = { ...fase.notas, [autor]: nota };
    // Guarda o som da melhor imitação da partida, para ouvir de novo no fim
    if (nota > Math.max(marcas.melhor?.nota ?? -1, ...Object.values(fase.notas))) setMelhorSom(desvirado);
    if (fase.indice + 1 < sons.imitacoes.length) setFase({ ...fase, indice: fase.indice + 1, notas });
    else setFase({ nome: 'palpite', frase: fase.frase, notas });
  }

  function adivinhou(quem: string | null) {
    if (fase.nome !== 'palpite') return;
    const resultado = { mestre, frase: fase.frase, notas: fase.notas, adivinhou: quem };
    const ganhos = ganhosDaRodada(resultado);
    setPontos(somar(pontos, ganhos));
    setMarcas(atualizarMarcas(marcas, resultado));
    setFase({ nome: 'frase', frase: fase.frase, adivinhou: quem, ganhos });
  }

  function proxima() {
    setSons(null);
    if (!ultima) {
      setNumero(numero + 1);
      setFase({ nome: 'mestre', frase: sortear() });
      return;
    }
    const finais = vencedores(jogadores, pontos);
    setPlacar(registrarVitoria(placar, finais));
    setFase({ nome: 'fim', vencedores: finais });
  }

  // 📺 O que a TV mostra (a frase só depois de revelada; cada tela conta o resto)
  usePlacarNaTv(emPartida ? placarDePessoas(jogadores, pontos) : null);
  usePainel(fase.nome === 'fim' ? { chamada: '🏆 Venceu a partida', pessoas: fase.vencedores, festa: true } : null);

  const janelas = (
    <>
      {janela === 'regras' && (
        <Janela titulo="❓ Como jogar" aoFechar={() => setJanela(emPartida ? 'pausa' : null)}>
          <RegrasAoContrario />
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
          mensagem="As gravações e os pontos desta partida serão perdidos."
          textoSim="Sim, sair"
          aoConfirmar={() => { setJanela(null); setSons(null); setFase({ nome: 'config' }); }}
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
          <span className="sutil">🎙️ Voz ao contrário</span>
          <button className="botao-redondo acao-direita" onClick={() => setJanela('pausa')} aria-label="Pausar">⏸️</button>
        </div>
      )}
      {fase.nome === 'mestre' && (
        <MestreScreen
          key={`mestre-${numero}`}
          mestre={mestre}
          frase={fase.frase}
          rodada={numero}
          totalRodadas={config.rodadas}
          aoTrocar={() => setFase({ nome: 'mestre', frase: sortear() })}
          aoGravar={gravou}
        />
      )}
      {fase.nome === 'ouvir' && sons && (
        <OuvirScreen mestre={mestre} aoContrario={sons.aoContrario} etapa={etapa} aoComecar={() => setFase({ nome: 'imitar', frase: fase.frase, indice: 0 })} />
      )}
      {fase.nome === 'imitar' && sons && (
        <ImitarScreen
          key={`imitar-${numero}-${fase.indice}`}
          quem={imitadores[fase.indice]}
          indice={fase.indice}
          total={imitadores.length}
          aoContrario={sons.aoContrario}
          aoImitar={imitou}
        />
      )}
      {fase.nome === 'show' && sons && (
        <ShowScreen
          key={`show-${numero}-${fase.indice}`}
          imitacao={sons.imitacoes[fase.indice]}
          indice={fase.indice}
          total={sons.imitacoes.length}
          aoCalcular={() => darNota(sons.original, sons.imitacoes[fase.indice].desvirado)}
          ultima={fase.indice + 1 >= sons.imitacoes.length}
          aoContinuar={mostrou}
        />
      )}
      {fase.nome === 'palpite' && sons && (
        <PalpiteScreen mestre={mestre} imitadores={imitadores} aoContrario={sons.aoContrario} aoEscolher={adivinhou} />
      )}
      {fase.nome === 'frase' && (
        <FraseScreen
          mestre={mestre}
          frase={fase.frase}
          original={sons?.original ?? null}
          adivinhou={fase.adivinhou}
          jogadores={jogadores}
          pontos={pontos}
          ganhos={fase.ganhos}
          ultima={ultima}
          aoContinuar={proxima}
        />
      )}
      {fase.nome === 'fim' && (
        <FimScreen
          jogadores={jogadores}
          pontos={pontos}
          vencedores={fase.vencedores}
          marcas={marcas}
          melhorSom={melhorSom}
          aoJogarDeNovo={comecar}
          aoSair={() => setFase({ nome: 'config' })}
        />
      )}
      {janelas}
    </>
  );
}
