import Avatar from '../../../components/Avatar';
import { PAPEIS } from '../logic';
import type { Saida } from '../types';

// 💘🧨 Quem saiu da cidade puxado por outra pessoa.
export default function ForamJunto({ saidas, revelarPapel }: { saidas: Saida[]; revelarPapel: boolean }) {
  return (
    <>
      {saidas.map((s) => (
        <div key={s.nome} className="cartao foi-junto aparecer">
          <Avatar nome={s.nome} tamanho={46} />
          <div>
            <p><strong>{s.nome} foi junto!</strong></p>
            <p className="sutil">{s.como === 'par' ? '💘 Os dois eram um par.' : '🧨 Estava na mira do Pavio curto.'}{revelarPapel && ` ${PAPEIS[s.papel].icone} Era ${PAPEIS[s.papel].nome}.`}</p>
          </div>
        </div>
      ))}
    </>
  );
}
