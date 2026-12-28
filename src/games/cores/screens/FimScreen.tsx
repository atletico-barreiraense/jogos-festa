import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { usePainel } from '../../../lib/usePainel';
import Comparacao from '../Comparacao';
import { classificar, textoTempo, vencedores } from '../logic';
import type { Jogada, Mesa, ModoCores, ResultadoCores } from '../types';

type Props = { modo: ModoCores; mesa: Mesa; resultados: ResultadoCores[]; jogadas: Jogada[]; aoJogarDeNovo: () => void; aoSair: () => void };

const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

export default function FimScreen({ modo, mesa, resultados, jogadas, aoJogarDeNovo, aoSair }: Props) {
  const quem = modo === 'roda' ? [jogadas[jogadas.length - 1].quem] : vencedores(resultados);
  const resumoRoda = `A ordem foi descoberta em ${jogadas.length} ${jogadas.length === 1 ? 'troca' : 'trocas'}.`;
  useEffect(() => { const s = quem.length ? 'vitoria' : 'derrota'; tocar(s); vibrar(s); }, []); // eslint-disable-line
  usePainel(quem.length
    ? {
      chamada: '🏆 Venceu a partida', pessoas: quem, festa: true,
      garrafas: modo === 'roda' ? { ordem: mesa.ordem, resposta: mesa.resposta, rotulo: resumoRoda } : undefined,
    }
    : { emojis: '🤷', titulo: 'Ninguém acertou nenhuma!' });

  return (
    <div className="tela tela-centro">
      {quem.length > 0 && <Confete />}
      <div className="emoji-grande aparecer">{quem.length ? '🏆' : '🤷'}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {quem.map((v) => <Avatar key={v} nome={v} tamanho={quem.length > 1 ? 72 : 96} />)}
      </div>
      <h1>{quem.length ? `${nomes(quem)} ${quem.length > 1 ? 'venceram!' : 'venceu!'}` : 'Ninguém acertou nenhuma!'}</h1>

      {modo === 'roda' ? (
        <div className="cartao" style={{ width: '100%', textAlign: 'center' }}>
          <Comparacao ordem={mesa.ordem} resposta={mesa.resposta} rotulo={resumoRoda} />
        </div>
      ) : (
        <section className="cartao" style={{ width: '100%' }}>
          <ol className="lista">
            {classificar(resultados).map((r) => (
              <li key={r.quem}>
                <Avatar nome={r.quem} tamanho={34} />
                <span className="nome">{r.quem}<br /><small className="sutil">{r.acertou ? `completou em ${textoTempo(r.segundos)}` : 'o tempo acabou'}</small></span>
                <span className="pontos">{r.acertou ? `✋ ${r.conferidas}×` : `${r.certas} no lugar`}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
