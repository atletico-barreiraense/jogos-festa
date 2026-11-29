import type { ReactNode } from 'react';

// Janela que aparece por cima da tela (ex.: menu de pausa).
// Tocar no fundo escuro fecha a janela.
type Props = { titulo: string; aoFechar: () => void; children: ReactNode };

export default function Janela({ titulo, aoFechar, children }: Props) {
  return (
    <div className="sobreposicao" onClick={aoFechar} role="dialog" aria-modal aria-label={titulo}>
      <div className="janela" onClick={(e) => e.stopPropagation()}>
        <h2>{titulo}</h2>
        {children}
      </div>
    </div>
  );
}
