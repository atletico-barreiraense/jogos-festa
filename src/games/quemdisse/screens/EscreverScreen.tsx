import { useEffect, useState, type FormEvent } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import { limparTexto, MAX_LETRAS } from '../logic';

type Props = {
  quem: string;
  pergunta: string;
  indice: number;
  total: number;
  aoResponder: (texto: string) => void;
};

// A vez de uma pessoa: "passe o celular" e depois escrever a resposta escondido.
export default function EscreverScreen({ quem, pergunta, indice, total, aoResponder }: Props) {
  const [vendo, setVendo] = useState(false);
  const [texto, setTexto] = useState('');
  const limpo = limparTexto(texto);

  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    return (
      <PassarCelular
        nome={quem}
        contexto={<>Resposta {indice + 1} de {total}</>}
        textoBotao={`Sou ${quem}, responder`}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
      >
        <p className="cartao">✍️ Sua vez de responder escondido</p>
      </PassarCelular>
    );
  }

  function responder(e?: FormEvent) {
    e?.preventDefault();
    if (!limpo) return;
    vibrar('confirmar');
    aoResponder(limpo);
  }

  return (
    <form className="tela" data-segredo onSubmit={responder}>
      <div className="cartao pergunta-quemdisse">
        <span className="sutil">🗣️ {quem}, responda:</span>
        <p>{pergunta}</p>
      </div>
      <input
        className="campo"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Sua resposta"
        maxLength={MAX_LETRAS}
        enterKeyHint="done"
        aria-label="Sua resposta"
        autoFocus
      />
      <p className="sutil">🤫 Dica: responda de um jeito que o detetive não adivinhe que foi você!</p>
      <Botao type="submit" cor="verde" className="empurra" disabled={!limpo} data-sem-som>✅ Pronto, passar</Botao>
    </form>
  );
}
