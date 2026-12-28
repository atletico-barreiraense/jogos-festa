import type { Acontecimento } from '../acontecimentos';

// 🎴 A surpresa do dia.
export default function CartaoAcontecimento({ de }: { de: Acontecimento }) {
  return (
    <div className="cartao acontecimento aparecer">
      <span className="acontecimento-icone">{de.icone}</span>
      <div>
        <p className="sutil">🎴 Acontecimento do dia</p>
        <p><strong>{de.titulo}</strong></p>
        <p>{de.texto}</p>
      </div>
    </div>
  );
}
