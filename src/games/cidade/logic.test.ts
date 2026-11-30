import { describe, expect, it } from 'vitest';
import {
  alvosPossiveis, apurarVotos, CONFIG_PADRAO_CIDADE, eliminarNaVotacao, lobisomensSugeridos, maxLobisomens,
  NINGUEM_SAI, novaPartida, pessoasNaNoite, quantosLobisomens, registrarPartida, renomearPlacar, resolverNoite, vencedor,
} from './logic';
import type { AcoesNoite, Partida } from './types';

const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer'];
const primeiro = <T,>(l: readonly T[]) => l[0];

/** Partida montada à mão (sem sorteio) para testar as regras. */
function partida(): Partida {
  return {
    jogadores: J,
    papeis: { Ana: 'lobisomem', Bia: 'vidente', Caio: 'anjo', Duda: 'aldeia', Edu: 'aldeia', Fer: 'aldeia' },
    vivos: [...J], dia: 1, ultimoProtegido: null, visoes: [], saidas: [],
  };
}
const nada: AcoesNoite = { ataques: {}, protegido: null, visao: null, suspeitas: {} };

describe('sorteio dos papéis', () => {
  it('quantidade de lobisomens pelo tamanho do grupo', () => {
    expect([5, 6, 7, 10, 11, 15].map(lobisomensSugeridos)).toEqual([1, 1, 2, 2, 3, 3]);
    expect(maxLobisomens(5)).toBe(2);
    expect(maxLobisomens(15)).toBe(3);
    expect(quantosLobisomens({ ...CONFIG_PADRAO_CIDADE, lobisomens: 3 }, 5)).toBe(2); // nunca passa do máximo
  });

  it('distribui todos os papéis, um para cada', () => {
    for (let i = 0; i < 30; i++) {
      const p = novaPartida(J, CONFIG_PADRAO_CIDADE);
      const papeis = Object.values(p.papeis);
      expect(papeis).toHaveLength(6);
      expect(papeis.filter((x) => x === 'lobisomem')).toHaveLength(1);
      expect(papeis.filter((x) => x === 'vidente')).toHaveLength(1);
      expect(papeis.filter((x) => x === 'anjo')).toHaveLength(1);
      expect(p.vivos).toEqual(J);
    }
  });

  it('sem vidente e sem anjo: só lobisomens e aldeia', () => {
    const p = novaPartida(J, { ...CONFIG_PADRAO_CIDADE, vidente: false, anjo: false });
    expect(new Set(Object.values(p.papeis))).toEqual(new Set(['lobisomem', 'aldeia']));
  });
});

describe('a noite', () => {
  it('todos veem a mesma lista (menos a si mesmo); cada papel tem suas proibições', () => {
    const p = { ...partida(), papeis: { ...partida().papeis, Fer: 'lobisomem' as const }, ultimoProtegido: 'Duda' };
    for (const quem of J) expect(pessoasNaNoite(p, quem)).toHaveLength(5); // mesmo tamanho de tela para todos
    expect(alvosPossiveis(p, 'Ana')).not.toContain('Fer');   // lobisomem não ataca parceiro
    expect(alvosPossiveis(p, 'Bia')).not.toContain('Bia');   // ninguém escolhe a si mesmo
    expect(alvosPossiveis(p, 'Caio')).not.toContain('Caio'); // anjo não protege a si mesmo
    expect(alvosPossiveis(p, 'Caio')).not.toContain('Duda'); // nem a pessoa da noite anterior
  });

  it('o atacado sai da cidade', () => {
    const { partida: depois, resultado } = resolverNoite(partida(), { ...nada, ataques: { Ana: 'Duda' } }, primeiro);
    expect(resultado).toMatchObject({ atacado: 'Duda', salvo: false });
    expect(depois.vivos).not.toContain('Duda');
    expect(depois.saidas).toEqual([{ nome: 'Duda', papel: 'aldeia', como: 'ataque', dia: 1 }]);
  });

  it('o anjo salva quem foi atacado, e lembra quem protegeu', () => {
    const { partida: depois, resultado } = resolverNoite(partida(), { ...nada, ataques: { Ana: 'Duda' }, protegido: 'Duda' }, primeiro);
    expect(resultado.salvo).toBe(true);
    expect(depois.vivos).toContain('Duda');
    expect(depois.ultimoProtegido).toBe('Duda');
  });

  it('a vidente descobre quem é lobisomem', () => {
    const { partida: depois } = resolverNoite(partida(), { ...nada, visao: 'Ana' }, primeiro);
    expect(depois.visoes).toEqual([{ alvo: 'Ana', ehLobisomem: true, dia: 1 }]);
  });

  it('o mais suspeito só aparece com 2 ou mais desconfianças, sem empate', () => {
    const r1 = resolverNoite(partida(), { ...nada, suspeitas: { Duda: 'Ana', Edu: 'Ana', Fer: 'Bia' } }, primeiro).resultado;
    expect(r1.maisSuspeito).toEqual({ nome: 'Ana', votos: 2 });
    const r2 = resolverNoite(partida(), { ...nada, suspeitas: { Duda: 'Ana', Edu: 'Bia' } }, primeiro).resultado;
    expect(r2.maisSuspeito).toBeNull();
  });
});

describe('a votação e o fim', () => {
  it('mais votado sai; empate ou "ninguém sai" mais votado: ninguém sai', () => {
    expect(apurarVotos({ a: 'Ana', b: 'Ana', c: 'Bia' }).eliminado).toBe('Ana');
    expect(apurarVotos({ a: 'Ana', b: 'Bia' }).eliminado).toBeNull();
    expect(apurarVotos({ a: NINGUEM_SAI, b: NINGUEM_SAI, c: 'Bia' }).eliminado).toBeNull();
    expect(apurarVotos({ a: 'Ana', b: 'Ana', c: 'Bia' }).contagem).toEqual([['Ana', 2], ['Bia', 1]]);
  });

  it('a cidade vence sem lobisomens; os lobisomens, quando empatam em número', () => {
    const p = partida();
    expect(vencedor(p)).toBeNull();
    expect(vencedor(eliminarNaVotacao(p, 'Ana'))).toBe('cidade');
    expect(vencedor({ ...p, vivos: ['Ana', 'Duda'] })).toBe('lobisomens');
    expect(vencedor({ ...p, vivos: ['Ana', 'Duda', 'Edu'] })).toBeNull();
  });

  it('votação passa para o próximo dia', () => {
    const depois = eliminarNaVotacao(partida(), 'Bia');
    expect(depois.dia).toBe(2);
    expect(depois.saidas.at(-1)).toEqual({ nome: 'Bia', papel: 'vidente', como: 'votacao', dia: 1 });
    expect(eliminarNaVotacao(partida(), null).vivos).toHaveLength(6);
  });

  it('placar: vitória para todo o time vencedor', () => {
    const placar = registrarPartida({}, partida(), 'cidade');
    expect(placar.Ana).toEqual({ vitorias: 0, partidas: 1 });
    expect(placar.Bia).toEqual({ vitorias: 1, partidas: 1 });
    const depois = registrarPartida(placar, partida(), 'lobisomens');
    expect(depois.Ana).toEqual({ vitorias: 1, partidas: 2 });
    expect(renomearPlacar(depois, 'Ana', 'Aninha').Aninha).toEqual({ vitorias: 1, partidas: 2 });
  });
});
