import Botao from '../../../components/Botao';
import { usePainel } from '../../../lib/usePainel';
import { vibrar } from '../../../lib/sons';
import type { Audio } from '../../../lib/microfone';
import { BotoesOuvir, Onda, useTocador } from '../Som';

type Props = { mestre: string; aoContrario: Audio; etapa: string; aoComecar: () => void };

// Todos ouvem a frase ao contrário.
export default function OuvirScreen({ mestre, aoContrario, etapa, aoComecar }: Props) {
  const som = useTocador();
  usePainel({ etapa, chamada: `🎙️ ${mestre} gravou uma frase`, emojis: '👂', titulo: 'Que frase é essa, ao contrário?' });
  return (
    <div className="tela tela-centro">
      <p className="sutil">{etapa}</p>
      <div className="emoji-grande balancar">👂</div>
      <h2>Que frase é essa?</h2>
      <p>Celular no meio da roda: todo mundo ouve a frase de {mestre} <strong>de trás para frente</strong>.</p>
      <div className="cartao cartao-som">
        <Onda audio={aoContrario} tocando={som.tocando} />
        <BotoesOuvir audio={aoContrario} som={som} />
      </div>
      <Botao cor="verde" className="empurra" onClick={() => { som.calar(); vibrar('confirmar'); aoComecar(); }}>🦜 Começar as imitações</Botao>
    </div>
  );
}
