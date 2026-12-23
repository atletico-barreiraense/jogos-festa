import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { pontuarRodada } from '../logic';
import type { Ficha, Rodada } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  rodada: Rodada;
  numero: number;
  totalRodadas: number;
  fichas: Record<string, Ficha>;   // já com esta rodada somada
  jogadores: string[];
  aoContinuar: () => void;
};

// A revelação: uma resposta de cada vez, com o palpite do detetive e o autor de verdade.
export default function RevelacaoScreen({ rodada, numero, totalRodadas, fichas, jogadores, aoContinuar }: Props) {
  const [mostrando, setMostrando] = useState(0);
  const fim = useRef<HTMLDivElement>(null);
  const total = rodada.respostas.length;
  const acabou = mostrando >= total;
  const pontos = pontuarRodada(rodada);
  const acertos = pontos[rodada.detetive].pontos;

  useEffect(() => {
    if (mostrando === 0) return;
    const acertou = rodada.palpites[mostrando - 1] === rodada.respostas[mostrando - 1].autor;
    tocar(acertou ? 'acerto' : 'derrota');
    vibrar(acertou ? 'pegou' : 'errou');
    fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [mostrando]); // eslint-disable-line

  usePainel({
    etapa: `Rodada ${numero + 1} de ${totalRodadas}`, chamada: rodada.pergunta.texto,
    itens: rodada.respostas.map((r, i) => (i < mostrando
      ? { rotulo: rodada.palpites[i] === r.autor ? '✅' : '❌', texto: `“${r.texto}”`, detalhe: r.autor, marca: rodada.palpites[i] === r.autor ? 'certa' as const : 'errada' as const }
      : { rotulo: '❔', texto: `“${r.texto}”` })),
    texto: acabou ? `🕵️ ${rodada.detetive} acertou ${acertos} de ${total}` : '🔍 Quem disse?',
  });

  return (
    <div className="tela">
      <h2 style={{ textAlign: 'center' }}>🔍 Quem disse?</h2>
      <p className="sutil" style={{ textAlign: 'center' }}>{rodada.pergunta.texto}</p>

      <div className="corrente">
        {rodada.respostas.map((r, i) => {
          const palpite = rodada.palpites[i];
          const revelada = i < mostrando;
          const acertou = palpite === r.autor;
          return (
            <div key={i} className={`revelacao-resposta ${revelada ? (acertou ? 'certa' : 'errada') : ''}`}>
              <p className="item-frase">“{r.texto}”</p>
              <div className="revelacao-linha">
                <span className="item-autor">🕵️ achou: <Avatar nome={palpite} tamanho={26} /> <strong>{palpite}</strong></span>
                {revelada && (
                  <span className="item-autor aparecer">
                    {acertou ? '✅' : '❌'} Foi <Avatar nome={r.autor} tamanho={26} /> <strong>{r.autor}</strong>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div ref={fim} className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {acabou && (
          <section className="cartao aparecer">
            <p style={{ textAlign: 'center', marginBottom: 8 }}>
              🕵️ <strong>{rodada.detetive}</strong> acertou <strong>{acertos} de {total}</strong>
              {acertos === total ? '! Detetive de primeira! 🎉' : acertos === 0 ? '… Todo mundo enganou! 🎭' : '.'}
            </p>
            <ol className="lista">
              {[...jogadores].sort((a, b) => (fichas[b]?.pontos ?? 0) - (fichas[a]?.pontos ?? 0)).map((n) => (
                <li key={n}>
                  <Avatar nome={n} tamanho={30} />
                  <span className="nome">{n}</span>
                  {(pontos[n]?.pontos ?? 0) > 0 && <span className="sutil">+{pontos[n].pontos}</span>}
                  <span className="pontos">{fichas[n]?.pontos ?? 0}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        {acabou ? (
          <Botao cor="verde" onClick={aoContinuar}>{numero + 1 < totalRodadas ? '➡️ Próxima rodada' : '🏁 Ver o resultado'}</Botao>
        ) : (
          <Botao onClick={() => setMostrando(mostrando + 1)}>👀 Revelar ({mostrando + 1} de {total})</Botao>
        )}
      </div>
    </div>
  );
}
