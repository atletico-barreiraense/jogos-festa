import { useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { vibrar } from '../../lib/sons';
import Garrafa from './Garrafa';
import { corDe } from './logic';
import type { IdCor } from './types';

type Props = { ordem: IdCor[]; travada?: boolean; aoTrocar: (a: number, b: number) => void };
type Arrasto = { cor: IdCor; x: number; y: number; dx: number; dy: number; andou: boolean };

const LARGA = '(min-width: 700px)';
const ouvirLargura = (avisar: () => void) => {
  const m = window.matchMedia(LARGA);
  m.addEventListener('change', avisar);
  return () => m.removeEventListener('change', avisar);
};

/**
 * As garrafas de quem joga. Troca duas de lugar tocando numa e depois na outra, ou arrastando uma até a outra.
 * Cada garrafa é sempre o mesmo elemento: quando a ordem muda, ela desliza até o lugar novo (transição no CSS).
 */
export default function Prateleira({ ordem, travada = false, aoTrocar }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const [escolhida, setEscolhida] = useState<IdCor | null>(null);
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  const acabouDeArrastar = useRef(false);
  const larga = useSyncExternalStore(ouvirLargura, () => window.matchMedia(LARGA).matches); // cabe tudo numa fileira?
  const colunas = ordem.length > 6 && !larga ? ordem.length / 2 : ordem.length;
  const linhas = ordem.length / colunas;

  function tocarNa(cor: IdCor) {
    if (acabouDeArrastar.current) { acabouDeArrastar.current = false; return; } // o "clique" do fim do arrasto
    if (travada) return;
    if (!escolhida || escolhida === cor) { vibrar('leve'); setEscolhida(escolhida ? null : cor); return; }
    setEscolhida(null);
    aoTrocar(ordem.indexOf(escolhida), ordem.indexOf(cor));
  }

  function pegar(cor: IdCor, e: PointerEvent<HTMLButtonElement>) {
    acabouDeArrastar.current = false;
    if (travada || arrasto || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrasto({ cor, x: e.clientX, y: e.clientY, dx: 0, dy: 0, andou: false });
  }
  function mover(e: PointerEvent) {
    if (!arrasto) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    const andou = arrasto.andou || Math.hypot(dx, dy) > 10;
    if (andou && !arrasto.andou) setEscolhida(null);
    setArrasto({ ...arrasto, dx, dy, andou });
  }
  function soltar(e: PointerEvent) {
    if (!arrasto) return;
    setArrasto(null);
    if (!arrasto.andou || !area.current || travada) return;
    acabouDeArrastar.current = true;
    const r = area.current.getBoundingClientRect();
    const coluna = Math.floor(((e.clientX - r.left) / r.width) * colunas), linha = Math.floor(((e.clientY - r.top) / r.height) * linhas);
    if (coluna < 0 || coluna >= colunas || linha < 0 || linha >= linhas) return; // soltou fora: volta para o lugar
    const de = ordem.indexOf(arrasto.cor), para = linha * colunas + coluna;
    if (de !== para) aoTrocar(de, para);
  }

  const cores = [...ordem].sort(); // ordem fixa na página, para o elemento ser sempre o mesmo
  return (
    <div className={`prateleira linhas-${linhas}`} style={{ aspectRatio: `${colunas * 60} / ${linhas * 172}` }} ref={area} role="group" aria-label="Suas garrafas">
      {ordem.map((_, i) => (
        <span key={i} className="lugar-garrafa" style={{ left: `${((i % colunas) / colunas) * 100}%`, top: `${(Math.floor(i / colunas) / linhas) * 100}%`, width: `${100 / colunas}%`, height: `${100 / linhas}%` }}>{i + 1}</span>
      ))}
      {cores.map((cor) => {
        const i = ordem.indexOf(cor);
        const movendo = arrasto?.cor === cor && arrasto.andou;
        return (
          <button
            key={cor}
            className={`garrafa-botao ${escolhida === cor ? 'escolhida' : ''} ${movendo ? 'arrastando' : ''}`}
            style={{
              left: `${((i % colunas) / colunas) * 100}%`, top: `${(Math.floor(i / colunas) / linhas) * 100}%`, width: `${100 / colunas}%`, height: `${100 / linhas}%`,
              transform: movendo ? `translate(${arrasto.dx}px, ${arrasto.dy}px) scale(1.12)` : undefined,
            }}
            aria-label={`${corDe(cor).nome}, lugar ${i + 1}`}
            aria-pressed={escolhida === cor}
            data-cor={cor}
            onClick={() => tocarNa(cor)}
            onPointerDown={(e) => pegar(cor, e)}
            onPointerMove={mover}
            onPointerUp={soltar}
            onPointerCancel={() => setArrasto(null)}
          >
            <Garrafa cor={cor} />
          </button>
        );
      })}
    </div>
  );
}
