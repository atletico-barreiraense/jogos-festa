import PassarCelular from '../../../components/PassarCelular';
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
    <PassarCelular
      nome={comecaCom}
      contexto={`🥔 Rodada ${rodada}`}
      titulo={modo === 'mao' ? '📱 Passe o celular para' : '👉 Quem começa é'}
      dica={null}
      textoBotao="🥔 Começar rodada"
      aoConfirmar={aoComecar}
    >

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
    </PassarCelular>
  );
}
