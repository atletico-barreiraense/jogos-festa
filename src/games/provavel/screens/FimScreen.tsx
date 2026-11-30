import { useEffect } from 'react';
import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import Confete from '../../../components/Confete';
import { tocar, vibrar } from '../../../lib/sons';
import { ranking } from '../logic';
import type { Titulos } from '../types';

type Props = {
  jogadores: string[];
  titulos: Titulos;
  aoJogarDeNovo: () => void;
  aoSair: () => void;
};

// 👑 Fim: o mais provável da noite e os títulos de cada um.
export default function FimScreen({ jogadores, titulos, aoJogarDeNovo, aoSair }: Props) {
  useEffect(() => {
    tocar('vitoria');
    const id = setTimeout(() => vibrar('vitoria'), 300);
    return () => clearTimeout(id);
  }, []);

  const ordem = ranking(jogadores, titulos);
  const maior = titulos[ordem[0]]?.length ?? 0;
  const campeoes = ordem.filter((j) => (titulos[j]?.length ?? 0) === maior && maior > 0);

  return (
    <div className="tela">
      {campeoes.length > 0 && <Confete />}
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <div className="emoji-grande aparecer">👑</div>
        <p>O mais provável da noite…</p>
        <div style={{ display: 'flex', gap: 10 }}>{campeoes.map((c) => <Avatar key={c} nome={c} tamanho={80} />)}</div>
        <h1 className="aparecer">{campeoes.length === 0 ? 'Ninguém!' : campeoes.join(' e ')}</h1>
        {maior > 0 && <p className="sutil">{maior} {maior === 1 ? 'título' : 'títulos'}</p>}
      </div>

      <h2>🏅 Títulos de cada um</h2>
      <ul className="lista">
        {ordem.map((j) => (
          <li key={j} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 6, padding: '12px 14px' }}>
            <div className="nome-avatar" style={{ gap: 8 }}>
              <Avatar nome={j} tamanho={34} />
              <span style={{ flex: 1 }}>{j}</span>
              <span className="pontos">{titulos[j]?.length ?? 0}</span>
            </div>
            {(titulos[j] ?? []).map((t) => (
              <small key={t} style={{ fontWeight: 400, opacity: 0.9 }}>• …{t}</small>
            ))}
          </li>
        ))}
      </ul>

      <div className="empurra" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Botao cor="verde" onClick={aoJogarDeNovo}>🔁 Jogar de novo</Botao>
        <Botao cor="fantasma" onClick={aoSair}>⚙️ Mudar configurações</Botao>
      </div>
    </div>
  );
}
