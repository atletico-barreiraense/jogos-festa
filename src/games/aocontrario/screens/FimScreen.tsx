import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { Audio } from '../../../lib/microfone';
import { ranking } from '../logic';
import type { Marcas } from '../types';
import { useTocador } from '../Som';

type Props = {
  jogadores: string[]; pontos: Record<string, number>; vencedores: string[]; marcas: Marcas; melhorSom: Audio | null;
  aoJogarDeNovo: () => void; aoSair: () => void;
};

const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

// 🏁 Fim: quem fez mais pontos, a melhor imitação (dá para ouvir de novo) e a frase mais difícil.
export default function FimScreen({ jogadores, pontos, vencedores, marcas, melhorSom, aoJogarDeNovo, aoSair }: Props) {
  const som = useTocador();
  useEffect(() => { tocar('vitoria'); vibrar('vitoria'); }, []);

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
          {ranking(jogadores, pontos).map((n) => (
            <li key={n}>
              <Avatar nome={n} tamanho={34} />
              <span className="nome">{n}</span>
              <span className="pontos">{pontos[n] ?? 0}</span>
            </li>
          ))}
        </ol>
      </section>

      {marcas.melhor && (
        <section className="cartao destaques-quemdisse" style={{ width: '100%' }}>
          <p>🦜 <strong>Melhor imitação:</strong> {marcas.melhor.autor}, nota {marcas.melhor.nota}, em “{marcas.melhor.frase}”</p>
          {melhorSom && <Botao cor="amarelo" onClick={() => som.tocar(melhorSom)} disabled={som.tocando !== null} data-sem-som>🔊 Ouvir de novo</Botao>}
          {marcas.dificil && jogadores.length > 1 && marcas.dificil.frase !== marcas.melhor.frase && (
            <p>😵 <strong>Frase mais difícil:</strong> “{marcas.dificil.frase}” (média {marcas.dificil.media})</p>
          )}
        </section>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
