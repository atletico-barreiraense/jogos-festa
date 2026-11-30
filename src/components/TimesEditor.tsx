import Avatar from './Avatar';
import { maxTimes, moverParaProximoTime, MIN_POR_TIME, sortearTimes, timesValidos, type Time } from '../lib/times';

type Props = {
  jogadores: string[];
  times: Time[];
  aoMudar: (times: Time[]) => void;
};

// Editor de times: quantos times, sortear de novo e tocar no jogador para trocar de time.
export default function TimesEditor({ jogadores, times, aoMudar }: Props) {
  const maximo = maxTimes(jogadores.length);
  const quantos = times.length;

  return (
    <section className="cartao">
      <span className="rotulo">👥 Times</span>

      <div className="contador" style={{ marginBottom: 12 }}>
        <button onClick={() => aoMudar(sortearTimes(jogadores, quantos - 1))} disabled={quantos <= 2} aria-label="Menos times">−</button>
        <span style={{ fontSize: '1.4rem' }}>{quantos} times</span>
        <button onClick={() => aoMudar(sortearTimes(jogadores, quantos + 1))} disabled={quantos >= maximo} aria-label="Mais times">+</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {times.map((t) => (
          <div key={t.nome} className="cartao-time" style={{ borderColor: t.cor }}>
            <strong style={{ color: t.cor }}>{t.emoji} Time {t.nome}</strong>
            <div className="chips-time">
              {t.jogadores.map((j) => (
                <button key={j} className="chip-jogador" onClick={() => aoMudar(moverParaProximoTime(times, j))} aria-label={`Trocar ${j} de time`}>
                  <Avatar nome={j} tamanho={26} /> {j}
                </button>
              ))}
              {t.jogadores.length === 0 && <span className="sutil">ninguém</span>}
            </div>
          </div>
        ))}
      </div>

      <p className="sutil" style={{ marginTop: 8 }}>Toque em alguém para trocar de time.</p>
      {!timesValidos(times) && <p className="aviso" style={{ marginTop: 8 }}>⚠️ Cada time precisa de pelo menos {MIN_POR_TIME} pessoas.</p>}

      <button className="opcao" style={{ width: '100%', marginTop: 10 }} onClick={() => aoMudar(sortearTimes(jogadores, quantos))}>
        🎲 Sortear times de novo
      </button>
    </section>
  );
}
