// Funções de sorteio usadas pelos jogos.

/** Devolve uma cópia da lista embaralhada (algoritmo de Fisher-Yates). */
export function embaralhar<T>(lista: readonly T[]): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Escolhe um item qualquer da lista. */
export function sortearUm<T>(lista: readonly T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}
