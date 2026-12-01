import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { destaques, ranking } from '../logic';
import type { Ficha } from '../types';

type Props = { jogadores: string[]; fichas: Record<string, Ficha>; vencedores: string[]; aoJogarDeNovo: () => void; aoSair: () => void };

const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

// 🏁 Fim: quem fez mais pontos, o melhor detetive e a cara de paisagem.
export default function FimScreen({ jogadores, fichas, vencedores, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  const detetives = destaques(jogadores, fichas, 'acertos');
  const misteriosos = destaques(jogadores, fichas, 'enganou');

  return (
    <div className="tela tela-centro">
      <Confete />
      <div className="emoji-grande aparecer">🏆</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {vencedores.map((v) => <Avatar key={v} nome={v} tamanho={vencedores.length > 1 ? 72 : 96} />)}
      </div>
      <h1>{nomes(vencedores)} {vencedores.length > 1 ? 'venceram!' : 'venceu!'}</h1>

      <section className="cartao" style={{ width: '100%' }}>
        <ol className="lista">
          {ranking(jogadores, fichas).map((n) => (
            <li key={n}>
              <Avatar nome={n} tamanho={34} />
              <span className="nome">{n}</span>
              <span className="pontos">{fichas[n]?.pontos ?? 0}</span>
            </li>
          ))}
        </ol>
      </section>

      {(detetives.length > 0 || misteriosos.length > 0) && (
        <section className="cartao destaques-quemdisse" style={{ width: '100%' }}>
          {detetives.length > 0 && <p>🕵️ <strong>Melhor detetive:</strong> {nomes(detetives)} ({fichas[detetives[0]].acertos} {fichas[detetives[0]].acertos === 1 ? 'acerto' : 'acertos'})</p>}
          {misteriosos.length > 0 && <p>🎭 <strong>Cara de paisagem:</strong> {nomes(misteriosos)} (enganou {fichas[misteriosos[0]].enganou}×)</p>}
        </section>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
