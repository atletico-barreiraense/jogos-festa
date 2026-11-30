import type { Time } from '../../../lib/times';
import type { PontosTimes } from '../types';

// Placar dos times, lado a lado.
export default function PlacarTimes({ times, pontos }: { times: Time[]; pontos: PontosTimes }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${times.length}, 1fr)`, gap: 8, width: '100%' }}>
      {times.map((t, i) => (
        <div key={t.nome} className="cartao" style={{ textAlign: 'center', padding: 10, borderBottom: `5px solid ${t.cor}` }}>
          <p className="sutil" style={{ fontSize: '.85rem' }}>{t.emoji} {t.nome}</p>
          <p style={{ fontSize: '1.8rem', fontWeight: 800 }}>{pontos[i] ?? 0}</p>
        </div>
      ))}
    </div>
  );
}
