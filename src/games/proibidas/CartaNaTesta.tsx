import type { CartaProibida } from './types';

// A carta vista pelos amigos: a palavra grande e as 4 proibidas (todo mundo vê, então todo mundo fiscaliza).
export default function CartaNaTesta({ carta }: { carta: CartaProibida }) {
  return (
    <>
      <p className="testa-palavra testa-palavra-menor">{carta.palavra}</p>
      <div className="testa-proibidas">
        {carta.proibidas.map((p) => <span key={p}>🚫 {p}</span>)}
      </div>
    </>
  );
}
