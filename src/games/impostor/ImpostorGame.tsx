import Topo from '../../components/Topo';
import type { PropsDoJogo } from '../tipos';

// Provisório: o jogo completo chega nas próximas etapas.
export default function ImpostorGame({ aoSair }: PropsDoJogo) {
  return (
    <div className="tela">
      <Topo titulo="🕵️ Impostor" aoVoltar={aoSair} />
      <p className="cartao">Em construção…</p>
    </div>
  );
}
