import { describe, expect, it } from 'vitest';
import {
  CATEGORIAS_EMOJIS, CONFIG_PADRAO_EMOJIS, dicaDasLetras, ENIGMAS, pontosDoAcerto, sortearEnigma, timeDaVez, totalDeEnigmas,
} from './logic';
import type { Time } from '../../lib/times';

describe('enigmas', () => {
  it('200 enigmas, 40 por categoria, todos com emojis, resposta e dica, sem repetir', () => {
    expect(ENIGMAS).toHaveLength(200);
    for (const c of CATEGORIAS_EMOJIS) expect(ENIGMAS.filter((e) => e.categoria === c.id)).toHaveLength(40);
    for (const e of ENIGMAS) {
      expect(/\p{Extended_Pictographic}/u.test(e.emojis), e.resposta).toBe(true);
      expect(e.resposta.length, e.id).toBeGreaterThan(2);
      expect(e.dica.length, e.id).toBeGreaterThan(10);
      // A dica não pode entregar a resposta: nenhuma palavra importante (4+ letras) da resposta aparece nela
      const sem = (t: string) => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
      for (const palavra of sem(e.resposta).match(/[a-z0-9]{4,}/g) ?? []) {
        expect(new RegExp(`\\b${palavra}`).test(sem(e.dica)), `a dica de "${e.resposta}" usa a palavra "${palavra}"`).toBe(false);
      }
    }
    expect(new Set(ENIGMAS.map((e) => e.resposta)).size).toBe(ENIGMAS.length);
    expect(new Set(ENIGMAS.map((e) => e.emojis)).size).toBe(ENIGMAS.length);
  });

  it('sorteia só das categorias escolhidas, sem repetir', () => {
    const usadas: string[] = [];
    for (let i = 0; i < 40; i++) {
      const e = sortearEnigma(['comida'], usadas);
      expect(e.categoria).toBe('comida');
      expect(usadas).not.toContain(e.id);
      usadas.push(e.id);
    }
    expect(sortearEnigma(['comida'], usadas).categoria).toBe('comida'); // acabaram: recomeça
  });
});

describe('pontos e dicas', () => {
  it('3 pontos sem dica, 2 com uma, 1 com as duas', () => {
    expect([0, 1, 2].map(pontosDoAcerto)).toEqual([3, 2, 1]);
  });

  it('a dica das letras mostra a primeira letra de cada palavra', () => {
    expect(dicaDasLetras('O Rei Leão')).toEqual([['O'], ['R', '_', '_'], ['L', '_', '_', '_']]);
    expect(dicaDasLetras('Homem-Aranha')).toEqual([['H', '_', '_', '_', '_', '-', 'A', '_', '_', '_', '_', '_']]);
    expect(dicaDasLetras('Casa de ferreiro, espeto de pau')[2]).toEqual(['F', '_', '_', '_', '_', '_', '_', '_', ',']);
  });

  it('times: todos jogam o mesmo tanto e se alternam', () => {
    const times = [{ jogadores: ['a', 'b'] }, { jogadores: ['c', 'd'] }, { jogadores: ['e', 'f'] }] as Time[];
    expect(totalDeEnigmas({ ...CONFIG_PADRAO_EMOJIS, modo: 'times', rodadas: 10 }, 3)).toBe(12);
    expect(totalDeEnigmas(CONFIG_PADRAO_EMOJIS, 3)).toBe(10);
    expect([0, 1, 2, 3].map((v) => timeDaVez(times, v))).toEqual([0, 1, 2, 0]);
  });
});
