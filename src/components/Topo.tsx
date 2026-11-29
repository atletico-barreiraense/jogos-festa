import type { ReactNode } from 'react';

// Barra do topo: botão de voltar (opcional), título e uma ação à direita (opcional).
type Props = {
  titulo: string;
  aoVoltar?: () => void;
  direita?: ReactNode;
};

export default function Topo({ titulo, aoVoltar, direita }: Props) {
  return (
    <header className="topo">
      {aoVoltar ? (
        <button className="botao-redondo" onClick={aoVoltar} aria-label="Voltar">←</button>
      ) : (
        <span style={{ width: 52, flex: 'none' }} />
      )}
      <h2 style={{ marginRight: 0 }}>{titulo}</h2>
      {direita ?? <span style={{ width: 52, flex: 'none' }} />}
    </header>
  );
}
