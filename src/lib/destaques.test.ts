import { beforeEach, describe, expect, it } from 'vitest';
import { lerDestaques, lideresPorJogo, maisJogadas, rankingGeral, registrarJogada } from './destaques';
import { ehDoPerfil, salvar } from './storage';

const J = ['Ana', 'Bia', 'Caio'];

// Os testes rodam fora do navegador: um "localStorage" de mentira, na memória
const memoria = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => memoria.get(k) ?? null,
  setItem: (k: string, v: string) => void memoria.set(k, v),
  removeItem: (k: string) => void memoria.delete(k),
  clear: () => memoria.clear(),
  key: (i: number) => [...memoria.keys()][i] ?? null,
  get length() { return memoria.size; },
} as Storage;

describe('destaques do grupo', () => {
  it('conta as brincadeiras abertas e lembra desde quando', () => {
    let j = registrarJogada(null, 'quiz', 1000);
    j = registrarJogada(j, 'quiz', 2000);
    j = registrarJogada(j, 'stop', 3000);
    expect(j).toEqual({ desde: 1000, porJogo: { quiz: 2, stop: 1 } });
    expect(maisJogadas({ a: 1, b: 5, c: 3, d: 2 })).toEqual([{ id: 'b', vezes: 5 }, { id: 'c', vezes: 3 }, { id: 'd', vezes: 2 }]);
    expect(ehDoPerfil('menu:jogadas')).toBe(true);
  });

  it('soma as vitórias de todas as brincadeiras, só de quem está no perfil', () => {
    const r = rankingGeral({ quiz: { Ana: 2, Bia: 1 }, stop: { Bia: 3, Zeca: 9 }, batata: {} }, J);
    expect(r).toEqual([{ nome: 'Bia', vitorias: 4 }, { nome: 'Ana', vitorias: 2 }]);
  });

  it('líder de cada brincadeira, com empate', () => {
    const l = lideresPorJogo({ quiz: { Ana: 2, Bia: 2, Caio: 1 }, stop: { Caio: 1 }, batata: {} }, J);
    expect(l).toEqual([{ id: 'quiz', nomes: ['Ana', 'Bia'], vitorias: 2 }, { id: 'stop', nomes: ['Caio'], vitorias: 1 }]);
  });

  describe('lendo o que está guardado', () => {
    beforeEach(() => localStorage.clear());

    it('junta os formatos diferentes de cada brincadeira', () => {
      salvar('quiz:placar', { Ana: 1 });
      salvar('cidade:placar', { Ana: { vitorias: 2, partidas: 5 }, Bia: { vitorias: 1, partidas: 5 } });
      salvar('maisoumenos:placar', { vitorias: { Bia: 4 }, recorde: { nome: 'Bia', sequencia: 7 } });
      salvar('impostor:historico', [{ ganhos: { Ana: 2, Bia: 0 } }, { ganhos: { Caio: 1, Ana: 1 } }]);
      salvar('menu:jogadas', { desde: 1, porJogo: { quiz: 3 } });
      const d = lerDestaques(J);
      expect(d.ranking).toEqual([{ nome: 'Ana', vitorias: 5 }, { nome: 'Bia', vitorias: 5 }, { nome: 'Caio', vitorias: 1 }]);
      expect(d.lideres.find((l) => l.id === 'impostor')).toEqual({ id: 'impostor', nomes: ['Ana'], vitorias: 2 });
      expect(d.totalJogadas).toBe(3);
    });

    it('sem nada guardado: tudo vazio, sem erro', () => {
      const d = lerDestaques(J);
      expect(d.ranking).toEqual([]);
      expect(d.lideres).toEqual([]);
      expect(d.totalJogadas).toBe(0);
    });
  });
});
