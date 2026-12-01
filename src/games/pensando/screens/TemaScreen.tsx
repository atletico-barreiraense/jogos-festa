import Botao from '../../../components/Botao';
import { vibrar } from '../../../lib/sons';

type Props = { rodada: number; totalRodadas: number; tema: string; aoTrocar: () => void; aoComecar: () => void };

// Começo da rodada: o tema para todos.
export default function TemaScreen({ rodada, totalRodadas, tema, aoTrocar, aoComecar }: Props) {
  return (
    <div className="tela tela-centro">
      <p className="sutil">Rodada {rodada + 1} de {totalRodadas}</p>
      <div className="emoji-grande">💭</div>
      <div className="cartao tema-pensando aparecer" key={tema}>
        <span className="sutil">Escrevam…</span>
        <p>{tema}</p>
      </div>
      <p className="sutil">Leiam em voz alta. Pense no que <strong>os outros</strong> vão escrever!</p>
      <Botao cor="fantasma" onClick={() => { aoTrocar(); vibrar('leve'); }}>🔄 Outro tema</Botao>
      <Botao cor="verde" className="empurra" onClick={() => { vibrar('confirmar'); aoComecar(); }}>✍️ Começar a escrever</Botao>
    </div>
  );
}
