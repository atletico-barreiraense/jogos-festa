import { describe, expect, it } from 'vitest';
import { alternarFavorita, jogosDoMenu, MAX_RECENTES, registrarRecente } from './menu';
import { JOGOS } from '../games/registry';
import { ehDoPerfil } from './storage';

describe('menu da tela inicial', () => {
  it('todas as brincadeiras estão em pelo menos um filtro', () => {
    for (const j of JOGOS) expect(j.grupos?.length, j.id).toBeGreaterThan(0);
  });

  it('filtra pelo grupo e põe as favoritas na frente', () => {
    const times = jogosDoMenu(JOGOS, 'times', []);
    expect(times.length).toBeGreaterThan(2);
    expect(times.every((j) => j.grupos?.includes('times'))).toBe(true);
    expect(jogosDoMenu(JOGOS, 'todas', ['quiz'])[0].id).toBe('quiz');
    expect(jogosDoMenu(JOGOS, 'todas', [])).toHaveLength(JOGOS.length);
    expect(jogosDoMenu(JOGOS, 'favoritas', ['stop', 'impostor']).map((j) => j.id)).toEqual(['impostor', 'stop']);
    expect(jogosDoMenu(JOGOS, 'favoritas', [])).toEqual([]);
  });

  it('favoritar e desfavoritar', () => {
    expect(alternarFavorita([], 'quiz')).toEqual(['quiz']);
    expect(alternarFavorita(['quiz', 'stop'], 'quiz')).toEqual(['stop']);
  });

  it('jogadas recentes: a mais nova na frente, sem repetir, no máximo 3 (e de cada perfil)', () => {
    let r: string[] = [];
    for (const id of ['a', 'b', 'c', 'a', 'd']) r = registrarRecente(r, id);
    expect(r).toEqual(['d', 'a', 'c']);
    expect(r.length).toBeLessThanOrEqual(MAX_RECENTES);
    expect(ehDoPerfil('menu:recentes')).toBe(true);
    expect(ehDoPerfil('menu:favoritas')).toBe(false);
  });
});
