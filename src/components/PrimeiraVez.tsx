import Botao from './Botao';
import Janela from './Janela';
import { useVoltar } from '../lib/voltar';
import type { FichaDoJogo } from '../games/tipos';

type Props = {
  jogo: FichaDoJogo;
  aoFechar: () => void;          // "Entendi": não mostra mais para esta brincadeira (neste perfil)
  aoDesligarDicas: () => void;   // não mostra mais para nenhuma brincadeira
};

// "Primeira vez no Impostor?": como jogar em 3 passos, na primeira vez que a brincadeira é aberta.
export default function PrimeiraVez({ jogo, aoFechar, aoDesligarDicas }: Props) {
  useVoltar(aoFechar); // o voltar do celular fecha a janela
  if (!jogo.comoJogar) return null;
  return (
    <Janela titulo={`${jogo.icone} Primeira vez?`} aoFechar={aoFechar}>
      <p style={{ textAlign: 'center' }}>Como jogar <strong>{jogo.nome}</strong> em 3 passos:</p>
      <ol className="passos-primeira-vez">
        {jogo.comoJogar.map((passo, i) => (
          <li key={i} className="aparecer" style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
            <span className="passo-numero">{i + 1}</span>
            <span>{passo}</span>
          </li>
        ))}
      </ol>
      <p className="sutil" style={{ textAlign: 'center' }}>As regras completas ficam no ❓ da brincadeira.</p>
      <Botao cor="verde" onClick={aoFechar}>Entendi, vamos jogar! 🎉</Botao>
      <button className="link-discreto" onClick={aoDesligarDicas}>Não mostrar dicas como esta</button>
    </Janela>
  );
}
