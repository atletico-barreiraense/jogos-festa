import type { ReactNode } from 'react';
import Botao from './Botao';
import Avatar from './Avatar';
import { useNaTv } from './AbrirJogo';

// ============================================================
// A tela "Passe o celular para…", igual em todas as brincadeiras:
// quem vai pegar o celular (avatar num anel colorido), um aviso e o botão.
// ============================================================
type Props = {
  nome: string;
  textoBotao: ReactNode;
  aoConfirmar: () => void;
  titulo?: ReactNode;          // padrão: "📱 Passe o celular para" (na TV, "É a vez de")
  contexto?: ReactNode;        // linha pequena no topo (ex.: "Rodada 1 de 3")
  antes?: ReactNode;           // acima do título (placar, faixa do time…)
  children?: ReactNode;        // abaixo do nome (o que a pessoa vai fazer)
  dica?: ReactNode | null;     // linha pequena no fim (null = nenhuma)
};

export default function PassarCelular({
  nome, textoBotao, aoConfirmar, titulo, contexto, antes, children,
  dica = 'Os outros: nada de espiar! 🙈',
}: Props) {
  const naTv = useNaTv();
  return (
    <div className="tela tela-centro passar-celular">
      {contexto && <p className="sutil">{contexto}</p>}
      {antes}
      <p className="passar-titulo">{titulo ?? (naTv ? '👉 É a vez de' : '📱 Passe o celular para')}</p>
      <div className="passar-pessoa aparecer">
        <span className="passar-anel"><span><Avatar nome={nome} tamanho={92} /></span></span>
        <p className="gigante">{nome}</p>
      </div>
      {children}
      {dica && <p className="sutil">{dica}</p>}
      <Botao cor="verde" className="empurra" onClick={aoConfirmar}>{textoBotao}</Botao>
    </div>
  );
}
