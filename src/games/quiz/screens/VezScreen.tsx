import { useEffect, useRef, useState } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { tocar, vibrar } from '../../../lib/sons';
import { categoria as dadosCategoria, NIVEIS, TODAS_CATEGORIAS } from '../logic';
import Trilha from '../Trilha';
import type { Nivel, Participante } from '../types';
import { usePainel } from '../../../lib/usePainel';

type Props = {
  participantes: Participante[];
  posicoes: number[];
  trilha: number;
  atual: number;
  quemLe: string;
  categorias: string[];       // as que valem
  sorteada: string;           // onde a roleta vai parar
  aoEscolherNivel: (nivel: Nivel) => void;
};

// A vez: a trilha, a roleta da categoria e a escolha da dificuldade.
export default function VezScreen({ participantes, posicoes, trilha, atual, quemLe, categorias, sorteada, aoEscolherNivel }: Props) {
  const p = participantes[atual];
  const lista = TODAS_CATEGORIAS.filter((c) => categorias.includes(c.id));
  const [girando, setGirando] = useState(false);
  const [parou, setParou] = useState(false);
  const [destaque, setDestaque] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => { vibrar('passar'); return () => timers.current.forEach(clearTimeout); }, []);

  // A roleta: o destaque passa pelas categorias, cada vez mais devagar, e para na sorteada
  function girar() {
    setGirando(true);
    const final = lista.findIndex((c) => c.id === sorteada);
    const passos = lista.length * 2 + ((final - 0 + lista.length) % lista.length);
    let t = 0;
    for (let i = 1; i <= passos; i++) {
      t += 45 + (i / passos) ** 3 * 260;
      timers.current.push(window.setTimeout(() => {
        setDestaque(i % lista.length);
        tocar('tique');
        if (i === passos) {
          setParou(true);
          tocar('revelar');
          vibrar('confirmar');
        } else vibrar('leve');
      }, t));
    }
  }

  const cat = dadosCategoria(sorteada);
  usePainel(parou
    ? { time: p, chamada: 'Categoria', emojis: cat.icone, titulo: cat.nome, texto: 'Fácil, média ou difícil?' }
    : { time: p, emojis: '🎡', titulo: girando ? 'Girando a roleta…' : 'Hora de girar a roleta!', texto: p.individual ? undefined : `${quemLe} lê a pergunta em voz alta` });
  return (
    <div className="tela">
      <Trilha participantes={participantes} posicoes={posicoes} trilha={trilha} destaque={atual} />

      <div className="faixa-time" style={{ background: p.cor }}>
        {p.individual ? <>Vez de {p.nome}</> : <>Vez do Time {p.emoji} {p.nome}</>}
      </div>
      {!p.individual && (
        <p className="sutil" style={{ textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          <Avatar nome={quemLe} tamanho={26} /> {quemLe} lê a pergunta em voz alta
        </p>
      )}

      <div className="roleta" aria-live="polite">
        {lista.map((c, i) => (
          <span key={c.id} className={`roleta-item ${(girando || parou) && i === destaque ? 'ativa' : ''} ${parou && i === destaque ? 'parou' : ''}`}>
            <span className="roleta-icone">{c.icone}</span>
            <small>{c.nome}</small>
          </span>
        ))}
      </div>

      {!girando && <Botao className="empurra" onClick={girar}>🎡 Girar a roleta</Botao>}
      {parou && (
        <div className="aparecer empurra" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ textAlign: 'center', fontSize: '1.2rem' }}>Categoria: <strong>{cat.icone} {cat.nome}</strong>. Qual dificuldade?</p>
          <div className="niveis">
            {(Object.keys(NIVEIS) as Nivel[]).map((n) => (
              <button key={n} className={`nivel nivel-${n}`} onClick={() => { vibrar('confirmar'); aoEscolherNivel(n); }}>
                <span>{NIVEIS[n].icone} {NIVEIS[n].nome}</span>
                <strong>+{NIVEIS[n].casas}</strong>
                <small>{NIVEIS[n].casas === 1 ? 'casa' : 'casas'}</small>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
