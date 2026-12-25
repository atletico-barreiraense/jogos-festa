// ============================================================
// O celular na testa: contagem 3-2-1 e depois uma carta de cada vez até o tempo acabar.
// Abaixar a cabeça = acertou · levantar = pulou (ou tocar nos botões).
// Na TV (ou no DeX), quem adivinha fica de costas para a tela, e a turma marca com os botões ou as setas.
// Usado pelo Quem sou eu? e pelo Palavras proibidas.
// ============================================================
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { tocar, vibrar } from '../lib/sons';
import { useSensorTesta } from '../games/quemsou/useSensor';
import { useNaTv } from './AbrirJogo';
import { useTempoNaTv } from '../lib/usePainel';
import { ehAppNativo, Tatil } from '../lib/nativo';

export type ResultadoTesta = 'acertou' | 'pulou' | 'proibida' | 'tempo'; // tempo = estava na tela quando acabou
export type JogadaTesta<T> = { carta: T; resultado: ResultadoTesta };

type Props<T> = {
  cartas: T[];            // baralho (na ordem em que as cartas vão aparecer)
  tempo: number;          // segundos
  pausado: boolean;
  aoPausar: () => void;
  aoTerminar: (jogadas: JogadaTesta<T>[]) => void;
  rotulo: (carta: T) => string;       // texto pequeno no canto (ex.: a categoria)
  children: (carta: T) => ReactNode;  // o que os amigos veem
  comProibida?: boolean;              // mostra o botão "🚨 Falou proibida"
};

const TEXTO_FEEDBACK = { acertou: '✅ Acertou!', pulou: '⏭️ Pulou', proibida: '🚨 Proibida!' };
type Feedback = keyof typeof TEXTO_FEEDBACK;

export default function NaTesta<T>({ cartas, tempo, pausado, aoPausar, aoTerminar, rotulo, children, comProibida = false }: Props<T>) {
  const naTv = useNaTv();
  const [contagem, setContagem] = useState(3);  // 3, 2, 1… 0 = jogando
  const [indice, setIndice] = useState(0);
  const [restante, setRestante] = useState(tempo);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const jogadas = useRef<JogadaTesta<T>[]>([]);
  const indiceRef = useRef(0);
  const acabou = useRef(false);
  const esperaRef = useRef(0);
  useEffect(() => () => clearTimeout(esperaRef.current), []); // saiu da tela: nada mais acontece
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
    // (se ela já foi respondida, e só o aviso "Acertou!" ainda estava na tela, não conta de novo)
    if (naTela && jogadas.current.length === indiceRef.current) jogadas.current.push({ carta: naTela, resultado: 'tempo' });
    aoTerminar(jogadas.current);
  }

  function responder(resultado: Feedback) {
    if (!jogando || feedback) return;
    jogadas.current.push({ carta: cartas[indiceRef.current], resultado });
    tocar(resultado === 'acertou' ? 'acerto' : resultado === 'proibida' ? 'derrota' : 'pulo');
    vibrar(resultado === 'acertou' ? 'confirmar' : resultado === 'proibida' ? 'errou' : 'toque');
    setFeedback(resultado);
    esperaRef.current = window.setTimeout(() => {
      setFeedback(null);
      indiceRef.current += 1;
      setIndice(indiceRef.current);
      if (indiceRef.current >= cartas.length) terminar(); // acabaram as cartas
    }, 650);
  }

  // Abaixou a cabeça = acertou; levantou = passou
  useTempoNaTv(contagem === 0 ? restante : null); // 📺 só o tempo: a palavra nunca vai para a TV
  const angulo = useSensorTesta(contagem === 0 && !pausado && !naTv, (gesto) => responder(gesto === 'acertou' ? 'acertou' : 'pulou'));

  // Teclado e controle: ← pular · → acertou (↓ e ↑ chegam nos outros botões)
  const responderRef = useRef(responder);
  responderRef.current = responder;
  useEffect(() => {
    if (!jogando) return;
    const aoApertar = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      if (!e.repeat) responderRef.current(e.key === 'ArrowRight' ? 'acertou' : 'pulou');
    };
    window.addEventListener('keydown', aoApertar, true);
    return () => window.removeEventListener('keydown', aoApertar, true);
  }, [jogando]);

  const deitado = !naTv && (angulo === 90 || angulo === -90);
  const carta = cartas[indice];

  return (
    <div className={`tela-testa ${feedback ? `testa-${feedback === 'pulou' ? 'passou' : feedback}` : ''}`}>
      <div
        className="testa-conteudo"
        style={{
          transform: `translate(-50%, -50%) rotate(${naTv ? 0 : angulo}deg)`,
          width: deitado ? '100vh' : '100vw',
          height: deitado ? '100vw' : '100vh',
        }}
      >
        {/* Faixa de cima (gira junto com a palavra): categoria · pausa · tempo */}
        <div className="testa-topo">
          <span>{contagem === 0 && carta && !feedback ? rotulo(carta) : ''}</span>
          <button className="botao-redondo" onClick={aoPausar} aria-label="Pausar">⏸️</button>
          <span className={`testa-tempo ${restante <= 5 ? 'acabando' : ''}`}>{contagem === 0 ? `⏱️ ${restante}` : ''}</span>
        </div>

        {contagem > 0 ? (
          <>
            <p className="testa-dica">{naTv ? 'Quem adivinha: de costas para a tela!' : 'Celular na testa, tela para os amigos!'}</p>
            <p key={contagem} className="testa-contagem aparecer">{contagem}</p>
          </>
        ) : feedback ? (
          <p className="testa-palavra aparecer">{TEXTO_FEEDBACK[feedback]}</p>
        ) : carta ? (
          <>
            <div key={indice} className="testa-carta aparecer">{children(carta)}</div>
            <div className="testa-botoes">
              <button onClick={() => responder('pulou')} data-sem-som>{naTv && '← '}⏭️ Pular</button>
              {comProibida && <button className="testa-proibida" onClick={() => responder('proibida')} data-sem-som>🚨 Falou!</button>}
              <button onClick={() => responder('acertou')} data-sem-som>✅ Acertou{naTv && ' →'}</button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
