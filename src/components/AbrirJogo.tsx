// ============================================================
// Abre uma brincadeira. Se uma partida dela parou no meio, pergunta antes: continuar ou começar outra?
//
// Como uma brincadeira usa:
//   const salva = usePartidaSalva<{ fase: Fase; vez: number }>();       // null = partida nova
//   const [vez, setVez] = useState(salva?.vez ?? 0);
//   useGuardarPartida({ fase, vez }, [fase], situacaoDaFase(fase.nome), 'Rodada 1 de 3');
// ============================================================
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { FichaDoJogo } from '../games/tipos';
import { carregar, salvar } from '../lib/storage';
import { partidaValida, type PartidaGuardada, type Situacao } from '../lib/partida';
import { quandoComecou } from '../lib/festa';
import { useVoltar } from '../lib/voltar';
import { vibrar } from '../lib/sons';
import { useTelaDeTodos } from '../lib/telona';
import { contarParaTv, limparTv } from '../lib/painel';
import AvisoTela from './AvisoTela';
import Topo from './Topo';
import Botao from './Botao';
import { NomeComAvatar } from './Avatar';

const chave = (id: string) => `${id}:partida`;

/** A partida que parou no meio nesta brincadeira (ou null). */
export const partidaGuardada = (id: string): PartidaGuardada | null => partidaValida(carregar<unknown>(chave(id), null), __VERSAO__);

type Valor = { id: string; tela: FichaDoJogo['tela']; jogadores: string[]; salva: PartidaGuardada | null; aoFicarFora: () => void };
const Contexto = createContext<Valor | null>(null);

/** O retrato que a brincadeira deve usar para começar (null = partida nova). */
export function usePartidaSalva<T>(): T | null {
  return (useContext(Contexto)?.salva?.estado as T | undefined) ?? null;
}

/** 📺 true quando a turma está jogando na tela grande uma brincadeira que funciona nela (ninguém passa o celular). */
export function useNaTv(): boolean {
  const ctx = useContext(Contexto);
  return useTelaDeTodos() && ctx !== null && ctx.tela !== 'celular';
}

/** Guarda o retrato da partida sempre que um dos "marcos" muda (ex.: a fase). */
export function useGuardarPartida(estado: Record<string, unknown>, marcos: unknown[], situacao: Situacao, resumo: string) {
  const ctx = useContext(Contexto);
  useEffect(() => {
    if (!ctx || situacao === 'manter') return;
    if (situacao === 'guardar') {
      const retrato: PartidaGuardada = {
        versao: __VERSAO__, quando: Date.now(), jogadores: ctx.jogadores, config: carregar<unknown>(`${ctx.id}:config`, null), resumo, estado,
      };
      salvar(chave(ctx.id), retrato);
      return;
    }
    salvar(chave(ctx.id), null);
    if (situacao === 'fora') ctx.aoFicarFora();
  }, [situacao, ...marcos]); // eslint-disable-line
}

type Props = {
  jogo: FichaDoJogo;
  jogadores: string[];
  aoSair: () => void;
  aoFaltarGente: () => void; // quis começar outra, mas não há jogadores suficientes
};

export default function AbrirJogo({ jogo, jogadores, aoSair, aoFaltarGente }: Props) {
  const [pergunta, setPergunta] = useState(() => partidaGuardada(jogo.id));
  const [salva, setSalva] = useState<PartidaGuardada | null>(null);

  // 📺 A TV fica sabendo qual brincadeira está aberta
  useEffect(() => {
    contarParaTv({ jogo: { nome: jogo.nome, icone: jogo.icone, cor: jogo.cor } });
    return limparTv;
  }, [jogo.id]); // eslint-disable-line

  // Continuando uma partida, joga quem já estava nela. Ao voltar para a configuração, vale o grupo de agora.
  const elenco = salva ? salva.jogadores : jogadores;
  const valor = useMemo(() => ({ id: jogo.id, tela: jogo.tela, jogadores: elenco, salva, aoFicarFora: () => setSalva(null) }), [jogo.id, jogo.tela, elenco, salva]);

  if (pergunta) {
    return (<>
      <Perguntar
        jogo={jogo}
        partida={pergunta}
        aoContinuar={() => {
          // A configuração é a da partida (ela pode ter mudado depois, em outro perfil)
          if (pergunta.config !== null) salvar(`${jogo.id}:config`, pergunta.config);
          setSalva(pergunta);
          setPergunta(null);
        }}
        aoComecarOutra={() => {
          salvar(chave(jogo.id), null);
          if (jogadores.length < jogo.minJogadores) aoFaltarGente();
          else setPergunta(null);
        }}
        aoVoltar={aoSair}
      />
      <AvisoTela jogo={jogo} aoVoltar={aoSair} />
    </>);
  }
  return (
    <Contexto.Provider value={valor}>
      <jogo.Componente jogadores={elenco} aoSair={aoSair} />
      <AvisoTela jogo={jogo} aoVoltar={aoSair} />
    </Contexto.Provider>
  );
}

type PropsPerguntar = { jogo: FichaDoJogo; partida: PartidaGuardada; aoContinuar: () => void; aoComecarOutra: () => void; aoVoltar: () => void };

function Perguntar({ jogo, partida, aoContinuar, aoComecarOutra, aoVoltar }: PropsPerguntar) {
  useVoltar(aoVoltar);
  return (
    <div className="tela">
      <Topo titulo={`${jogo.icone} ${jogo.nome}`} aoVoltar={aoVoltar} />
      <div className="cartao partida-guardada aparecer">
        <div className="emoji-grande balancar">⏸️</div>
        <h2>Continuar a partida?</h2>
        <p>{partida.resumo && <><strong>{partida.resumo}</strong> · </>}parou {quandoComecou(partida.quando)}</p>
        <div className="partida-elenco">{partida.jogadores.map((n) => <NomeComAvatar key={n} nome={n} tamanho={28} />)}</div>
        <p className="sutil">A vez que ficou pela metade recomeça. Os pontos estão salvos.</p>
      </div>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={() => { vibrar('confirmar'); aoContinuar(); }}>▶️ Continuar</Botao>
        <Botao cor="fantasma" onClick={aoComecarOutra}>🆕 Começar outra</Botao>
      </div>
    </div>
  );
}
