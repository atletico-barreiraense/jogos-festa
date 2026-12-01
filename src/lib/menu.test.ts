import { describe, expect, it } from 'vitest';
import { alternarFavorita, jogosDoMenu, MAX_RECENTES, registrarRecente } from './menu';
import { candidatasDoSorteio, passosDaRoleta, sortearBrincadeira } from './menu';
import type { FichaDoJogo } from '../games/tipos';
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

describe('sortear brincadeira', () => {
  const jogos = [
    { id: 'a', minJogadores: 2 }, { id: 'b', minJogadores: 3 }, { id: 'c', minJogadores: 5 },
  ] as FichaDoJogo[];

  it('só entram as que dá para jogar com a turma, sem a última jogada', () => {
    expect(candidatasDoSorteio(jogos, 3).map((j) => j.id)).toEqual(['a', 'b']);
    expect(candidatasDoSorteio(jogos, 3, 'a').map((j) => j.id)).toEqual(['b']);
    expect(candidatasDoSorteio(jogos, 2, 'a').map((j) => j.id)).toEqual(['a']); // só sobrou ela: entra mesmo assim
    expect(candidatasDoSorteio(jogos, 9).map((j) => j.id)).toEqual(['a', 'b', 'c']);
  });

  it('sorteia uma das candidatas', () => {
    expect(sortearBrincadeira(jogos, () => 0).id).toBe('a');
    expect(sortearBrincadeira(jogos, () => 0.99).id).toBe('c');
  });

  it('a roleta termina na sorteada e vai freando', () => {
    const passos = passosDaRoleta(jogos, jogos[1], 10);
    expect(passos).toHaveLength(11);
    expect(passos[passos.length - 1].jogo.id).toBe('b');
    for (let i = 1; i < passos.length; i++) expect(passos[i].espera).toBeGreaterThanOrEqual(passos[i - 1].espera);
    // Cada passo mostra a próxima da lista (não pula)
    for (let i = 1; i < passos.length; i++) expect(jogos.indexOf(passos[i].jogo)).toBe((jogos.indexOf(passos[i - 1].jogo) + 1) % 3);
  });
});
