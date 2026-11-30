import { describe, expect, it } from 'vitest';
import { CARTAS, CONFIG_PADRAO_PROIBIDAS, montarBaralhoProibidas, pontosDaVez } from './logic';
import type { JogadaProibida } from './types';

const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

describe('cartas do Palavras proibidas', () => {
  it('tem pelo menos 100 cartas, sem repetir a palavra', () => {
    expect(CARTAS.length).toBeGreaterThanOrEqual(100);
    const nomes = CARTAS.map((c) => normalizar(c.palavra));
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('toda carta tem 4 proibidas diferentes, e nenhuma é a própria palavra', () => {
    for (const c of CARTAS) {
      expect(c.proibidas, c.palavra).toHaveLength(4);
      const proibidas = c.proibidas.map(normalizar);
      expect(new Set(proibidas).size, c.palavra).toBe(4);
      expect(proibidas, c.palavra).not.toContain(normalizar(c.palavra));
    }
  });
});

describe('regras', () => {
  const carta = CARTAS[0];
  const jogadas: JogadaProibida[] = [
    { carta, resultado: 'acertou' },
    { carta, resultado: 'acertou' },
    { carta, resultado: 'proibida' },
    { carta, resultado: 'pulou' },
    { carta, resultado: 'tempo' },
  ];

  it('acertou +1, proibida −1, pular de graça (padrão)', () => {
    expect(pontosDaVez(jogadas, CONFIG_PADRAO_PROIBIDAS)).toBe(1);
  });

  it('com "pular custa 1 ponto"', () => {
    expect(pontosDaVez(jogadas, { ...CONFIG_PADRAO_PROIBIDAS, pularCusta: true })).toBe(0);
  });

  it('baralho: usadas vão para o fim', () => {
    const usadas = CARTAS.slice(0, 3).map((c) => c.palavra);
    expect(montarBaralhoProibidas(usadas).slice(-3).map((c) => c.palavra).sort()).toEqual([...usadas].sort());
  });
});
