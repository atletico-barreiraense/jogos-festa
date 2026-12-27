import { describe, expect, it } from 'vitest';
import {
  atualizarMarcas, BONUS_ADIVINHOU, comentario, FRASES, ganhosDaRodada, limparFrase, MAX_FRASE, papeisDaRodada, ranking,
  registrarVitoria, renomearPlacar, SEM_MARCAS, somar, sortearFrase, vencedores,
} from './logic';

describe('frases', () => {
  it('banco sem repetidas, curtas e sem bebida', () => {
    expect(FRASES.length).toBeGreaterThanOrEqual(120);
    expect(new Set(FRASES.map((f) => f.toLowerCase())).size).toBe(FRASES.length);
    for (const f of FRASES) {
      expect(f.length, f).toBeLessThanOrEqual(32); // cabe em 5 segundos
      expect(f.length, f).toBeGreaterThanOrEqual(8);
      expect(f, f).not.toMatch(/cerveja|vinho|cachaça|bêbad|drink/i);
    }
  });
  it('não repete as que saíram há pouco', () => {
    const livre = FRASES[3];
    expect(sortearFrase(FRASES.filter((f) => f !== livre))).toBe(livre);
    expect(FRASES).toContain(sortearFrase(FRASES));
  });
  it('limpa a frase inventada', () => {
    expect(limparFrase('  oi   gente ')).toBe('oi gente');
    expect(limparFrase('a'.repeat(200))).toHaveLength(MAX_FRASE);
  });
});

describe('rodada', () => {
  const J = ['Ana', 'Bia', 'Caio'];
  it('o mestre muda a cada rodada e não imita', () => {
    expect(papeisDaRodada(J, 0)).toEqual({ mestre: 'Ana', imitadores: ['Bia', 'Caio'] });
    expect(papeisDaRodada(J, 1)).toEqual({ mestre: 'Bia', imitadores: ['Caio', 'Ana'] });
    expect(papeisDaRodada(J, 3).mestre).toBe('Ana');
  });
  it('cada um ganha a própria nota, o mestre a média e quem adivinhou o bônus', () => {
    const r = { mestre: 'Ana', frase: 'x', notas: { Bia: 80, Caio: 41 }, adivinhou: 'Caio' };
    expect(ganhosDaRodada(r)).toEqual({ Ana: 61, Bia: 80, Caio: 41 + BONUS_ADIVINHOU });
    expect(ganhosDaRodada({ ...r, adivinhou: null })).toEqual({ Ana: 61, Bia: 80, Caio: 41 });
    expect(ganhosDaRodada({ ...r, adivinhou: 'Ana' }).Ana).toBe(61);
    expect(somar({ Ana: 10 }, { Ana: 5, Bia: 3 })).toEqual({ Ana: 15, Bia: 3 });
  });
  it('lembra a melhor imitação e a frase mais difícil', () => {
    const m1 = atualizarMarcas(SEM_MARCAS, { mestre: 'Ana', frase: 'um', notas: { Bia: 80, Caio: 40 }, adivinhou: null });
    expect(m1).toEqual({ melhor: { autor: 'Bia', nota: 80, frase: 'um' }, dificil: { frase: 'um', media: 60 } });
    const m2 = atualizarMarcas(m1, { mestre: 'Bia', frase: 'dois', notas: { Ana: 10, Caio: 70 }, adivinhou: null });
    expect(m2).toEqual({ melhor: m1.melhor, dificil: { frase: 'dois', media: 40 } });
    expect(atualizarMarcas(m2, { mestre: 'Bia', frase: 'x', notas: {}, adivinhou: null })).toBe(m2);
  });
  it('ranking, empate e placar', () => {
    expect(ranking(J, { Bia: 5, Caio: 9 })).toEqual(['Caio', 'Bia', 'Ana']);
    expect(vencedores(J, { Bia: 9, Caio: 9 })).toEqual(['Bia', 'Caio']);
    expect(registrarVitoria({ Bia: 1 }, ['Bia', 'Ana'])).toEqual({ Bia: 2, Ana: 1 });
    expect(renomearPlacar({ Ana: 2 }, 'Ana', 'Aninha')).toEqual({ Aninha: 2 });
  });
  it('toda nota tem um comentário', () => {
    expect(new Set([0, 25, 50, 70, 100].map((n) => comentario(n).texto)).size).toBe(5);
  });
});
