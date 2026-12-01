import { useState } from 'react';
import Botao from '../../../components/Botao';
import Confirmar from '../../../components/Confirmar';
import Topo from '../../../components/Topo';
import Avatar from '../../../components/Avatar';
import { estatisticas } from '../logic';
import { plural } from '../../../lib/texto';
import type { Desfecho, Placar, RegistroPartida } from '../types';
import PlacarLista from './PlacarLista';

type Props = {
  jogadores: string[];
  placar: Placar;
  historico: RegistroPartida[];
  aoZerar: () => void;
  aoVoltar: () => void;
};

type Aba = 'placar' | 'historico' | 'estatisticas';

// Placar acumulado, histórico de partidas e estatísticas, em abas.
export default function PlacarScreen({ jogadores, placar, historico, aoZerar, aoVoltar }: Props) {
  const [aba, setAba] = useState<Aba>('placar');
  const [confirmando, setConfirmando] = useState(false);

  return (
    <div className="tela">
      <Topo titulo="🏆 Placar" aoVoltar={aoVoltar} />

      <div className="abas" role="tablist">
        <button role="tab" className={aba === 'placar' ? 'ativa' : ''} onClick={() => setAba('placar')}>Pontos</button>
        <button role="tab" className={aba === 'historico' ? 'ativa' : ''} onClick={() => setAba('historico')}>Histórico</button>
        <button role="tab" className={aba === 'estatisticas' ? 'ativa' : ''} onClick={() => setAba('estatisticas')}>Destaques</button>
      </div>

      {aba === 'placar' && (
        <>
          <PlacarLista jogadores={jogadores} placar={placar} />
          <div className="cartao">
            <p className="rotulo">Como pontuar</p>
            <p>✋ Votou no impostor que foi pego: <strong>+1</strong> (com 2+ impostores, +1 a cada acerto)</p>
            <p>🕵️ Impostor que escapou: <strong>+2</strong></p>
            <p>😎 Impostor pego que adivinhou a palavra: <strong>+2</strong></p>
            <p>🤡 Palhaço que foi votado: <strong>+3</strong></p>
            <p>🙅 Acertou que não tinha impostor: <strong>+1</strong></p>
          </div>
        </>
      )}

      {aba === 'historico' && <Historico historico={historico} />}
      {aba === 'estatisticas' && <Destaques historico={historico} />}

      <Botao cor="vermelho" className="empurra" onClick={() => setConfirmando(true)}>
        🗑️ Zerar placar e histórico
      </Botao>
      {confirmando && (
        <Confirmar
          titulo="🗑️ Zerar tudo?"
          mensagem="Os pontos e o histórico de partidas voltam do zero. Não dá para desfazer."
          textoSim="Sim, zerar"
          aoConfirmar={() => { aoZerar(); setConfirmando(false); }}
          aoCancelar={() => setConfirmando(false)}
        />
      )}
    </div>
  );
}

const TEXTO_DESFECHO: Record<Desfecho, string> = {
  grupo: '🎉 Grupo venceu',
  adivinhou: '😎 Impostor adivinhou',
  inocente: '😱 Acusaram um inocente',
  escapou: '🕵️ Impostor escapou',
  semImpostor: '🎲 Sem impostor: acertaram!',
  palhaco: '🤡 Palhaço venceu',
  testemunha: '🔍 Impostor descobriu a testemunha',
  maioria: '🕵️ Impostores dominaram',
};

// "há 5 min", "ontem", "12/03"...
function quando(data: number): string {
  const minutos = Math.round((Date.now() - data) / 60000);
  if (minutos < 1) return 'agora';
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  if (horas < 48) return 'ontem';
  return new Date(data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

function Historico({ historico }: { historico: RegistroPartida[] }) {
  if (historico.length === 0) return <p className="cartao" style={{ textAlign: 'center' }}>Nenhuma partida ainda. Bora jogar! 🎮</p>;
  // Mais recentes primeiro
  return (
    <ul className="lista">
      {[...historico].reverse().map((r) => (
        <li key={r.data} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4, padding: '12px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <span>{r.icone} {r.palavra}</span>
            <span className="sutil">{quando(r.data)}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 400, fontSize: '1rem', flexWrap: 'wrap' }}>
            <span>{TEXTO_DESFECHO[r.desfecho]}</span>
            {r.surpresa === 'nenhum' && <span className="sutil">· ninguém era impostor</span>}
            {r.surpresa === 'todos' && <span className="sutil">· todos eram impostores</span>}
            {!r.surpresa && (
              <>
                <span className="sutil">· {r.impostores.length > 1 ? 'impostores' : 'impostor'}:</span>
                {r.impostores.map((n) => (
                  <span key={n} className="nome-avatar" style={{ gap: 4 }}><Avatar nome={n} tamanho={24} /> {n}</span>
                ))}
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

function Destaques({ historico }: { historico: RegistroPartida[] }) {
  const e = estatisticas(historico);
  if (e.partidas === 0) return <p className="cartao" style={{ textAlign: 'center' }}>Os destaques aparecem depois da primeira partida. 🏅</p>;

  return (
    <>
      <div className="linha-botoes">
        <div className="cartao" style={{ textAlign: 'center' }}>
          <p className="gigante">{e.vitoriasGrupo}</p>
          <p className="sutil">{e.vitoriasGrupo === 1 ? 'vitória' : 'vitórias'} do grupo</p>
        </div>
        <div className="cartao" style={{ textAlign: 'center' }}>
          <p className="gigante">{e.vitoriasImpostor}</p>
          <p className="sutil">{e.vitoriasImpostor === 1 ? 'vitória' : 'vitórias'} dos impostores</p>
        </div>
      </div>
      {e.destaques.filter((d) => d.nomes.length > 0).map((d) => (
        <div key={d.titulo} className="cartao" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: '2.4rem' }}>{d.icone}</span>
          <div style={{ flex: 1 }}>
            <p className="rotulo" style={{ marginBottom: 4 }}>{d.titulo}</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {d.nomes.map((n) => (
                <span key={n} className="nome-avatar" style={{ gap: 6 }}><Avatar nome={n} tamanho={28} /> {n}</span>
              ))}
            </div>
            <p className="sutil">{plural(d.valor, ...d.unidade)}</p>
          </div>
        </div>
      ))}
      <p className="sutil" style={{ textAlign: 'center' }}>
        {e.partidas === 1 ? 'Baseado em 1 partida.' : `Baseado nas últimas ${e.partidas} partidas.`}
      </p>
    </>
  );
}
