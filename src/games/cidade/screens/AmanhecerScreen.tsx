import { useEffect, useState } from 'react';
import Botao from '../../../components/Botao';
import Timer from '../../../components/Timer';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { PAPEIS } from '../logic';
import type { Partida, ResultadoNoite } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  partida: Partida;            // já com o resultado da noite
  resultado: ResultadoNoite;
  revelarPapel: boolean;
  tempoConversa: number;
  fimDeJogo: boolean;
  pausado: boolean;
  aoVotar: () => void;
  aoVerFim: () => void;
};

// O dia: o celular conta o que aconteceu à noite, e todos conversam antes de votar.
export default function AmanhecerScreen({ partida, resultado, revelarPapel, tempoConversa, fimDeJogo, pausado, aoVotar, aoVerFim }: Props) {
  const [conversando, setConversando] = useState(false);
  const { atacado, salvo, maisSuspeito } = resultado;
  const saiu = atacado !== null && !salvo;

  useEffect(() => {
    tocar(saiu ? 'derrota' : 'revelar');
    vibrar(saiu ? 'errou' : 'alerta');
  }, []); // eslint-disable-line

  usePainel(
    conversando ? { etapa: `☀️ Dia ${partida.dia}`, emojis: '🗣️', titulo: 'Hora de conversar!', texto: 'Quem parece lobisomem? Defendam-se, acusem… e vale blefar!' }
      : saiu && atacado ? { etapa: `☀️ Dia ${partida.dia}`, chamada: '😱 Não acordou…', pessoas: [atacado], texto: revelarPapel ? `${PAPEIS[partida.papeis[atacado]].icone} Era ${PAPEIS[partida.papeis[atacado]].nome}` : undefined }
        : { etapa: `☀️ Dia ${partida.dia}`, emojis: salvo ? '😇' : '🌤️', titulo: salvo ? 'O anjo salvou!' : 'Noite tranquila', texto: salvo ? 'Ninguém saiu da cidade.' : 'Ninguém foi atacado esta noite.' },
  );

  if (conversando) {
    return (
      <div className="tela tela-centro" key="conversa">
        <p className="sutil">☀️ Dia {partida.dia}</p>
        <div className="emoji-grande balancar">🗣️</div>
        <h1>Hora de conversar!</h1>
        <p>Quem parece lobisomem? Defendam-se, acusem… e vale blefar!</p>
        {tempoConversa > 0 && <Timer key={partida.dia} segundos={tempoConversa} pausadoDeFora={pausado} />}
        <div className="cartao" style={{ width: '100%' }}>
          <p className="sutil" style={{ marginBottom: 8 }}>Ainda na cidade ({partida.vivos.length})</p>
          <div className="parceiros">
            {partida.vivos.map((n) => (
              <span key={n} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <Avatar nome={n} tamanho={38} />
                <small>{n}</small>
              </span>
            ))}
          </div>
        </div>
        <Botao cor="verde" className="empurra" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
      </div>
    );
  }

  return (
    <div className="tela tela-centro" key="anuncio">
      <p className="sutil">☀️ Amanheceu · Dia {partida.dia}</p>
      {saiu && atacado ? (
        <>
          <div className="emoji-grande aparecer">😱</div>
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Avatar nome={atacado} tamanho={92} />
            <p className="gigante">{atacado} não acordou!</p>
          </div>
          <p>Os lobisomens atacaram durante a noite.</p>
          {revelarPapel && <p className="selo">{PAPEIS[partida.papeis[atacado]].icone} Era {PAPEIS[partida.papeis[atacado]].nome}</p>}
        </>
      ) : salvo ? (
        <>
          <div className="emoji-grande aparecer">😇</div>
          <h1>O anjo salvou!</h1>
          <p>Os lobisomens atacaram, mas o anjo da guarda protegeu a vítima. Ninguém saiu da cidade.</p>
        </>
      ) : (
        <>
          <div className="emoji-grande aparecer">🌤️</div>
          <h1>Noite tranquila</h1>
          <p>Ninguém foi atacado esta noite.</p>
        </>
      )}

      {maisSuspeito && !fimDeJogo && (
        <p className="cartao">🤔 O mais suspeito da noite: <strong>{maisSuspeito.nome}</strong> ({maisSuspeito.votos} desconfianças)</p>
      )}

      <div className="empurra" style={{ width: '100%' }}>
        {fimDeJogo ? (
          <Botao cor="verde" onClick={aoVerFim}>🏁 Ver quem venceu</Botao>
        ) : (
          <Botao cor="verde" onClick={() => setConversando(true)}>🗣️ Começar a conversa</Botao>
        )}
      </div>
    </div>
  );
}
