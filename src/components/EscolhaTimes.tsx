import TimesEditor from './TimesEditor';
import type { Time } from '../lib/times';

type Props = {
  jogadores: string[];
  times: Time[];                 // vazio = gente de menos para times
  modo: 'cada' | 'times';
  aoMudarModo: (modo: 'cada' | 'times') => void;
  aoMudarTimes: (times: Time[]) => void;
  textoCada: string;
  textoTimes: string;
};

// "Quem joga": cada um por si (o normal) ou em times. Os times só aparecem se alguém escolher.
export default function EscolhaTimes({ jogadores, times, modo, aoMudarModo, aoMudarTimes, textoCada, textoTimes }: Props) {
  const podeTimes = times.length >= 2;
  const emTimes = podeTimes && modo === 'times';
  return (
    <>
      <section className="cartao">
        <span className="rotulo">👥 Quem joga</span>
        <div className="escolhas">
          <button className={`escolha ${!emTimes ? 'ativa' : ''}`} aria-pressed={!emTimes} onClick={() => aoMudarModo('cada')}>
            <span className="escolha-icone">🙋</span>
            <strong>Cada um por si</strong>
            <small>{textoCada}</small>
          </button>
          <button className={`escolha ${emTimes ? 'ativa' : ''}`} aria-pressed={emTimes} disabled={!podeTimes} style={!podeTimes ? { opacity: 0.5 } : undefined} onClick={() => aoMudarModo('times')}>
            <span className="escolha-icone">⚔️</span>
            <strong>Em times</strong>
            <small>{podeTimes ? textoTimes : 'Precisa de 4 pessoas ou mais.'}</small>
          </button>
        </div>
      </section>
      {emTimes && <TimesEditor jogadores={jogadores} times={times} aoMudar={aoMudarTimes} />}
    </>
  );
}
