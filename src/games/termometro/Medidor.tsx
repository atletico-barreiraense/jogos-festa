// ============================================================
// O medidor do Termômetro: uma meia-lua em degradê (azul → vermelho),
// com as faixas de pontos do alvo e um ponteiro que se arrasta com o dedo.
// Desenhado em SVG (vetor): fica nítido em qualquer tela.
// ============================================================
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { vibrar } from '../../lib/sons';
import { anguloDe, FAIXAS, valorDoPonto } from './logic';
import type { Escala } from './types';

type Props = {
  escala: Escala;
  alvo?: number | null;        // mostra as faixas de pontos em volta do alvo
  ponteiro?: number | null;    // posição do ponteiro (null = sem ponteiro)
  aoMover?: (valor: number) => void; // se existir, o ponteiro se arrasta
  revelando?: boolean;         // anima as faixas aparecendo
};

const L = 320, A = 186;        // tamanho do desenho
const CX = L / 2, CY = 168;    // centro da meia-lua
const R = 138;                 // raio do arco
const ESPESSURA = 40;

const ponto = (valor: number, raio: number) => {
  const a = anguloDe(valor);
  return [CX + raio * Math.cos(a), CY - raio * Math.sin(a)] as const;
};

/** Caminho de um pedaço do arco, de uma posição a outra. */
function arco(de: number, ate: number, raio: number): string {
  const [x1, y1] = ponto(Math.max(0, de), raio);
  const [x2, y2] = ponto(Math.min(100, ate), raio);
  return `M ${x1} ${y1} A ${raio} ${raio} 0 0 1 ${x2} ${y2}`;
}

export default function Medidor({ escala, alvo = null, ponteiro = null, aoMover, revelando = false }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  const ultimo = useRef<number | null>(null);

  function mover(e: PointerEvent<SVGSVGElement>) {
    if (!aoMover || !svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * L;
    const y = ((e.clientY - r.top) / r.height) * A;
    const valor = valorDoPonto(x - CX, CY - y);
    // Um "tique" leve a cada 5 posições, como um botão de rádio antigo
    if (ultimo.current === null || Math.floor(valor / 5) !== Math.floor(ultimo.current / 5)) vibrar('leve');
    ultimo.current = valor;
    aoMover(valor);
  }

  // Teclado: as setas dos lados empurram o ponteiro
  function empurrar(e: KeyboardEvent<SVGSVGElement>) {
    if (!aoMover || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    aoMover(Math.min(100, Math.max(0, (ponteiro ?? 50) + (e.key === 'ArrowRight' ? 2 : -2))));
  }

  const editavel = !!aoMover;
  const [px, py] = ponto(ponteiro ?? 50, R + 4);
  const [kx, ky] = ponto(ponteiro ?? 50, R);

  return (
    <div className={`medidor ${editavel ? 'editavel' : ''}`}>
      <svg
        ref={svg}
        viewBox={`0 0 ${L} ${A}`}
        role={editavel ? 'slider' : 'img'}
        aria-label={`Escala de ${escala.esquerda} a ${escala.direita}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={ponteiro ?? undefined}
        data-alvo={alvo ?? undefined}
        tabIndex={editavel ? 0 : undefined}
        onKeyDown={empurrar}
        onPointerDown={(e) => { if (!editavel) return; e.currentTarget.setPointerCapture(e.pointerId); mover(e); }}
        onPointerMove={(e) => { if (e.buttons || e.pointerType === 'touch') mover(e); }}
      >
        <defs>
          <linearGradient id="grad-termometro" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#38bdf8" />
            <stop offset=".5" stopColor="#a78bfa" />
            <stop offset="1" stopColor="#fb7185" />
          </linearGradient>
          <filter id="sombra-ponteiro" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#050018" floodOpacity=".5" />
          </filter>
        </defs>

        {/* O arco em degradê, com um brilho de vidro por cima */}
        <path d={arco(0, 100, R)} stroke="url(#grad-termometro)" strokeWidth={ESPESSURA} fill="none" strokeLinecap="round" opacity=".9" />
        <path d={arco(0, 100, R + ESPESSURA / 2 - 4)} stroke="rgba(255,255,255,.45)" strokeWidth="2" fill="none" strokeLinecap="round" />

        {/* As faixas de pontos em volta do alvo */}
        {alvo !== null && (
          <g className={revelando ? 'faixas revelando' : 'faixas'}>
            {[...FAIXAS].reverse().map((f, i) => (
              <path
                key={f.pontos}
                d={arco(alvo - f.distancia, alvo + f.distancia, R)}
                stroke={['rgba(255,255,255,.55)', 'rgba(255,255,255,.8)', '#fde047'][i]}
                strokeWidth={ESPESSURA - 6}
                fill="none"
              />
            ))}
            {[...FAIXAS].reverse().map((f) => {
              const meio = f.pontos === 4 ? [alvo] : [alvo - (f.distancia - 3), alvo + (f.distancia - 3)];
              return meio.filter((v) => v >= 1 && v <= 99).map((v) => {
                const [tx, ty] = ponto(v, R);
                return <text key={`${f.pontos}-${v}`} x={tx} y={ty + 5} textAnchor="middle" className="numero-faixa">{f.pontos}</text>;
              });
            })}
          </g>
        )}

        {/* O ponteiro */}
        {ponteiro !== null && (
          <g filter="url(#sombra-ponteiro)" className="ponteiro">
            <line x1={CX} y1={CY} x2={px} y2={py} stroke="#fff" strokeWidth="6" strokeLinecap="round" />
            <circle cx={kx} cy={ky} r="15" fill="rgba(255,255,255,.92)" stroke="#fff" strokeWidth="2" />
            <circle cx={kx} cy={ky} r="6" fill="#7c3aed" />
          </g>
        )}
        <circle cx={CX} cy={CY} r="14" fill="rgba(255,255,255,.9)" />
      </svg>
      <div className="medidor-rotulos">
        <span>⬅️ {escala.esquerda}</span>
        <span>{escala.direita} ➡️</span>
      </div>
    </div>
  );
}
