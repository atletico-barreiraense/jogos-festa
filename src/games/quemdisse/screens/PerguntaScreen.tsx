import { useState, type FormEvent } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { vibrar } from '../../../lib/sons';
import { limparTexto, MAX_LETRAS_PERGUNTA, TEMAS } from '../logic';
import type { Pergunta } from '../types';

type Props = {
  rodada: number;
  totalRodadas: number;
  detetive: string;
  pergunta: Pergunta;
  aoTrocar: () => void;
  aoUsar: (pergunta: Pergunta) => void;
};

// Começo da rodada: quem é o detetive e qual é a pergunta (dá para trocar ou escrever uma).
export default function PerguntaScreen({ rodada, totalRodadas, detetive, pergunta, aoTrocar, aoUsar }: Props) {
  const [escrevendo, setEscrevendo] = useState(false);
  const [texto, setTexto] = useState('');
  const propria = limparTexto(texto, MAX_LETRAS_PERGUNTA);
  const tema = pergunta.tema === 'natal' ? { icone: '🎄', nome: 'Natal e Ano-Novo' } : TEMAS.find((t) => t.id === pergunta.tema);

  function usarPropria(e?: FormEvent) {
    e?.preventDefault();
    if (!propria) return;
    vibrar('confirmar');
    aoUsar({ tema: 'propria', texto: propria.endsWith('?') ? propria : `${propria}?` });
  }

  return (
    <div className="tela">
      <p className="sutil" style={{ textAlign: 'center' }}>Rodada {rodada + 1} de {totalRodadas}</p>
      <div className="cartao detetive-da-vez">
        <Avatar nome={detetive} tamanho={52} />
        <div>
          <span className="sutil">🕵️ Detetive da rodada</span>
          <strong>{detetive}</strong>
          <small>Não escreve: vai descobrir quem escreveu o quê.</small>
        </div>
      </div>

      {escrevendo ? (
        <form className="cartao" onSubmit={usarPropria} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <span className="rotulo">✍️ Pergunta da turma</span>
          <input
            className="campo"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Ex.: Qual é o seu sonho de viagem?"
            maxLength={MAX_LETRAS_PERGUNTA}
            enterKeyHint="done"
            aria-label="Pergunta da turma"
            autoFocus
          />
          <Botao type="submit" cor="verde" disabled={!propria}>✅ Usar esta pergunta</Botao>
          <Botao type="button" cor="fantasma" onClick={() => setEscrevendo(false)}>Voltar para a sorteada</Botao>
        </form>
      ) : (
        <>
          <div className="cartao pergunta-quemdisse aparecer" key={pergunta.texto}>
            {tema && <span className="sutil">{tema.icone} {tema.nome}</span>}
            <p>{pergunta.texto}</p>
          </div>
          <p className="sutil" style={{ textAlign: 'center' }}>Leiam a pergunta em voz alta. Depois, cada um responde escondido.</p>
          <div className="linha-botoes">
            <Botao cor="fantasma" onClick={() => { aoTrocar(); vibrar('leve'); }}>🔄 Outra</Botao>
            <Botao cor="fantasma" onClick={() => setEscrevendo(true)}>✍️ Escrever</Botao>
          </div>
          <Botao cor="verde" className="empurra" onClick={() => { vibrar('confirmar'); aoUsar(pergunta); }}>✅ Usar esta pergunta</Botao>
        </>
      )}
    </div>
  );
}
