import { useEffect, useState, type FormEvent } from 'react';
import PassarCelular from '../../../components/PassarCelular';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import type { Partida } from '../types';
import { usePainel } from '../../../lib/usePainel';

export const MAX_LETRAS_RESPOSTA = 40;

type Props = {
  partida: Partida;
  vivos: string[];
  respostas: Record<string, string> | null;   // null = ainda não escreveram
  aoResponder: (respostas: Record<string, string>) => void;
  aoVotar: () => void;
};

// 💬 Pergunta diferente: cada um responde escondido; depois aparecem a pergunta do grupo e todas as respostas.
export default function RespostasScreen({ partida, vivos, respostas, aoResponder, aoVotar }: Props) {
  const [escritas, setEscritas] = useState<Record<string, string>>({});

  usePainel(respostas && {
    chamada: 'A pergunta era', titulo: partida.palavra.palavra,
    itens: partida.ordemFala.filter((n) => vivos.includes(n)).map((n) => ({ texto: n, detalhe: respostas[n] })),
    texto: 'Alguém respondeu outra pergunta! Quem destoou? 🤔',
  });

  if (!respostas) {
    const ordem = partida.ordemFala;
    const indice = Object.keys(escritas).length;
    const quem = ordem[indice];
    return (
      <Escrever
        key={quem}
        quem={quem}
        indice={indice}
        total={ordem.length}
        pergunta={partida.impostores.includes(quem) ? partida.palavraImpostor ?? '' : partida.palavra.palavra}
        aoEnviar={(texto) => {
          const novas = { ...escritas, [quem]: texto };
          if (Object.keys(novas).length >= ordem.length) aoResponder(novas);
          else setEscritas(novas);
        }}
      />
    );
  }

  return (
    <div className="tela">
      <h2 style={{ textAlign: 'center' }}>💬 As respostas</h2>
      <div className="cartao" style={{ textAlign: 'center' }}>
        <span className="sutil">A pergunta era…</span>
        <p className="gigante carta-pergunta">{partida.palavra.palavra}</p>
      </div>
      <ol className="lista">
        {partida.ordemFala.map((n, i) => (
          <li key={n} className="aparecer" style={{ animationDelay: `${i * 0.1}s`, opacity: vivos.includes(n) ? 1 : 0.45 }}>
            <Avatar nome={n} tamanho={34} />
            <span className="nome">{n}</span>
            <strong className="resposta-impostor">{respostas[n]}</strong>
          </li>
        ))}
      </ol>
      <p className="sutil" style={{ textAlign: 'center' }}>Alguém respondeu outra pergunta! Conversem: quem destoou? 🤔</p>
      <Botao cor="verde" className="empurra" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
    </div>
  );
}

function Escrever({ quem, indice, total, pergunta, aoEnviar }: { quem: string; indice: number; total: number; pergunta: string; aoEnviar: (t: string) => void }) {
  const [vendo, setVendo] = useState(false);
  const [texto, setTexto] = useState('');
  const limpo = texto.replace(/\s+/g, ' ').trim().slice(0, MAX_LETRAS_RESPOSTA);

  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    return (
      <PassarCelular
        nome={quem}
        contexto={<>Resposta {indice + 1} de {total}</>}
        textoBotao={`Sou ${quem}, responder`}
        aoConfirmar={() => { tocar('revelar'); setVendo(true); }}
      >
        <p className="cartao">💬 Responda a sua pergunta escondido</p>
      </PassarCelular>
    );
  }

  function enviar(e?: FormEvent) {
    e?.preventDefault();
    if (!limpo) return;
    vibrar('confirmar');
    aoEnviar(limpo);
  }

  return (
    <form className="tela" data-segredo onSubmit={enviar}>
      <div className="cartao" style={{ textAlign: 'center' }}>
        <span className="sutil">💬 {quem}, sua pergunta:</span>
        <p className="gigante carta-pergunta">{pergunta}</p>
      </div>
      <input
        className="campo"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Resposta curta"
        maxLength={MAX_LETRAS_RESPOSTA}
        enterKeyHint="done"
        aria-label="Sua resposta"
        autoFocus
      />
      <p className="sutil">Responda de verdade, curto e direto.</p>
      <Botao type="submit" cor="verde" className="empurra" disabled={!limpo} data-sem-som>✅ Pronto, passar</Botao>
    </form>
  );
}
