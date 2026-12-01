import { describe, expect, it } from 'vitest';
import {
  CATEGORIAS, CONFIG_PADRAO_STOP, LETRAS_COMUNS, LETRAS_DIFICEIS, perderVida, proximoVivo, sortearCategoria, sortearLetra,
  tempoDaLetra, vencedor, vivos,
} from './logic';

describe('letras e categorias', () => {
  it('sem letras difíceis, só as comuns; nunca K, W, X ou Y; nunca a mesma letra seguida', () => {
    for (let i = 0; i < 100; i++) {
      const l = sortearLetra(CONFIG_PADRAO_STOP, 'M');
      expect(LETRAS_COMUNS).toContain(l);
      expect(l).not.toBe('M');
    }
    const todas = new Set(Array.from({ length: 400 }, () => sortearLetra({ ...CONFIG_PADRAO_STOP, dificeis: true }, null)));
    for (const d of LETRAS_DIFICEIS) expect(todas).toContain(d);
    for (const proibida of ['K', 'W', 'X', 'Y']) expect(todas).not.toContain(proibida);
  });

  it('tem pelo menos 60 categorias diferentes e não repete na mesma letra', () => {
    expect(CATEGORIAS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(CATEGORIAS.map((c) => c.nome)).size).toBe(CATEGORIAS.length);
    const usadas = CATEGORIAS.slice(1).map((c) => c.nome);
    for (let i = 0; i < 10; i++) expect(sortearCategoria(usadas).nome).toBe(CATEGORIAS[0].nome);
  });

  it('"fica mais rápido": cada letra tira 1 segundo, até o mínimo de 3', () => {
    const config = { ...CONFIG_PADRAO_STOP, tempo: 8, acelerar: true };
    expect([0, 1, 4, 5, 10].map((n) => tempoDaLetra(config, n))).toEqual([8, 7, 4, 3, 3]);
    expect(tempoDaLetra({ ...config, acelerar: false }, 10)).toBe(8);
  });
});

describe('vidas e vez', () => {
  const J = ['Ana', 'Bia', 'Caio', 'Duda'];
  it('a vez pula quem já saiu e dá a volta na roda', () => {
    const vidas = { Ana: 2, Bia: 0, Caio: 1, Duda: 0 };
    expect(proximoVivo(J, vidas, 'Ana')).toBe('Caio');
    expect(proximoVivo(J, vidas, 'Caio')).toBe('Ana');
    expect(vivos(J, vidas)).toEqual(['Ana', 'Caio']);
  });

  it('perder todas as vidas tira do jogo; o último que sobrar vence', () => {
    let vidas: Record<string, number> = { Ana: 1, Bia: 1, Caio: 2, Duda: 0 };
    vidas = perderVida(vidas, 'Ana');
    expect(vidas.Ana).toBe(0);
    expect(vencedor(J, vidas)).toBeNull();
    vidas = perderVida(vidas, 'Bia');
    expect(vencedor(J, vidas)).toBe('Caio');
    expect(perderVida(vidas, 'Duda').Duda).toBe(0); // nunca fica negativo
  });
});
