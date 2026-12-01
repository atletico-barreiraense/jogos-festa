import { describe, expect, it } from 'vitest';
import {
  alternativas, avancar, CATEGORIAS, CONFIG_PADRAO_QUIZ, montarParticipantes, NIVEIS, PERGUNTAS, proximo,
  sortearCategoria, sortearPergunta, vencedor,
} from './logic';
import type { Nivel } from './types';

describe('banco de perguntas', () => {
  it('tem 400 perguntas, pelo menos 16 em cada categoria e nível', () => {
    expect(PERGUNTAS).toHaveLength(400);
    for (const c of CATEGORIAS) {
      for (const n of Object.keys(NIVEIS) as Nivel[]) {
        expect(PERGUNTAS.filter((p) => p.categoria === c.id && p.nivel === n).length, `${c.id}/${n}`).toBeGreaterThanOrEqual(16);
      }
    }
  });

  it('cada pergunta tem 4 alternativas diferentes, só uma certa, e uma curiosidade', () => {
    for (const p of PERGUNTAS) {
      const todas = [p.certa, ...p.erradas];
      expect(todas, p.pergunta).toHaveLength(4);
      expect(new Set(todas.map((t) => t.toLowerCase())).size, p.pergunta).toBe(4);
      expect(p.curiosidade.length, p.pergunta).toBeGreaterThan(10);
      expect(p.pergunta.endsWith('?'), p.pergunta).toBe(true);
    }
  });

  it('não tem pergunta nem id repetidos', () => {
    expect(new Set(PERGUNTAS.map((p) => p.pergunta)).size).toBe(PERGUNTAS.length);
    expect(new Set(PERGUNTAS.map((p) => p.id)).size).toBe(PERGUNTAS.length);
  });
});

describe('sorteios', () => {
  it('sorteia perguntas que ainda não saíram; quando acabam, recomeça', () => {
    const daqui = PERGUNTAS.filter((p) => p.categoria === 'brasil' && p.nivel === 'facil');
    const ultima = daqui[daqui.length - 1];
    const usadas = daqui.slice(0, -1).map((p) => p.id);
    for (let i = 0; i < 10; i++) expect(sortearPergunta('brasil', 'facil', usadas).id).toBe(ultima.id);
    expect(daqui.map((p) => p.id)).toContain(sortearPergunta('brasil', 'facil', daqui.map((p) => p.id)).id);
  });

  it('alternativas: as 4, embaralhadas', () => {
    const p = PERGUNTAS[0];
    expect([...alternativas(p)].sort()).toEqual([p.certa, ...p.erradas].sort());
  });

  it('a roleta só sorteia as categorias escolhidas', () => {
    for (let i = 0; i < 20; i++) expect(['cinema', 'musica']).toContain(sortearCategoria(['cinema', 'musica']));
    expect(sortearCategoria(['esportes'], () => 0.99)).toBe('esportes');
  });
});

describe('trilha', () => {
  it('fácil anda 1, médio 2, difícil 3; ninguém passa da chegada', () => {
    expect([NIVEIS.facil.casas, NIVEIS.medio.casas, NIVEIS.dificil.casas]).toEqual([1, 2, 3]);
    expect(avancar([0, 4], 1, 3, 10)).toEqual([0, 7]);
    expect(avancar([0, 9], 1, 3, 10)).toEqual([0, 10]);
  });

  it('vence quem chega ao fim; a vez passa para o próximo (e volta ao primeiro)', () => {
    expect(vencedor([3, 10, 5], 10)).toBe(1);
    expect(vencedor([3, 9, 5], 10)).toBeNull();
    expect([proximo(0, 3), proximo(2, 3)]).toEqual([1, 0]);
  });

  it('modo cada um por si: cada pessoa é um participante (até 8)', () => {
    const pessoas = Array.from({ length: 10 }, (_, i) => ({ nome: `P${i}`, emoji: '🙂', cor: '#fff' }));
    const ps = montarParticipantes({ ...CONFIG_PADRAO_QUIZ, modo: 'individual' }, [], pessoas);
    expect(ps).toHaveLength(8);
    expect(ps[0]).toMatchObject({ nome: 'P0', jogadores: ['P0'], individual: true });
  });
});
