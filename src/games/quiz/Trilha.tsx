// A trilha: uma pista para cada participante, com a peça andando até a chegada.
import Avatar from '../../components/Avatar';
import type { Participante } from './types';

type Props = { participantes: Participante[]; posicoes: number[]; trilha: number; destaque?: number };

export default function Trilha({ participantes, posicoes, trilha, destaque }: Props) {
  return (
    <div className="trilha" role="list" aria-label="Trilha até a chegada">
      {participantes.map((p, i) => {
        const pos = posicoes[i] ?? 0;
        return (
          <div key={p.nome} role="listitem" className={`pista ${i === destaque ? 'na-vez' : ''}`} aria-label={`${p.nome}: casa ${pos} de ${trilha}`}>
            <span className="pista-nome" style={{ color: p.individual ? undefined : p.cor }}>{p.individual ? p.nome : `${p.emoji} ${p.nome}`}</span>
            <div className="pista-casas" style={{ ['--casas' as string]: trilha }}>
              {Array.from({ length: trilha }, (_, c) => (
                <i key={c} className={c < pos ? 'andou' : ''} style={c < pos ? { background: p.cor } : undefined} />
              ))}
              <span className="pista-chegada" aria-hidden>🏁</span>
              <span className="peca" style={{ left: `calc(${(pos / trilha) * 100}% - ${pos === 0 ? 0 : 14}px)`, borderColor: p.cor }}>
                {p.individual ? <Avatar nome={p.nome} tamanho={26} /> : p.emoji}
              </span>
            </div>
            <span className="pista-pontos numero">{pos}</span>
          </div>
        );
      })}
    </div>
  );
}
