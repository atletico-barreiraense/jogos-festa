import { describe, expect, it } from 'vitest';
import {
  agrupar, destaques, gruposVencedores, juntar, limparTexto, normalizar, ordemDaRodada, ranking, registrarVitoria,
  renomearPlacar, somarRodada, sortearTema, TEMAS,
} from './logic';

const r = (autor: string, texto: string) => ({ autor, texto });

describe('temas do Pensando igual', () => {
  it('pelo menos 150 temas, sem repetir', () => {
    expect(TEMAS.length).toBeGreaterThanOrEqual(150);
    expect(new Set(TEMAS.map((t) => t.toLowerCase())).size).toBe(TEMAS.length);
  });

  it('nada de bebida alcoólica', () => {
    const todos = TEMAS.join(' ').toLowerCase();
    for (const proibida of ['cerveja', 'vinho', 'drink', 'bêbad', 'álcool', 'alcoól', 'caipirinha']) expect(todos).not.toContain(proibida);
  });

  it('sorteia evitando os temas usados', () => {
    expect(sortearTema(TEMAS.slice(1))).toBe(TEMAS[0]);
    expect(TEMAS).toContain(sortearTema(TEMAS));
  });
});

describe('respostas iguais', () => {
  it('ignora acentos, maiúsculas, pontuação, artigos e plural', () => {
    expect(normalizar('Banana')).toBe('banana');
    expect(normalizar('as bananas!')).toBe('banana');
    expect(normalizar('Limões')).toBe(normalizar('limão'));
    expect(normalizar('Flores')).toBe(normalizar('flor'));
    expect(normalizar('Animais')).toBe(normalizar('animal'));
    expect(normalizar('Pães')).toBe(normalizar('pão'));
    expect(normalizar('Uma Maçã')).toBe(normalizar('maca'));
    expect(normalizar('o Gato de Botas')).toBe('gato de bota');
    expect(normalizar('A')).toBe('a'); // não apaga tudo
  });

  it('agrupa as iguais, maiores primeiro', () => {
    const grupos = agrupar([r('Ana', 'Banana'), r('Bia', 'Limão'), r('Caio', 'bananas'), r('Duda', 'Abacaxi'), r('Edu', 'BANANA')]);
    expect(grupos[0]).toEqual({ textos: ['Banana'], autores: ['Ana', 'Caio', 'Edu'] });
    expect(grupos).toHaveLength(3);
  });

  it('juntar dois grupos que a turma decidiu que são iguais', () => {
    const grupos = agrupar([r('Ana', 'Mexerica'), r('Bia', 'Tangerina'), r('Caio', 'Banana')]);
    const unidos = juntar(grupos, 0, 1);
    expect(unidos).toHaveLength(2);
    expect(unidos[0].autores.sort()).toEqual(['Ana', 'Bia']);
    expect(unidos[0].textos).toHaveLength(2);
    expect(juntar(grupos, 1, 1)).toBe(grupos);
  });
});

describe('pontos', () => {
  it('o maior grupo pontua; empate: os dois; todos diferentes: ninguém', () => {
    expect(gruposVencedores(agrupar([r('Ana', 'a1'), r('Bia', 'a1'), r('Caio', 'b')]))).toEqual([0]);
    expect(gruposVencedores(agrupar([r('Ana', 'x'), r('Bia', 'x'), r('Caio', 'y'), r('Duda', 'y')]))).toEqual([0, 1]);
    expect(gruposVencedores(agrupar([r('Ana', 'x'), r('Bia', 'y'), r('Caio', 'z')]))).toEqual([]);
  });

  it('soma pontos, combinações e respostas sozinhas', () => {
    const grupos = agrupar([r('Ana', 'x'), r('Bia', 'x'), r('Caio', 'x'), r('Duda', 'y')]);
    const f = somarRodada({}, grupos);
    expect(f.Ana).toEqual({ pontos: 1, combinou: 2, sozinho: 0 });
    expect(f.Duda).toEqual({ pontos: 0, combinou: 0, sozinho: 1 });
    expect(ranking(['Duda', 'Ana'], f)).toEqual(['Ana', 'Duda']);
    expect(destaques(['Ana', 'Bia', 'Caio', 'Duda'], f, 'sozinho')).toEqual(['Duda']);
    expect(destaques(['Ana'], {}, 'pontos')).toEqual([]);
  });

  it('quem começa a escrever muda a cada rodada', () => {
    expect(ordemDaRodada(['Ana', 'Bia', 'Caio'], 1)).toEqual(['Bia', 'Caio', 'Ana']);
    expect(ordemDaRodada(['Ana', 'Bia', 'Caio'], 3)).toEqual(['Ana', 'Bia', 'Caio']);
  });

  it('limpa o texto e guarda vitórias (com troca de nome)', () => {
    expect(limparTexto('  pão  de  queijo ')).toBe('pão de queijo');
    const placar = registrarVitoria({}, ['Ana', 'Bia']);
    expect(renomearPlacar(placar, 'Ana', 'Aninha')).toEqual({ Bia: 1, Aninha: 1 });
  });
});
