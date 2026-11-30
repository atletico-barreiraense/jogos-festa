// Confere se as listas de palavras estão bem formadas.
import { describe, expect, it } from 'vitest';
import { CATEGORIAS, PARECIDAS } from '.';

// "Pão de Queijo" -> "pao de queijo": sem acento e minúsculo, para comparar
const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

describe.each(CATEGORIAS)('categoria $nome', (categoria) => {
  it('tem pelo menos 30 palavras', () => {
    expect(categoria.palavras.length).toBeGreaterThanOrEqual(30);
  });

  it('não repete palavras', () => {
    const nomes = categoria.palavras.map((p) => normalizar(p.palavra));
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('toda palavra tem uma dica que não entrega a própria palavra', () => {
    for (const { palavra, dica } of categoria.palavras) {
      expect(dica.trim(), `dica de "${palavra}"`).not.toBe('');
      for (const parte of normalizar(palavra).split(/[\s-]+/).filter((p) => p.length > 3)) {
        expect(normalizar(dica), `dica de "${palavra}"`).not.toContain(parte);
      }
    }
  });
});

describe.each(CATEGORIAS)('pares parecidos de $nome', (categoria) => {
  const pares = PARECIDAS[categoria.id] ?? [];

  it('tem pelo menos 15 pares', () => {
    expect(pares.length).toBeGreaterThanOrEqual(15);
  });

  it('cada par tem duas palavras diferentes e nenhuma palavra se repete', () => {
    const todas = pares.flat().map(normalizar);
    for (const [a, b] of pares) expect(normalizar(a)).not.toBe(normalizar(b));
    expect(new Set(todas).size).toBe(todas.length);
  });
});
