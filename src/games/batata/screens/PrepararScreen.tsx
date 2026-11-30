import Botao from '../../../components/Botao';
import Avatar from '../../../components/Avatar';
import { vivos } from '../logic';
import type { ModoBatata, Vidas } from '../types';

type Props = {
  rodada: number;
  jogadores: string[];
  vidas: Vidas;
  comecaCom: string;
  modo: ModoBatata;
  aoComecar: () => void;
};

// Antes de cada rodada: quem começa e as vidas de todos.
export default function PrepararScreen({ rodada, jogadores, vidas, comecaCom, modo, aoComecar }: Props) {
  const restantes = vivos(jogadores, vidas);
  return (
    <div className="tela tela-centro">
      <p className="sutil">Rodada {rodada}</p>
      <div className="emoji-grande balancar">🥔</div>
      <p style={{ fontSize: '1.2rem' }}>{modo === 'mao' ? 'Entregue o celular para' : 'Quem começa é'}</p>
      <div className="nome-avatar" style={{ justifyContent: 'center' }}>
        <Avatar nome={comecaCom} tamanho={56} />
        <span className="gigante">{comecaCom}</span>
      </div>

      <div className="cartao" style={{ textAlign: 'left' }}>
        <span className="rotulo">Ainda no jogo</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px' }}>
          {restantes.map((j) => (
            <span key={j} className="nome-avatar" style={{ gap: 6 }}>
              <Avatar nome={j} tamanho={28} /> {j} <small>{'❤️'.repeat(vidas[j])}</small>
            </span>
          ))}
        </div>
      </div>

      {modo === 'mao' && <p className="aviso">🤲 Passe sempre na mão. Celular jogado = batata explode!</p>}
      <Botao cor="verde" className="empurra" onClick={aoComecar}>🥔 Começar rodada</Botao>
    </div>
  );
}
