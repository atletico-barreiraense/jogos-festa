import { useEffect, useRef, useState } from 'react';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import { pontosDaVez } from '../logic';
import type { CartaProibida, ConfigProibidas, JogadaProibida, Resultado } from '../types';

type Props = {
  cartas: CartaProibida[];
  config: ConfigProibidas;
  time: Time;
  pausado: boolean;
  aoTerminar: (jogadas: JogadaProibida[]) => void;
};

// A vez do explicador: contagem 3-2-1, depois as cartas até o tempo acabar.
export default function ExplicandoScreen({ cartas, config, time, pausado, aoTerminar }: Props) {
  const [contagem, setContagem] = useState(3);
  const [indice, setIndice] = useState(0);
  const [restante, setRestante] = useState(config.tempo);
  const [feedback, setFeedback] = useState<Resultado | null>(null);
  const [jogadas, setJogadas] = useState<JogadaProibida[]>([]);
  const jogadasRef = useRef<JogadaProibida[]>([]);
  const indiceRef = useRef(0);
  const acabou = useRef(false);
  const restanteMs = useRef(config.tempo * 1000);
  const jogando = contagem === 0 && !pausado && !acabou.current;

  useEffect(() => {
    if (pausado || contagem === 0) return;
    tocar('tique');
    vibrar('leve');
    const id = setTimeout(() => setContagem(contagem - 1), 1000);
    return () => clearTimeout(id);
  }, [contagem, pausado]);

  useEffect(() => {
    if (!jogando) return;
    const fim = performance.now() + restanteMs.current;
    let ultimoSegundo = Math.ceil(restanteMs.current / 1000);
    const id = setInterval(() => {
      const faltam = fim - performance.now();
      const segundos = Math.max(0, Math.ceil(faltam / 1000));
      if (segundos !== ultimoSegundo) {
        ultimoSegundo = segundos;
        setRestante(segundos);
        if (segundos > 0 && segundos <= 5) { tocar('tique'); vibrar('tique'); }
      }
      if (faltam <= 0) terminar();
    }, 100);
    return () => {
      clearInterval(id);
      restanteMs.current = Math.max(0, fim - performance.now());
    };
  }, [jogando]); // eslint-disable-line

  function terminar() {
    if (acabou.current) return;
    acabou.current = true;
    tocar('tempo');
    vibrar('alarme');
    const naTela = cartas[indiceRef.current];
    if (naTela) jogadasRef.current.push({ carta: naTela, resultado: 'tempo' });
    aoTerminar(jogadasRef.current);
  }

  function responder(resultado: Exclude<Resultado, 'tempo'>) {
    if (!jogando || feedback) return;
    const jogada = { carta: cartas[indiceRef.current], resultado };
    jogadasRef.current.push(jogada);
    setJogadas([...jogadasRef.current]);
    if (resultado === 'acertou') { tocar('acerto'); vibrar('confirmar'); }
    else if (resultado === 'proibida') { tocar('derrota'); vibrar('errou'); }
    else { tocar('pulo'); vibrar('toque'); }
    setFeedback(resultado);
    setTimeout(() => {
      setFeedback(null);
      indiceRef.current += 1;
      setIndice(indiceRef.current);
      if (indiceRef.current >= cartas.length) terminar();
    }, resultado === 'proibida' ? 900 : 500);
  }

  if (contagem > 0) {
    return (
      <div className="tela tela-centro">
        <div className="faixa-time" style={{ background: time.cor }}>Time {time.emoji} {time.nome}</div>
        <p style={{ fontSize: '1.3rem' }}>Explicador e fiscal: olhem a tela!</p>
        <p key={contagem} className="testa-contagem aparecer" style={{ fontSize: '9rem' }}>{contagem}</p>
      </div>
    );
  }

  const carta = cartas[indice];
  const pontos = pontosDaVez(jogadas, config);
  const classePiscar = feedback === 'acertou' ? 'piscar-verde' : feedback === 'proibida' ? 'piscar-vermelho' : feedback === 'pulou' ? 'piscar-laranja' : '';

  return (
    <div className={`tela tela-centro ${classePiscar}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
        <span className="faixa-time" style={{ background: time.cor, fontSize: '1rem', padding: '6px 12px' }}>
          {time.emoji} {pontos} {Math.abs(pontos) === 1 ? 'ponto' : 'pontos'}
        </span>
        <span className={`cronometro ${restante <= 5 ? 'acabando' : ''}`} style={{ fontSize: '2.4rem' }}>⏱️ {restante}</span>
      </div>

      {carta && (
        <div key={indice} className="carta-proibida aparecer">
          {feedback === 'proibida' ? (
            <p className="gigante">🚨 Proibida!</p>
          ) : feedback ? (
            <p className="gigante">{feedback === 'acertou' ? '✅' : '⏭️'}</p>
          ) : (
            <>
              <p className="palavra-alvo">{carta.palavra}</p>
              <div className="lista-proibidas">
                {carta.proibidas.map((p) => <span key={p}>🚫 {p}</span>)}
              </div>
            </>
          )}
        </div>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%' }}>
        <button className="botao-passar" style={{ background: 'var(--verde)', minHeight: 96 }} onClick={() => responder('acertou')} data-sem-som>
          ✅ Acertaram!
        </button>
        <div className="linha-botoes">
          <button className="botao vermelho" onClick={() => responder('proibida')} data-sem-som>🚨 Falou proibida!</button>
          <button className="botao fantasma" onClick={() => responder('pulou')} data-sem-som>
            ⏭️ Pular{config.pularCusta ? ' (−1)' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}
