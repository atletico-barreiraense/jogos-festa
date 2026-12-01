import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { destaques, ranking } from '../logic';
import type { Ficha } from '../types';

type Props = { jogadores: string[]; fichas: Record<string, Ficha>; vencedores: string[]; aoJogarDeNovo: () => void; aoSair: () => void };

const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

// 🏁 Fim: quem fez mais pontos, a mente coletiva e o do contra.
export default function FimScreen({ jogadores, fichas, vencedores, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);
  const coletiva = destaques(jogadores, fichas, 'combinou');
  const contra = destaques(jogadores, fichas, 'sozinho');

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

      {(coletiva.length > 0 || contra.length > 0) && (
        <section className="cartao destaques-quemdisse" style={{ width: '100%' }}>
          {coletiva.length > 0 && <p>💭 <strong>Mente coletiva:</strong> {nomes(coletiva)} (combinou {fichas[coletiva[0]].combinou}×)</p>}
          {contra.length > 0 && <p>🦄 <strong>Do contra:</strong> {nomes(contra)} ({fichas[contra[0]].sozinho} {fichas[contra[0]].sozinho === 1 ? 'resposta única' : 'respostas únicas'})</p>}
        </section>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
