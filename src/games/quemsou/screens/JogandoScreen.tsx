import { useEffect, useRef, useState } from 'react';
import { tocar, vibrar } from '../../../lib/sons';
import { useSensorTesta } from '../useSensor';
import { ehAppNativo, Tatil } from '../../../lib/nativo';
import type { Carta, Jogada } from '../types';

type Props = {
  cartas: Carta[];        // baralho (na ordem em que as cartas vão aparecer)
  tempo: number;          // segundos
  pausado: boolean;
  aoPausar: () => void;
  aoTerminar: (jogadas: Jogada[]) => void;
};

type Feedback = 'acertou' | 'passou' | null;

// O celular na testa: contagem 3-2-1, depois as palavras até o tempo acabar.
export default function JogandoScreen({ cartas, tempo, pausado, aoPausar, aoTerminar }: Props) {
  const [contagem, setContagem] = useState(3);  // 3, 2, 1… 0 = jogando
  const [indice, setIndice] = useState(0);
  const [restante, setRestante] = useState(tempo);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const jogadas = useRef<Jogada[]>([]);
  const indiceRef = useRef(0);
  const acabou = useRef(false);
  const restanteMs = useRef(tempo * 1000);
  const jogando = contagem === 0 && !pausado && !acabou.current;

  // App Android: tela cheia (esconde as barras do sistema) enquanto o celular está na testa
  useEffect(() => {
    if (!ehAppNativo) return;
    void Tatil.telaCheia({ ligar: true }).catch(() => {});
    return () => { void Tatil.telaCheia({ ligar: false }).catch(() => {}); };
  }, []);

  // Contagem regressiva antes de começar
  useEffect(() => {
    if (pausado || contagem === 0) return;
    tocar('tique');
    vibrar('leve');
    const id = setTimeout(() => setContagem(contagem - 1), 1000);
    return () => clearTimeout(id);
  }, [contagem, pausado]);

  // Relógio da vez (usa a hora exata; pausar não muda o tempo que faltava)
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
    // A carta que estava na tela quando o tempo acabou também aparece no resumo
    const naTela = cartas[indiceRef.current];
    if (naTela) jogadas.current.push({ carta: naTela, acertou: false, tempo: true });
    aoTerminar(jogadas.current);
  }

  function responder(acertou: boolean) {
    if (!jogando || feedback) return;
    jogadas.current.push({ carta: cartas[indiceRef.current], acertou });
    tocar(acertou ? 'acerto' : 'pulo');
    vibrar(acertou ? 'confirmar' : 'toque');
    setFeedback(acertou ? 'acertou' : 'passou');
    setTimeout(() => {
      setFeedback(null);
      indiceRef.current += 1;
      setIndice(indiceRef.current);
      if (indiceRef.current >= cartas.length) terminar(); // acabaram as cartas
    }, 650);
  }

  // Abaixou a cabeça = acertou; levantou = passou
  const angulo = useSensorTesta(contagem === 0 && !pausado, (gesto) => responder(gesto === 'acertou'));
  const deitado = angulo === 90 || angulo === -90;
  const carta = cartas[indice];

  return (
    <div className={`tela-testa ${feedback ? `testa-${feedback}` : ''}`}>
      <div
        className="testa-conteudo"
        style={{
          transform: `translate(-50%, -50%) rotate(${angulo}deg)`,
          width: deitado ? '100vh' : '100vw',
          height: deitado ? '100vw' : '100vh',
        }}
      >
        {/* Faixa de cima (gira junto com a palavra): categoria · pausa · tempo */}
        <div className="testa-topo">
          <span>{contagem === 0 && carta && !feedback ? `${carta.icone} ${carta.categoria}` : ''}</span>
          <button className="botao-redondo" onClick={aoPausar} aria-label="Pausar">⏸️</button>
          <span className={`testa-tempo ${restante <= 5 ? 'acabando' : ''}`}>{contagem === 0 ? `⏱️ ${restante}` : ''}</span>
        </div>

        {contagem > 0 ? (
          <>
            <p className="testa-dica">Celular na testa, tela para os amigos!</p>
            <p key={contagem} className="testa-contagem aparecer">{contagem}</p>
          </>
        ) : feedback ? (
          <p className="testa-palavra aparecer">{feedback === 'acertou' ? '✅ Acertou!' : '⏭️ Pulou'}</p>
        ) : carta ? (
          <>
            <p key={indice} className="testa-palavra aparecer">{carta.palavra}</p>
            <div className="testa-botoes">
              <button onClick={() => responder(false)} data-sem-som>⏭️ Pular</button>
              <button onClick={() => responder(true)} data-sem-som>✅ Acertou</button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
