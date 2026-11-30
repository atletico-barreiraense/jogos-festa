import { useEffect, useRef, useState, type FormEvent } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import QuadroDesenho, { type QuadroDesenhoRef } from '../../../components/QuadroDesenho';
import { tocar, vibrar } from '../../../lib/sons';
import { limparFrase, MAX_LETRAS, oQueFazer } from '../logic';
import type { Passo } from '../types';

type Props = {
  rodada: number;
  totalRodadas: number;
  ordem: string[];             // quem joga nesta corrente, em ordem
  indice: number;              // de quem é a vez
  anterior: Passo | null;      // o que a pessoa da vez pode ver
  tempoDesenho: number;
  pausado: boolean;
  sortearFrase: () => string;
  aoEntregar: (passo: Passo) => void;
};

// A vez de uma pessoa: primeiro "passe o celular", depois escrever, desenhar ou adivinhar.
export default function TurnoScreen(props: Props) {
  const { rodada, totalRodadas, ordem, indice } = props;
  const [vendo, setVendo] = useState(false);
  const quem = ordem[indice];
  const tarefa = oQueFazer(indice);

  useEffect(() => { vibrar('passar'); }, []);

  if (!vendo) {
    const texto = { escrever: '✍️ Você começa: escreva uma frase', desenhar: '🎨 Sua vez de DESENHAR', adivinhar: '🤔 Sua vez de ADIVINHAR o desenho' }[tarefa];
    return (
      <div className="tela tela-centro">
        <p className="sutil">{totalRodadas > 1 ? `Corrente ${rodada + 1} de ${totalRodadas} · ` : ''}passo {indice + 1} de {ordem.length}</p>
        <p style={{ fontSize: '1.3rem' }}>📱 Passe o celular para</p>
        <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <Avatar nome={quem} tamanho={88} />
          <p className="gigante">{quem}</p>
        </div>
        <p className="cartao">{texto}</p>
        <p className="sutil">Os outros: nada de espiar! 🙈</p>
        <Botao className="empurra" onClick={() => { tocar('revelar'); setVendo(true); }}>Sou {quem}, começar</Botao>
      </div>
    );
  }

  return tarefa === 'desenhar' ? <Desenhar {...props} quem={quem} /> : <Escrever {...props} quem={quem} tarefa={tarefa} />;
}

// ---------- Escrever a frase inicial, ou adivinhar o desenho ----------
function Escrever({ anterior, sortearFrase, aoEntregar, quem, tarefa }: Props & { quem: string; tarefa: 'escrever' | 'adivinhar' }) {
  const [texto, setTexto] = useState('');
  const limpo = limparFrase(texto);

  function entregar(e?: FormEvent) {
    e?.preventDefault();
    if (!limpo) return;
    vibrar('confirmar');
    aoEntregar({ autor: quem, tipo: 'frase', conteudo: limpo });
  }

  return (
    <form className="tela" data-segredo onSubmit={entregar}>
      {tarefa === 'adivinhar' && anterior ? (
        <>
          <p style={{ textAlign: 'center', fontWeight: 800, fontSize: '1.15rem' }}>🤔 O que é este desenho?</p>
          <img className="desenho-img" src={anterior.conteudo} alt="Desenho para adivinhar" />
        </>
      ) : (
        <div className="cartao" style={{ textAlign: 'center' }}>
          <div className="emoji-grande">✍️</div>
          <p>Escreva uma frase para alguém desenhar. Algo divertido, como <em>“um gato andando de skate”</em>.</p>
        </div>
      )}
      <input
        className="campo"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={tarefa === 'adivinhar' ? 'Eu acho que é…' : 'Escreva a frase'}
        maxLength={MAX_LETRAS}
        enterKeyHint="done"
        aria-label={tarefa === 'adivinhar' ? 'Seu palpite' : 'Frase inicial'}
      />
      {tarefa === 'escrever' && (
        <Botao type="button" cor="fantasma" onClick={() => { setTexto(sortearFrase()); vibrar('leve'); }}>🎲 Sortear uma frase</Botao>
      )}
      <Botao type="submit" cor="verde" className="empurra" disabled={!limpo} data-sem-som>
        ✅ {tarefa === 'adivinhar' ? 'Enviar palpite' : 'Pronto, passar'}
      </Botao>
    </form>
  );
}

// ---------- Desenhar a frase ----------
function Desenhar({ anterior, tempoDesenho, pausado, aoEntregar, quem }: Props & { quem: string }) {
  const quadro = useRef<QuadroDesenhoRef>(null);
  const [tracos, setTracos] = useState(0);
  const [restante, setRestante] = useState(tempoDesenho);
  const entregue = useRef(false);

  function entregar() {
    if (entregue.current || !quadro.current) return;
    entregue.current = true;
    vibrar('confirmar');
    aoEntregar({ autor: quem, tipo: 'desenho', conteudo: quadro.current.exportar() });
  }

  // Cronômetro do desenho: quando acaba, o desenho vai do jeito que estiver
  useEffect(() => {
    if (!tempoDesenho || pausado) return;
    if (restante <= 0) {
      tocar('tempo');
      vibrar('alarme');
      entregar();
      return;
    }
    if (restante <= 5) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, pausado]); // eslint-disable-line

  return (
    <div className="tela" data-segredo>
      <div className="frase-desenhar">
        <span className="sutil">🎨 Desenhe:</span>
        <strong>{anterior?.conteudo}</strong>
        {tempoDesenho > 0 && <span className={`tempo-desenho ${restante <= 10 ? 'acabando' : ''}`}>⏱️ {restante}s</span>}
      </div>
      <QuadroDesenho ref={quadro} aoMudar={setTracos} />
      <p className="sutil" style={{ textAlign: 'center' }}>Nada de letras ou números! 😉</p>
      <Botao cor="verde" className="empurra" disabled={tracos === 0} onClick={entregar} data-sem-som>✅ Pronto, passar</Botao>
    </div>
  );
}
