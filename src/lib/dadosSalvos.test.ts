import { beforeEach, describe, expect, it, vi } from 'vitest';
import { conferirCampos } from './storage';
import { categoriasValidas } from './categoriasPersonalizadas';
import { renomearNoQuiz } from '../games/quiz/dados';
import { renomearNoStop } from '../games/stop/dados';
import { renomearNoMaisOuMenos } from '../games/maisoumenos/dados';
import { carregar, salvar } from './storage';

const mapa = new Map<string, string>();
beforeEach(() => {
  mapa.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mapa.get(k) ?? null,
    setItem: (k: string, v: string) => void mapa.set(k, v),
    removeItem: (k: string) => void mapa.delete(k),
  });
});

describe('dados salvos estragados', () => {
  it('campo com formato errado volta ao padrão; o resto fica', () => {
    expect(conferirCampos({ temas: 'x', tempo: 30 } as never, { temas: ['a'], tempo: 60 })).toEqual({ temas: ['a'], tempo: 30 });
  });

  it('categorias criadas: só entra o que tem o formato certo', () => {
    expect(categoriasValidas('x')).toEqual([]);
    const [c, ...resto] = categoriasValidas([null, { id: 1 }, { id: 'a', nome: 'Família', palavras: [null, { palavra: 5 }, { palavra: 'Vovó', dica: {} }] }]);
    expect(resto).toEqual([]);
    expect(c).toMatchObject({ nome: 'Família', icone: '⭐' });
    expect(c.palavras.map((p) => p.palavra)).toEqual(['Vovó']);
  });
});

describe('mudar o nome de um jogador', () => {
  it('leva junto as vitórias do Quiz, do Stop e do Mais ou menos', () => {
    salvar('quiz:placar', { Ana: 3 }); salvar('stop:placar', { Ana: 2, Bia: 1 });
    salvar('maisoumenos:placar', { vitorias: { Ana: 4 }, recorde: { nome: 'Ana', sequencia: 9 } });
    renomearNoQuiz('Ana', 'Lu'); renomearNoStop('Ana', 'Lu'); renomearNoMaisOuMenos('Ana', 'Lu');
    expect(carregar('quiz:placar', {})).toEqual({ Lu: 3 });
    expect(carregar('stop:placar', {})).toEqual({ Lu: 2, Bia: 1 });
    expect(carregar('maisoumenos:placar', {})).toEqual({ vitorias: { Lu: 4 }, recorde: { nome: 'Lu', sequencia: 9 } });
  });
});
