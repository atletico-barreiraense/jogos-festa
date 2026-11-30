import Botao from '../../../components/Botao';
import type { Corrente } from '../types';

type Props = { correntes: Corrente[]; aoJogarDeNovo: () => void; aoSair: () => void };

// Fim: um resumo de cada corrente (como começou e como terminou).
export default function FimScreen({ correntes, aoJogarDeNovo, aoSair }: Props) {
  return (
    <div className="tela">
      <div className="cartao" style={{ textAlign: 'center' }}>
        <div className="emoji-grande aparecer">😂</div>
        <h1>Fim!</h1>
        <p>Olha só onde as frases foram parar:</p>
      </div>
      <ol className="lista">
        {correntes.map((c, i) => {
          const primeira = c.passos[0];
          const ultimaFrase = [...c.passos].reverse().find((p) => p.tipo === 'frase' && p !== primeira);
          return (
            <li key={i} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
              <span>“{primeira.conteudo}”</span>
              {ultimaFrase && <span className="sutil">virou “{ultimaFrase.conteudo}”</span>}
            </li>
          );
        })}
      </ol>
      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Voltar para a configuração</Botao>
      </div>
    </div>
  );
}
