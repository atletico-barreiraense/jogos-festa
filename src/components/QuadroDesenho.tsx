// ============================================================
// Quadro de desenho com o dedo (ou mouse).
// Guarda cada traço como uma lista de pontos de 0 a 1 (proporção do quadro):
// assim o desenho continua certo se a tela mudar de tamanho, e dá para desfazer.
// O "pai" pega a imagem pronta com ref.current.exportar().
// ============================================================
import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type PointerEvent } from 'react';
import { vibrar } from '../lib/sons';

export type Traco = { cor: string; largura: number; pontos: [number, number][] };

export type QuadroDesenhoRef = {
  /** O desenho como imagem (para guardar e mostrar depois). */
  exportar: () => string;
  /** Todos os traços (os de antes + os desta vez). */
  tracos: () => Traco[];
};

/** Desenho feito a várias mãos: cada um faz poucos traços na própria cor, por cima dos traços dos outros. */
export type Turno = { iniciais: Traco[]; cor: string; limite: number };

type Props = {
  aoMudar?: (tracos: number) => void; // avisa quantos traços tem (ex.: para liberar o botão "Pronto")
  desativado?: boolean;
  turno?: Turno;
};

export const CORES_TINTA = ['#1c1336', '#e11d48', '#f97316', '#fbbf24', '#10b981', '#06b6d4', '#7c3aed', '#8d6e63'];
const LARGURAS = [{ nome: 'Fino', valor: 0.008 }, { nome: 'Médio', valor: 0.018 }, { nome: 'Grosso', valor: 0.04 }];
const BORRACHA = '#ffffff';
const FUNDO = '#ffffff';
const TAMANHO_IMAGEM = 600;

/** Desenha um traço suave (curvas passando pelo meio dos pontos). */
function desenharTraco(ctx: CanvasRenderingContext2D, t: Traco, lado: number) {
  const pts = t.pontos;
  if (!pts.length) return;
  ctx.strokeStyle = t.cor;
  ctx.fillStyle = t.cor;
  ctx.lineWidth = t.largura * lado;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (pts.length === 1) {
    ctx.beginPath();
    ctx.arc(pts[0][0] * lado, pts[0][1] * lado, (t.largura * lado) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0][0] * lado, pts[0][1] * lado);
  for (let i = 1; i < pts.length - 1; i++) {
    const meioX = ((pts[i][0] + pts[i + 1][0]) / 2) * lado;
    const meioY = ((pts[i][1] + pts[i + 1][1]) / 2) * lado;
    ctx.quadraticCurveTo(pts[i][0] * lado, pts[i][1] * lado, meioX, meioY);
  }
  const ultimo = pts[pts.length - 1];
  ctx.lineTo(ultimo[0] * lado, ultimo[1] * lado);
  ctx.stroke();
}

function redesenhar(canvas: HTMLCanvasElement, tracos: Traco[], lado: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = FUNDO;
  ctx.fillRect(0, 0, lado, lado);
  for (const t of tracos) desenharTraco(ctx, t, lado);
}

/** Uma imagem pronta a partir dos traços (para mostrar um desenho terminado). */
export function imagemDosTracos(lista: Traco[], tamanho = TAMANHO_IMAGEM): string {
  const c = document.createElement('canvas');
  c.width = tamanho;
  c.height = tamanho;
  redesenhar(c, lista, tamanho);
  return c.toDataURL('image/png');
}

const QuadroDesenho = forwardRef<QuadroDesenhoRef, Props>(function QuadroDesenho({ aoMudar, desativado = false, turno }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const base = turno?.iniciais.length ?? 0;            // traços dos outros (não dá para desfazer)
  const tracos = useRef<Traco[]>(turno?.iniciais ?? []);
  const atual = useRef<Traco | null>(null);
  const dedo = useRef<number | null>(null);            // só um dedo desenha por vez (a palma da mão não atrapalha)
  const [cor, setCor] = useState(CORES_TINTA[0]);
  const [largura, setLargura] = useState(LARGURAS[1].valor);
  const [borracha, setBorracha] = useState(false);
  const [total, setTotal] = useState(0);

  // Ajusta a resolução do quadro ao tamanho na tela (nítido em telas de alta densidade)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ajustar = () => {
      const lado = canvas.clientWidth * (window.devicePixelRatio || 1);
      canvas.width = lado;
      canvas.height = lado;
      redesenhar(canvas, tracos.current, lado);
    };
    ajustar();
    const observador = new ResizeObserver(ajustar);
    observador.observe(canvas);
    return () => observador.disconnect();
  }, []);

  useImperativeHandle(ref, () => ({
    exportar() {
      const c = document.createElement('canvas');
      c.width = TAMANHO_IMAGEM;
      c.height = TAMANHO_IMAGEM;
      redesenhar(c, tracos.current, TAMANHO_IMAGEM);
      return c.toDataURL('image/jpeg', 0.82);
    },
    tracos: () => tracos.current,
  }));

  function mudou() {
    const meus = tracos.current.length - base;
    setTotal(meus);
    aoMudar?.(meus);
  }

  /** Posição do dedo no quadro, de 0 a 1. */
  function ponto(e: PointerEvent<HTMLCanvasElement>): [number, number] {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    return [x, y];
  }

  function comecar(e: PointerEvent<HTMLCanvasElement>) {
    if (desativado || atual.current) return;
    if (turno && tracos.current.length - base >= turno.limite) { vibrar('errou'); return; }
    e.currentTarget.setPointerCapture(e.pointerId);
    dedo.current = e.pointerId;
    atual.current = turno
      ? { cor: turno.cor, largura: LARGURAS[1].valor, pontos: [ponto(e)] }
      : { cor: borracha ? BORRACHA : cor, largura: borracha ? Math.max(largura, 0.05) : largura, pontos: [ponto(e)] };
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (ctx) desenharTraco(ctx, atual.current, canvas.width);
  }

  function mover(e: PointerEvent<HTMLCanvasElement>) {
    const t = atual.current;
    if (!t || e.pointerId !== dedo.current) return;
    // Movimentos rápidos chegam juntos: aproveita todos os pontos (traço mais liso)
    const eventos = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    const r = e.currentTarget.getBoundingClientRect();
    for (const ev of eventos.length ? eventos : [e.nativeEvent]) {
      t.pontos.push([
        Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)),
        Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)),
      ]);
    }
    // Redesenha o traço atual por cima (rápido o bastante e fica liso)
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const lado = canvas.width;
    const n = t.pontos.length;
    const parte: Traco = { ...t, pontos: t.pontos.slice(Math.max(0, n - 4)) };
    desenharTraco(ctx, parte, lado);
  }

  function terminar(e: PointerEvent<HTMLCanvasElement>) {
    const t = atual.current;
    if (!t || e.pointerId !== dedo.current) return;
    atual.current = null;
    tracos.current = [...tracos.current, t];
    redesenhar(canvasRef.current!, tracos.current, canvasRef.current!.width);
    mudou();
  }

  function desfazer() {
    if (tracos.current.length <= base) return;
    tracos.current = tracos.current.slice(0, -1);
    redesenhar(canvasRef.current!, tracos.current, canvasRef.current!.width);
    vibrar('leve');
    mudou();
  }

  function limpar() {
    atual.current = null;
    tracos.current = [];
    redesenhar(canvasRef.current!, tracos.current, canvasRef.current!.width);
    vibrar('toque');
    mudou();
  }

  return (
    <div className="quadro-desenho">
      <canvas
        ref={canvasRef}
        className="quadro-tela"
        role="img"
        aria-label="Quadro de desenho"
        onPointerDown={comecar}
        onPointerMove={mover}
        onPointerUp={terminar}
        onPointerCancel={terminar}
        onLostPointerCapture={terminar}
        onContextMenu={(e) => e.preventDefault()}
      />
      {turno ? (
        <div className="opcoes ferramentas-linha">
          <span className="tinta-turno" style={{ background: turno.cor }} aria-label="Sua cor" />
          <span className="sutil" style={{ flex: 1, alignSelf: 'center' }}>
            {total >= turno.limite ? 'Pronto! Pode passar.' : `Faça ${turno.limite === 1 ? 'um traço' : `${turno.limite} traços`} na sua cor`}
          </span>
          <button className="opcao" aria-label="Desfazer" disabled={total === 0} onClick={desfazer}>↩️</button>
        </div>
      ) : (
      <div className="ferramentas">
        <div className="tintas">
          {CORES_TINTA.map((c) => (
            <button
              key={c}
              className={`tinta ${!borracha && cor === c ? 'ativa' : ''}`}
              style={{ background: c }}
              aria-label={`Cor ${c}`}
              onClick={() => { setCor(c); setBorracha(false); vibrar('leve'); }}
            />
          ))}
        </div>
        <div className="opcoes ferramentas-linha">
          {LARGURAS.map((l) => (
            <button
              key={l.nome}
              className={`opcao pincel ${largura === l.valor ? 'ativa' : ''}`}
              aria-label={`Pincel ${l.nome}`}
              onClick={() => { setLargura(l.valor); vibrar('leve'); }}
            >
              <i style={{ width: 6 + l.valor * 300, height: 6 + l.valor * 300 }} />
            </button>
          ))}
          <button className={`opcao ${borracha ? 'ativa' : ''}`} aria-label="Borracha" onClick={() => { setBorracha(!borracha); vibrar('leve'); }}>🧽</button>
          <button className="opcao" aria-label="Desfazer" disabled={total === 0} onClick={desfazer}>↩️</button>
          <button className="opcao" aria-label="Limpar tudo" disabled={total === 0} onClick={limpar}>🗑️</button>
        </div>
      </div>
      )}
    </div>
  );
});

export default QuadroDesenho;
