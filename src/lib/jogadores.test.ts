import { describe, expect, it } from 'vitest';
import { migrarJogadores, novoJogador, EMOJIS, mesmoNome, type Jogador } from './jogadores';

describe('migrarJogadores', () => {
  it('converte a lista antiga (só nomes) para jogadores com avatar', () => {
    const lista = migrarJogadores(['Ana', 'Bia']);
    expect(lista.map((j) => j.nome)).toEqual(['Ana', 'Bia']);
    expect(EMOJIS).toContain(lista[0].emoji);
    expect(lista[0].cor).toMatch(/^#/);
  });

  it('mantém jogadores que já estão no formato novo', () => {
    const j = { nome: 'Caio', emoji: '🦊', cor: '#000000' };
    expect(migrarJogadores([j])).toEqual([j]);
  });

  it('ignora lixo', () => {
    expect(migrarJogadores(null)).toEqual([]);
    expect(migrarJogadores([42, { x: 1 }])).toEqual([]);
  });
});

describe('novoJogador', () => {
  it('evita repetir emoji enquanto houver livres', () => {
    const lista: Jogador[] = [];
    for (let i = 0; i < 20; i++) lista.push(novoJogador(`J${i}`, lista));
    expect(new Set(lista.map((j) => j.emoji)).size).toBe(20);
  });
});

describe('mesmoNome', () => {
  it('ignora maiúsculas', () => {
    expect(mesmoNome('ana', 'ANA')).toBe(true);
    expect(mesmoNome('Ana', 'Bia')).toBe(false);
  });
});
