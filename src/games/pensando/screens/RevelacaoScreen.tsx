import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { gruposVencedores, juntar } from '../logic';
import type { Ficha, Grupo } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  tema: string;
  inicial: Grupo[];
  rodada: number;
  totalRodadas: number;
  jogadores: string[];
  fichas: Record<string, Ficha> | null;   // depois de contar os pontos
  aoContar: (grupos: Grupo[]) => void;
  aoContinuar: () => void;
};

// A revelação: respostas agrupadas; a turma pode juntar as que querem dizer a mesma coisa; depois, os pontos.
export default function RevelacaoScreen({ tema, inicial, rodada, totalRodadas, jogadores, fichas, aoContar, aoContinuar }: Props) {
  const [grupos, setGrupos] = useState(inicial);
  const [anteriores, setAnteriores] = useState<Grupo[][]>([]);
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const contado = fichas !== null;
  const vencedores = contado ? gruposVencedores(grupos) : [];
  const fim = useRef<HTMLDivElement>(null);

  useEffect(() => { tocar('revelar'); vibrar('toque'); }, []);
  useEffect(() => {
    if (!contado) return;
    tocar(vencedores.length ? 'vitoria' : 'derrota');
    vibrar(vencedores.length ? 'vitoria' : 'errou');
    fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [contado]); // eslint-disable-line

  usePainel({
    etapa: `Rodada ${rodada + 1} de ${totalRodadas}`, chamada: `💭 ${tema}`,
    itens: grupos.map((g, i) => ({ rotulo: String(g.autores.length), texto: g.textos.join(' = '), detalhe: g.autores.join(', '), marca: contado ? (vencedores.includes(i) ? 'certa' as const : 'apagada' as const) : undefined })),
    texto: !contado ? 'Tem respostas que querem dizer a mesma coisa?' : vencedores.length ? '🎉 +1 para quem pensou igual à maioria!' : '🤷 Cada um pensou uma coisa: ninguém pontua.',
    festa: contado && vencedores.length > 0,
  });

  function tocarGrupo(i: number) {
    if (contado) return;
    if (selecionado === null) { setSelecionado(i); vibrar('leve'); return; }
    if (selecionado === i) { setSelecionado(null); return; }
    setAnteriores([...anteriores, grupos]);
    setGrupos(juntar(grupos, selecionado, i));
    setSelecionado(null);
    tocar('acerto'); vibrar('confirmar');
  }

  function desfazer() {
    setGrupos(anteriores[anteriores.length - 1]);
    setAnteriores(anteriores.slice(0, -1));
    setSelecionado(null);
    vibrar('leve');
  }

  return (
    <div className="tela">
      {contado && vencedores.length > 0 && <Confete quantidade={40} />}
      <h2 style={{ textAlign: 'center' }}>💭 {tema}</h2>
      {!contado && (
        <p className="sutil" style={{ textAlign: 'center' }}>
          {selecionado === null
            ? 'Duas respostas querem dizer a mesma coisa? Toque nas duas para juntar.'
            : 'Agora toque na outra resposta para juntar (ou na mesma para cancelar).'}
        </p>
      )}

      <div className="grupos-pensando">
        {grupos.map((g, i) => (
          <button
            key={g.textos.join('|') + g.autores.join('|')}
            className={`grupo-pensando ${selecionado === i ? 'selecionado' : ''} ${contado ? (vencedores.includes(i) ? 'vencedor' : 'apagado') : ''}`}
            onClick={() => tocarGrupo(i)}
            disabled={contado}
            aria-pressed={selecionado === i}
          >
            <span className="grupo-textos">{g.textos.join(' = ')}</span>
            <span className="grupo-autores">
              {g.autores.map((a) => <span key={a} className="grupo-autor"><Avatar nome={a} tamanho={26} /> {a}</span>)}
            </span>
            <span className="grupo-numero">{g.autores.length}</span>
          </button>
        ))}
      </div>

      <div ref={fim} className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {contado ? (
          <>
            <p className="cartao" style={{ textAlign: 'center' }}>
              {vencedores.length ? <>🎉 <strong>+1</strong> para quem pensou igual à maioria!</> : <>🤷 Cada um pensou uma coisa: ninguém pontua.</>}
            </p>
            <section className="cartao">
              <ol className="lista">
                {[...jogadores].sort((a, b) => (fichas[b]?.pontos ?? 0) - (fichas[a]?.pontos ?? 0)).map((n) => (
                  <li key={n}>
                    <Avatar nome={n} tamanho={30} />
                    <span className="nome">{n}</span>
                    {vencedores.some((v) => grupos[v].autores.includes(n)) && <span className="sutil">+1</span>}
                    <span className="pontos">{fichas[n]?.pontos ?? 0}</span>
                  </li>
                ))}
              </ol>
            </section>
            <Botao cor="verde" onClick={aoContinuar}>{rodada + 1 < totalRodadas ? '➡️ Próxima rodada' : '🏁 Ver o resultado'}</Botao>
          </>
        ) : (
          <>
            {anteriores.length > 0 && <Botao cor="fantasma" onClick={desfazer}>↩️ Desfazer a última junção</Botao>}
            <Botao cor="verde" onClick={() => aoContar(grupos)} data-sem-som>✅ Contar os pontos</Botao>
          </>
        )}
      </div>
    </div>
  );
}
