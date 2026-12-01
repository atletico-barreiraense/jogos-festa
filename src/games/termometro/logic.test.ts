import { describe, expect, it } from 'vitest';
import {
  anguloDe, avaliacao, CONFIG_PADRAO_TERMOMETRO, ESCALAS, pontuar, quemDaDica, sortearAlvo, sortearEscala, totalDeVezes, valorDoPonto,
} from './logic';
import type { Time } from '../../lib/times';

describe('pontos', () => {
  it('quanto mais perto do alvo, mais pontos', () => {
    expect(pontuar(50, 50)).toBe(4);
    expect(pontuar(50, 54)).toBe(4);
    expect(pontuar(50, 45)).toBe(3);
    expect(pontuar(50, 60)).toBe(3);
    expect(pontuar(50, 66)).toBe(2);
    expect(pontuar(50, 67)).toBe(0);
    expect(pontuar(10, 90)).toBe(0);
  });

  it('o alvo nunca fica colado nas pontas', () => {
    expect(sortearAlvo(() => 0)).toBe(6);
    expect(sortearAlvo(() => 0.9999)).toBe(94);
  });

  it('avaliação pela porcentagem de pontos', () => {
    expect(avaliacao(32, 8).titulo).toMatch(/Sintonia total/);
    expect(avaliacao(0, 8).titulo).toMatch(/frequência diferente/);
  });
});

describe('escalas e vez', () => {
  it('tem muitas escalas diferentes e sorteia as que não saíram', () => {
    expect(ESCALAS.length).toBeGreaterThanOrEqual(120);
    const lista = [{ esquerda: 'a', direita: 'b' }, { esquerda: 'c', direita: 'd' }];
    for (let i = 0; i < 10; i++) expect(sortearEscala(['a|b'], lista)).toEqual(lista[1]);
    for (let i = 0; i < 10; i++) expect(sortearEscala([], lista, lista[0])).toEqual(lista[1]); // trocar escala
  });

  it('todos juntos: a dica passa por todo mundo', () => {
    const J = ['Ana', 'Bia', 'Caio'];
    expect([0, 1, 2, 3].map((v) => quemDaDica(CONFIG_PADRAO_TERMOMETRO, J, [], v).pessoa)).toEqual(['Ana', 'Bia', 'Caio', 'Ana']);
  });

  it('times: os times se alternam e todos jogam o mesmo tanto', () => {
    const times = [
      { nome: 'A', emoji: '', cor: '', jogadores: ['Ana', 'Bia'] },
      { nome: 'B', emoji: '', cor: '', jogadores: ['Caio', 'Duda', 'Edu'] },
    ] as Time[];
    const config = { ...CONFIG_PADRAO_TERMOMETRO, modo: 'times' as const, rodadas: 9 };
    expect(totalDeVezes(config, 3)).toBe(9);
    expect(totalDeVezes(config, 2)).toBe(10);
    expect([0, 1, 2, 3].map((v) => quemDaDica(config, [], times, v))).toEqual([
      { pessoa: 'Ana', indiceTime: 0 }, { pessoa: 'Caio', indiceTime: 1 }, { pessoa: 'Bia', indiceTime: 0 }, { pessoa: 'Duda', indiceTime: 1 },
    ]);
  });
});

describe('medidor', () => {
  it('converte posição em ângulo e toque em posição', () => {
    expect(anguloDe(0)).toBeCloseTo(Math.PI);
    expect(anguloDe(100)).toBeCloseTo(0);
    expect(valorDoPonto(-1, 0)).toBe(0);    // esquerda
    expect(valorDoPonto(0, 1)).toBe(50);    // em cima
    expect(valorDoPonto(1, 0)).toBe(100);   // direita
    expect(valorDoPonto(-1, -0.5)).toBe(0); // abaixo do centro: gruda na ponta
    expect(valorDoPonto(1, -0.5)).toBe(100);
  });
});
