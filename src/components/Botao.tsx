import type { ButtonHTMLAttributes } from 'react';

// Botão grande e colorido. "cor" escolhe uma das cores do global.css.
type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  cor?: 'amarelo' | 'verde' | 'laranja' | 'vermelho' | 'branco' | 'fantasma';
};

export default function Botao({ cor = 'amarelo', className = '', ...resto }: Props) {
  return <button className={`botao ${cor} ${className}`} {...resto} />;
}
