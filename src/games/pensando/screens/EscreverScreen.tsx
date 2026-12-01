import { useEffect, useState, type FormEvent } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import { tocar, vibrar } from '../../../lib/sons';
import { limparTexto, MAX_LETRAS } from '../logic';

type Props = { quem: string; tema: string; indice: number; total: number; aoResponder: (texto: string) => void };

// A vez de uma pessoa: "passe o celular" e depois escrever a resposta escondido.
export default function EscreverScreen({ quem, tema, indice, total, aoResponder }: Props) {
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
        <p className="cartao">💭 {tema}</p>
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
      <div className="cartao tema-pensando">
        <span className="sutil">💭 {quem}, escreva…</span>
        <p>{tema}</p>
      </div>
      <input
        className="campo"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Uma palavra ou duas"
        maxLength={MAX_LETRAS}
        enterKeyHint="done"
        aria-label="Sua resposta"
        autoFocus
      />
      <p className="sutil">💡 Pense no que a maioria vai escrever, não na resposta mais criativa.</p>
      <Botao type="submit" cor="verde" className="empurra" disabled={!limpo} data-sem-som>✅ Pronto, passar</Botao>
    </form>
  );
}
