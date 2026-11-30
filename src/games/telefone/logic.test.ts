import { describe, expect, it } from 'vitest';
import { FRASES, limparFrase, MAX_LETRAS, oQueFazer, ordemDaCorrente, sortearFrase } from './logic';

const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];

describe('a corrente', () => {
  it('passa por todo mundo uma vez, começando com uma pessoa diferente a cada rodada', () => {
    expect(ordemDaCorrente(J, 0)).toEqual(J);
    expect(ordemDaCorrente(J, 1)).toEqual(['Bia', 'Caio', 'Duda', 'Edu', 'Ana']);
    expect(ordemDaCorrente(J, 2)[0]).toBe('Caio');
    expect(ordemDaCorrente(J, 5)).toEqual(J); // dá a volta
    for (let r = 0; r < 4; r++) expect([...ordemDaCorrente(J, r)].sort()).toEqual([...J].sort());
  });

  it('escreve, desenha, adivinha, desenha, adivinha…', () => {
    expect([0, 1, 2, 3, 4, 5].map(oQueFazer)).toEqual(['escrever', 'desenhar', 'adivinhar', 'desenhar', 'adivinhar', 'desenhar']);
  });
});

describe('frases', () => {
  it('arruma o texto e corta em 60 letras', () => {
    expect(limparFrase('  um   gato  de skate ')).toBe('um gato de skate');
    expect(limparFrase('a'.repeat(100))).toHaveLength(MAX_LETRAS);
  });

  it('sorteia frases que ainda não saíram; quando acabam, recomeça', () => {
    expect(FRASES.length).toBeGreaterThanOrEqual(80);
    expect(new Set(FRASES).size).toBe(FRASES.length);
    const lista = ['a', 'b', 'c'];
    for (let i = 0; i < 20; i++) expect(sortearFrase(['a', 'b'], lista)).toBe('c');
    expect(lista).toContain(sortearFrase(['a', 'b', 'c'], lista));
  });
});
