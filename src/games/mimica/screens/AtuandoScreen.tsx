import { useEffect, useRef, useState } from 'react';
import { tocar, vibrar } from '../../../lib/sons';
import type { Time } from '../../../lib/times';
import type { Carta, Jogada } from '../types';
import { useTempoNaTv } from '../../../lib/usePainel';

type Props = {
  cartas: Carta[];
  tempo: number;
  time: Time;
  pausado: boolean;
  aoTerminar: (jogadas: Jogada[]) => void;
};

type Feedback = 'acertou' | 'passou' | null;

// A vez de quem faz a mímica: contagem 3-2-1, depois as palavras até o tempo acabar.
export default function AtuandoScreen({ cartas, tempo, time, pausado, aoTerminar }: Props) {
  const [contagem, setContagem] = useState(3);
  const [indice, setIndice] = useState(0);
  const [restante, setRestante] = useState(tempo);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [acertos, setAcertos] = useState(0);
  const jogadas = useRef<Jogada[]>([]);
  const indiceRef = useRef(0);
  const acabou = useRef(false);
  const esperaRef = useRef(0);
  useEffect(() => () => clearTimeout(esperaRef.current), []); // saiu da tela: nada mais acontece
  const restanteMs = useRef(tempo * 1000);
  const jogando = contagem === 0 && !pausado && !acabou.current;

  useTempoNaTv(contagem === 0 ? restante : null);

  // Contagem regressiva
  useEffect(() => {
    if (pausado || contagem === 0) return;
    tocar('tique');
    vibrar('leve');
    const id = setTimeout(() => setContagem(contagem - 1), 1000);
    return () => clearTimeout(id);
  }, [contagem, pausado]);

  // Relógio da vez (pausar não muda o tempo que faltava)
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
    // (se ela já foi respondida, e só o aviso "Acertou!" ainda estava na tela, não conta de novo)
    if (naTela && jogadas.current.length === indiceRef.current) jogadas.current.push({ carta: naTela, acertou: false, tempo: true });
    aoTerminar(jogadas.current);
  }

  function responder(acertou: boolean) {
    if (!jogando || feedback) return;
    jogadas.current.push({ carta: cartas[indiceRef.current], acertou });
    if (acertou) setAcertos((a) => a + 1);
    tocar(acertou ? 'acerto' : 'pulo');
    vibrar(acertou ? 'confirmar' : 'toque');
    setFeedback(acertou ? 'acertou' : 'passou');
    esperaRef.current = window.setTimeout(() => {
      setFeedback(null);
      indiceRef.current += 1;
      setIndice(indiceRef.current);
      if (indiceRef.current >= cartas.length) terminar();
    }, 500);
  }

  const carta = cartas[indice];

  if (contagem > 0) {
    return (
      <div className="tela tela-centro">
        <div className="faixa-time" style={{ background: time.cor }}>Time {time.emoji} {time.nome}</div>
        <p style={{ fontSize: '1.3rem' }}>Prepare-se… só você olha a tela!</p>
        <p key={contagem} className="testa-contagem aparecer" style={{ fontSize: '9rem' }}>{contagem}</p>
        <p className="sutil">🤐 Lembre: nada de falar!</p>
      </div>
    );
  }

  return (
    <div className={`tela tela-centro ${feedback === 'acertou' ? 'piscar-verde' : feedback === 'passou' ? 'piscar-laranja' : ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
        <span className="faixa-time" style={{ background: time.cor, fontSize: '1rem', padding: '6px 12px' }}>
          {time.emoji} {acertos} {acertos === 1 ? 'ponto' : 'pontos'}
        </span>
        <span className={`cronometro ${restante <= 5 ? 'acabando' : ''}`} style={{ fontSize: '2.4rem' }}>⏱️ {restante}</span>
      </div>

      {carta && (
        <div key={indice} className="papel aparecer" style={{ width: '100%', padding: '36px 16px' }}>
          <p className="sutil">{carta.icone} {carta.categoria}</p>
          <p className="gigante" style={{ fontSize: '3rem' }}>{feedback === 'acertou' ? '✅' : feedback === 'passou' ? '⏭️' : carta.palavra}</p>
          <p className="sutil">🤐 Faça a mímica sem falar!</p>
        </div>
      )}

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%' }}>
        <button className="botao-passar verde" style={{ minHeight: 110 }} onClick={() => responder(true)} data-sem-som>
          ✅ Acertaram!
        </button>
        <button className="botao fantasma" onClick={() => responder(false)} data-sem-som>⏭️ Pular</button>
      </div>
    </div>
  );
}
