// ============================================================
// Testes automáticos das regras do Impostor.
// Rode com: npm test
// Cada "it(...)" descreve um comportamento e confere se ele acontece.
// ============================================================
import { describe, expect, it } from 'vitest';
import { CATEGORIAS } from '../../data/palavras';
import { calcularPontos, contarVotos, maisVotados, maxImpostores, novaPartida, somarPlacar } from './logic';
import type { Config, Partida } from './types';

const JOGADORES = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];
const CONFIG: Config = { numImpostores: 1, categoriaId: 'comida', dica: 'palavra', tempoFala: 0 };

// Uma partida "de mentira" com o impostor já escolhido, para testar pontos.
function partidaCom(impostores: string[]): Partida {
  const categoria = CATEGORIAS[0];
  return { jogadores: JOGADORES, impostores, categoria, palavra: categoria.palavras[0], ordemFala: JOGADORES };
}

describe('maxImpostores', () => {
  it('permite 1 impostor a cada 3 jogadores, no mínimo 1', () => {
    expect(maxImpostores(3)).toBe(1);
    expect(maxImpostores(6)).toBe(1);
    expect(maxImpostores(7)).toBe(2);
    expect(maxImpostores(15)).toBe(4);
  });
});

describe('novaPartida', () => {
  it('sorteia a quantidade certa de impostores, todos jogadores', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, numImpostores: 1 }, []);
    expect(p.impostores).toHaveLength(1);
    expect(JOGADORES).toContain(p.impostores[0]);
  });

  it('nunca passa do máximo de impostores', () => {
    const p = novaPartida(JOGADORES, { ...CONFIG, numImpostores: 9 }, []);
    expect(p.impostores).toHaveLength(maxImpostores(JOGADORES.length));
  });

  it('usa a categoria escolhida', () => {
    const p = novaPartida(JOGADORES, CONFIG, []);
    expect(p.categoria.id).toBe('comida');
  });

  it('evita palavras já usadas enquanto houver outras', () => {
    const comida = CATEGORIAS.find((c) => c.id === 'comida')!;
    const usadas = comida.palavras.slice(1).map((p) => p.palavra); // sobra só a primeira
    const p = novaPartida(JOGADORES, CONFIG, usadas);
    expect(p.palavra.palavra).toBe(comida.palavras[0].palavra);
  });

  it('a ordem de fala tem todos os jogadores, uma vez cada', () => {
    const p = novaPartida(JOGADORES, CONFIG, []);
    expect([...p.ordemFala].sort()).toEqual([...JOGADORES].sort());
  });
});

describe('votos', () => {
  it('conta votos e acha o mais votado', () => {
    const votos = { Ana: 'Bia', Bia: 'Ana', Caio: 'Bia' };
    expect(contarVotos(votos)).toEqual({ Bia: 2, Ana: 1 });
    expect(maisVotados(votos)).toEqual(['Bia']);
  });

  it('devolve todos os empatados', () => {
    expect(maisVotados({ Ana: 'Bia', Bia: 'Ana' }).sort()).toEqual(['Ana', 'Bia']);
  });
});

describe('calcularPontos', () => {
  const votos = { Ana: 'Edu', Bia: 'Edu', Caio: 'Ana', Duda: 'Edu', Edu: 'Ana' };

  it('grupo pega o impostor: +1 para quem votou nele', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Edu', false)).toEqual({ Ana: 1, Bia: 1, Duda: 1 });
  });

  it('impostor pego que adivinha a palavra: +2 só para ele', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Edu', true)).toEqual({ Edu: 2 });
  });

  it('inocente acusado: impostor escapa e ganha +2', () => {
    expect(calcularPontos(partidaCom(['Edu']), votos, 'Ana', false)).toEqual({ Edu: 2 });
  });

  it('empate sem acusado: todos os impostores ganham +2', () => {
    expect(calcularPontos(partidaCom(['Edu', 'Caio']), votos, null, false)).toEqual({ Edu: 2, Caio: 2 });
  });

  it('impostor que vota no parceiro não ganha ponto de eleitor', () => {
    const v = { Ana: 'Edu', Caio: 'Edu' };
    expect(calcularPontos(partidaCom(['Edu', 'Caio']), v, 'Edu', false)).toEqual({ Ana: 1, Caio: 2 });
  });
});

describe('somarPlacar', () => {
  it('soma sem apagar quem não pontuou', () => {
    expect(somarPlacar({ Ana: 3, Bia: 1 }, { Bia: 2, Caio: 1 })).toEqual({ Ana: 3, Bia: 3, Caio: 1 });
  });
});
