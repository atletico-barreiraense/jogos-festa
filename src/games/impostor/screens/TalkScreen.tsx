import { useEffect, useMemo, useState } from 'react';
import { vibrar } from '../../../lib/sons';
import Botao from '../../../components/Botao';
import Timer from '../../../components/Timer';
import Avatar from '../../../components/Avatar';
import { sortearPerguntas } from '../logic';
import type { Rodadas } from '../types';

type Props = {
  ordemFala: string[];
  rodadas: Rodadas;    // falas em roda ou perguntas
  tempoFala: number;   // 0 = sem cronômetro
  pausado: boolean;    // menu de pausa aberto?
  aoVotar: () => void;
};

// Rodadas: cada um, na sua vez, fala sobre a palavra (ou faz uma pergunta a alguém).
export default function TalkScreen({ ordemFala, rodadas, tempoFala, pausado, aoVotar }: Props) {
  const [rodada, setRodada] = useState(1);
  const [vez, setVez] = useState(0);
  const perguntas = rodadas === 'perguntas';
  // No modo perguntas, sorteia "quem pergunta para quem" a cada rodada nova.
  const pares = useMemo(() => sortearPerguntas(ordemFala), [ordemFala, rodada]); // eslint-disable-line
  const fimDaRodada = vez >= ordemFala.length;

  // Vibra quando passa a vez (e um alerta no fim da rodada)
  useEffect(() => {
    if (fimDaRodada) vibrar('alerta');
    else if (vez > 0 || rodada > 1) vibrar('toque');
  }, [vez, rodada]); // eslint-disable-line

  if (fimDaRodada) {
    return (
      <div className="tela tela-centro" key="fim">
        <div className="emoji-grande balancar">🤔</div>
        <h1>Fim da rodada {rodada}!</h1>
        <p>Já dá para desconfiar de alguém?</p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Botao cor="verde" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
          <Botao onClick={() => { setRodada(rodada + 1); setVez(0); }}>🔁 Mais uma rodada</Botao>
        </div>
      </div>
    );
  }

  const quem = perguntas ? pares[vez].quem : ordemFala[vez];
  const para = perguntas ? pares[vez].para : null;
  const ultimo = vez === ordemFala.length - 1;
  const proximo = perguntas ? pares[vez + 1]?.quem : ordemFala[vez + 1];

  return (
    <div className="tela tela-centro" key={`${rodada}-${vez}`}>
      <p className="sutil">Rodada {rodada} · {perguntas ? 'pergunta' : 'vez'} {vez + 1} de {ordemFala.length}</p>
      <p className="cartao">
        {perguntas ? (
          <>Faça <strong>uma pergunta</strong> sobre a palavra secreta. A resposta deve ser <strong>curta</strong>!</>
        ) : (
          <>Diga <strong>uma palavra ou frase curta</strong> sobre a palavra secreta, sem entregar demais!</>
        )}
      </p>

      {para ? (
        <div className="aparecer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 8 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
            <Avatar nome={quem} tamanho={72} />
            <strong style={{ fontSize: '1.3rem' }}>{quem}</strong>
            <span className="sutil">pergunta</span>
          </div>
          <span style={{ fontSize: '2rem' }}>➜</span>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, flex: 1 }}>
            <Avatar nome={para} tamanho={72} />
            <strong style={{ fontSize: '1.3rem' }}>{para}</strong>
            <span className="sutil">responde</span>
          </div>
        </div>
      ) : (
        <>
          <p style={{ fontSize: '1.3rem', marginTop: 16 }}>Agora é a vez de</p>
          <div className="aparecer" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Avatar nome={quem} tamanho={88} />
            <p className="gigante">🎤 {quem}</p>
          </div>
        </>
      )}

      {tempoFala > 0 && <Timer key={`${rodada}-${vez}`} segundos={tempoFala} pausadoDeFora={pausado} />}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={() => setVez(vez + 1)}>
          {ultimo ? 'Terminar rodada ✔' : `Próximo: ${proximo} ▶`}
        </Botao>
        <Botao cor="fantasma" onClick={aoVotar}>🗳️ Pular para a votação</Botao>
      </div>
    </div>
  );
}
