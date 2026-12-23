import { useEffect, useMemo, useState } from 'react';
import { tocar, vibrar } from '../../../lib/sons';
import Botao from '../../../components/Botao';
import Timer from '../../../components/Timer';
import Avatar from '../../../components/Avatar';
import { SEGUNDOS_RELAMPAGO, sortearPerguntas } from '../logic';
import type { Rodadas } from '../types';
import { usePainel, useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  ordemFala: string[];
  rodadas: Rodadas;    // falas, perguntas, mímica ou relâmpago
  tempoFala: number;   // 0 = sem cronômetro (no relâmpago é sempre 5 s)
  pausado: boolean;    // menu de pausa aberto?
  aoVotar: () => void;
};

// O que cada um faz na sua vez, em cada tipo de rodada.
const O_QUE_FAZER: Record<Exclude<Rodadas, 'perguntas' | 'desenho'>, { icone: string; texto: JSX.Element }> = {
  falas: { icone: '🎤', texto: <>Diga <strong>uma palavra ou frase curta</strong> sobre a palavra secreta, sem entregar demais!</> },
  mimica: { icone: '🤸', texto: <>Faça uma <strong>mímica</strong> da palavra secreta: <strong>sem falar</strong> e sem apontar para objetos!</> },
  relampago: { icone: '⚡', texto: <>Diga <strong>UMA palavra</strong> sobre a palavra secreta. Rápido!</> },
};

// Rodadas: cada um, na sua vez, fala sobre a palavra (pergunta, faz mímica…).
export default function TalkScreen({ ordemFala, rodadas, tempoFala, pausado, aoVotar }: Props) {
  const [rodada, setRodada] = useState(1);
  const [vez, setVez] = useState(0);
  const relampago = rodadas === 'relampago';
  const [comecou, setComecou] = useState(!relampago); // o relâmpago espera todos estarem prontos
  const perguntas = rodadas === 'perguntas';
  // No modo perguntas, sorteia "quem pergunta para quem" a cada rodada nova.
  const pares = useMemo(() => sortearPerguntas(ordemFala), [ordemFala, rodada]); // eslint-disable-line
  const fimDaRodada = vez >= ordemFala.length;

  // Vibra quando passa a vez (e um alerta no fim da rodada)
  useEffect(() => {
    if (fimDaRodada) vibrar('alerta');
    else if (vez > 0 || rodada > 1) vibrar('toque');
  }, [vez, rodada]); // eslint-disable-line

  const perguntando = perguntas && !fimDaRodada ? pares[vez] : null;
  usePainel(
    !comecou ? { emojis: '⚡', titulo: 'Relâmpago!', texto: `UMA palavra por pessoa, em ${SEGUNDOS_RELAMPAGO} segundos!` }
      : fimDaRodada ? { emojis: '🤔', titulo: relampago ? 'Acabou a volta!' : `Fim da rodada ${rodada}!`, texto: 'Já dá para desconfiar de alguém?' }
        : {
          etapa: `${relampago ? '⚡ Relâmpago' : `Rodada ${rodada}`} · vez ${vez + 1} de ${ordemFala.length}`,
          chamada: perguntando ? `${perguntando.quem} pergunta, ${perguntando.para} responde` : 'É a vez de',
          pessoas: perguntando ? [perguntando.quem, perguntando.para] : [ordemFala[vez]],
          texto: perguntas ? 'Uma pergunta sobre a palavra secreta. Resposta curta!'
            : rodadas === 'mimica' ? '🤸 Mímica da palavra secreta: sem falar!'
              : relampago ? 'UMA palavra. Rápido!' : '🎤 Uma palavra ou frase curta, sem entregar demais!',
        },
  );

  if (!comecou) {
    return (
      <div className="tela tela-centro" key="pronto">
        <div className="emoji-grande balancar">⚡</div>
        <h1>Relâmpago!</h1>
        <p className="cartao">
          Cada um diz <strong>UMA palavra</strong> e tem só <strong>{SEGUNDOS_RELAMPAGO} segundos</strong>.
          A vez passa sozinha! Depois de uma volta, já é a votação.
        </p>
        <p>Começa: <strong>{ordemFala[0]}</strong></p>
        <Botao cor="verde" className="empurra" onClick={() => { tocar('revelar'); setComecou(true); }}>⚡ Prontos, valendo!</Botao>
      </div>
    );
  }

  if (fimDaRodada) {
    return (
      <div className="tela tela-centro" key="fim">
        <div className="emoji-grande balancar">🤔</div>
        <h1>{relampago ? 'Acabou a volta!' : `Fim da rodada ${rodada}!`}</h1>
        <p>{relampago ? 'Quem titubeou? Hora de votar!' : 'Já dá para desconfiar de alguém?'}</p>
        <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Botao cor="verde" onClick={aoVotar}>🗳️ Ir para a votação</Botao>
          {!relampago && <Botao onClick={() => { setRodada(rodada + 1); setVez(0); }}>🔁 Mais uma rodada</Botao>}
        </div>
      </div>
    );
  }

  const quem = perguntas ? pares[vez].quem : ordemFala[vez];
  const para = perguntas ? pares[vez].para : null;
  const ultimo = vez === ordemFala.length - 1;
  const proximo = perguntas ? pares[vez + 1]?.quem : ordemFala[vez + 1];
  const jeito = perguntas ? null : O_QUE_FAZER[rodadas as Exclude<Rodadas, 'perguntas' | 'desenho'>] ?? O_QUE_FAZER.falas;

  return (
    <div className="tela tela-centro" key={`${rodada}-${vez}`}>
      <p className="sutil">{relampago ? '⚡ Relâmpago' : `Rodada ${rodada}`} · {perguntas ? 'pergunta' : 'vez'} {vez + 1} de {ordemFala.length}</p>
      <p className="cartao">
        {perguntas
          ? <>Faça <strong>uma pergunta</strong> sobre a palavra secreta. A resposta deve ser <strong>curta</strong>!</>
          : jeito!.texto}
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
            <p className="gigante">{jeito!.icone} {quem}</p>
          </div>
        </>
      )}

      {relampago
        ? <ContagemRelampago key={vez} pausado={pausado} aoAcabar={() => setVez((v) => v + 1)} />
        : tempoFala > 0 && <Timer key={`${rodada}-${vez}`} segundos={tempoFala} pausadoDeFora={pausado} />}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={() => setVez(vez + 1)}>
          {ultimo ? (relampago ? 'Terminar a volta ✔' : 'Terminar rodada ✔') : `Próximo: ${proximo} ▶`}
        </Botao>
        <Botao cor="fantasma" onClick={aoVotar}>🗳️ Pular para a votação</Botao>
      </div>
    </div>
  );
}

/** Os 5 segundos do relâmpago: uma barra que esvazia; no fim, a vez passa sozinha. */
function ContagemRelampago({ pausado, aoAcabar }: { pausado: boolean; aoAcabar: () => void }) {
  const [restante, setRestante] = useState(SEGUNDOS_RELAMPAGO);
  useTempoNaTv(restante);

  useEffect(() => {
    if (pausado) return;
    if (restante <= 0) {
      tocar('tempo');
      vibrar('alarme');
      const id = setTimeout(aoAcabar, 500);
      return () => clearTimeout(id);
    }
    if (restante < SEGUNDOS_RELAMPAGO) { tocar('tique'); vibrar('tique'); }
    const id = setTimeout(() => setRestante((r) => r - 1), 1000);
    return () => clearTimeout(id);
  }, [restante, pausado]); // eslint-disable-line

  return (
    <div className="relampago" aria-label={`${restante} segundos`}>
      <p className={`cronometro ${restante <= 2 ? 'acabando' : ''}`}>{restante > 0 ? restante : '⏰'}</p>
      <div className="relampago-barra"><span style={{ width: `${(restante / SEGUNDOS_RELAMPAGO) * 100}%` }} /></div>
    </div>
  );
}
