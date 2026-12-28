import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Confete from '../../../components/Confete';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { contarHistoria, melhorFaro, PAPEIS } from '../logic';
import type { Partida, Saida, Vencedor } from '../types';

const nomes = (lista: string[]) => (lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}` : lista[0]);

const COMO_SAIU: Record<Saida['como'], (dia: number) => string> = {
  ataque: (d) => `🌙 saiu na noite ${d} (ataque)`,
  votacao: (d) => `🗳️ saiu no dia ${d} (votação)`,
  par: (d) => `💘 saiu com o par (dia ${d})`,
  pavio: (d) => `🧨 saiu com o Pavio curto (dia ${d})`,
};

const FINAIS: Record<Vencedor, { icone: string; titulo: string; texto: string }> = {
  cidade: { icone: '🏡', titulo: 'A cidade venceu!', texto: 'Todos os lobisomens foram descobertos. 🎉' },
  lobisomens: { icone: '🐺', titulo: 'Os lobisomens venceram!', texto: 'A matilha tomou conta da cidade… 🌕' },
  coringa: { icone: '🃏', titulo: 'O Coringa venceu!', texto: 'A cidade caiu direitinho e votou para tirar o Coringa. 🤡' },
};

type Props = {
  partida: Partida;
  vencedor: Vencedor;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// Fim: quem venceu e o papel de todo mundo.
export default function FimScreen({ partida, vencedor, aoJogarDeNovo, aoSair }: Props) {
  const final = FINAIS[vencedor];
  const faro = melhorFaro(partida);
  useEffect(() => {
    tocar('vitoria');
    vibrar(vencedor === 'cidade' ? 'vitoria' : 'derrota');
  }, []); // eslint-disable-line

  const saida = (nome: string) => partida.saidas.find((s) => s.nome === nome);

  return (
    <div className="tela">
      <Confete />
      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande aparecer">{final.icone}</div>
        <h1>{final.titulo}</h1>
        <p>{final.texto}</p>
      </div>

      <ol className="lista">
        {partida.jogadores.map((nome) => {
          const papel = PAPEIS[partida.papeis[nome]];
          const s = saida(nome);
          const venceu = papel.time === vencedor;
          return (
            <li key={nome} style={s ? { opacity: 0.7 } : undefined}>
              <Avatar nome={nome} tamanho={38} />
              <span className="nome">
                {nome}
                <small className="sutil" style={{ display: 'block', fontSize: '.8rem', fontWeight: 600 }}>
                  {s ? COMO_SAIU[s.como](s.dia) : 'ficou até o fim'}
                </small>
              </span>
              <span title={papel.nome}>{papel.icone} {papel.nome}</span>
              {venceu && <span aria-label="venceu">🏆</span>}
            </li>
          );
        })}
      </ol>

      {faro && <p className="cartao" style={{ textAlign: 'center' }}>👃 <strong>Melhor faro:</strong> {nomes(faro.nomes)} ({faro.acertos} {faro.acertos === 1 ? 'desconfiança certa' : 'desconfianças certas'})</p>}

      <details className="cartao historia-cidade">
        <summary>📜 O que aconteceu em cada noite</summary>
        {contarHistoria(partida).map((parte) => (
          <div key={parte.titulo}>
            <h3>{parte.titulo}</h3>
            {parte.linhas.map((l) => <p key={l}>{l}</p>)}
          </div>
        ))}
      </details>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
