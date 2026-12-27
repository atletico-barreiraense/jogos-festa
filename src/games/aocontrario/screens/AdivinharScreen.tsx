import { useState } from 'react';
import Avatar from '../../../components/Avatar';
import Botao from '../../../components/Botao';
import { usePainel } from '../../../lib/usePainel';
import { tocar, vibrar } from '../../../lib/sons';
import type { Audio } from '../../../lib/microfone';
import { BONUS_ADIVINHOU, ranking } from '../logic';
import { BotoesOuvir, Onda, useTocador } from '../Som';

type PropsPalpite = { mestre: string; imitadores: string[]; aoContrario: Audio; aoEscolher: (quem: string | null) => void };

// Antes de mostrar a frase: alguém descobriu?
export function PalpiteScreen({ mestre, imitadores, aoContrario, aoEscolher }: PropsPalpite) {
  const [quem, setQuem] = useState<string | null | undefined>(undefined); // undefined = ainda não escolheram
  const som = useTocador();
  usePainel({ emojis: '🤔', titulo: 'Que frase era?', texto: 'Falem os palpites em voz alta!' });
  return (
    <div className="tela tela-centro">
      <div className="emoji-grande">🤔</div>
      <h2>Que frase era?</h2>
      <p>Falem os palpites! <strong>{mestre}</strong> diz quem acertou primeiro (+{BONUS_ADIVINHOU}).</p>
      <div className="cartao cartao-som">
        <Onda audio={aoContrario} tocando={som.tocando} />
        <BotoesOuvir audio={aoContrario} som={som} />
      </div>
      <div className="grade-jogadores" style={{ width: '100%' }}>
        {imitadores.map((n) => (
          <button key={n} className={`opcao ${quem === n ? 'ativa' : ''}`} aria-pressed={quem === n} onClick={() => setQuem(n)}>
            <Avatar nome={n} tamanho={30} /> {n}
          </button>
        ))}
        <button className={`opcao ${quem === null ? 'ativa' : ''}`} aria-pressed={quem === null} onClick={() => setQuem(null)}>🤷 Ninguém</button>
      </div>
      <Botao cor="verde" className="empurra" disabled={quem === undefined} onClick={() => { som.calar(); aoEscolher(quem ?? null); }}>👀 Mostrar a frase</Botao>
    </div>
  );
}

type PropsFrase = {
  mestre: string; frase: string; original: Audio | null; adivinhou: string | null;
  jogadores: string[]; pontos: Record<string, number>; ganhos: Record<string, number>;
  ultima: boolean; aoContinuar: () => void;
};

// A frase de verdade e os pontos da rodada.
export function FraseScreen({ mestre, frase, original, adivinhou, jogadores, pontos, ganhos, ultima, aoContinuar }: PropsFrase) {
  const som = useTocador();
  usePainel({ chamada: `🎙️ A frase de ${mestre} era`, titulo: `“${frase}”`, texto: adivinhou ? `🎉 ${adivinhou} descobriu!` : '' });
  return (
    <div className="tela tela-centro">
      <div className="cartao tema-pensando aparecer">
        <span className="sutil">🎙️ A frase de {mestre} era</span>
        <p>“{frase}”</p>
        {original && (
          <Botao cor="amarelo" onClick={() => { vibrar('leve'); som.tocar(original); }} disabled={som.tocando !== null} data-sem-som>🔊 Ouvir a frase certa</Botao>
        )}
      </div>
      {adivinhou && <p>🎉 <strong>{adivinhou}</strong> descobriu a frase: +{BONUS_ADIVINHOU}!</p>}
      <section className="cartao" style={{ width: '100%' }}>
        <ol className="lista">
          {ranking(jogadores, pontos).map((n) => (
            <li key={n}>
              <Avatar nome={n} tamanho={30} />
              <span className="nome">{n}{n === mestre && <span className="sutil"> 🎙️ média</span>}</span>
              <span className="sutil">+{ganhos[n] ?? 0}</span>
              <span className="pontos">{pontos[n] ?? 0}</span>
            </li>
          ))}
        </ol>
      </section>
      <Botao cor="verde" className="empurra" onClick={() => { som.calar(); tocar('revelar'); aoContinuar(); }}>{ultima ? '🏁 Ver o resultado' : '➡️ Próxima rodada'}</Botao>
    </div>
  );
}
