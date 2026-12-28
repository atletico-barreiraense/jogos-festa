import { describe, expect, it } from 'vitest';
import {
  alvosPossiveis, apurarVotos, CONFIG_PADRAO_CIDADE, eliminarNaVotacao, lobisomensSugeridos, maxLobisomens,
  NINGUEM_SAI, novaPartida, pessoasNaNoite, quantosLobisomens, registrarPartida, renomearPlacar, resolverNoite, vencedor,
  contarHistoria, especiaisLigados, ESPECIAIS, melhorFaro, montagem, ordemDaNoite, parDe, SEM_ACOES, vagasEspeciais,
} from './logic';
import { ACONTECIMENTOS, regrasDoDia, sortearAcontecimento } from './acontecimentos';
import type { AcoesNoite, ConfigCidade, Partida } from './types';

const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer'];
const primeiro = <T,>(l: readonly T[]) => l[0];

/** Partida montada à mão (sem sorteio) para testar as regras. */
function partida(): Partida {
  return {
    jogadores: J,
    papeis: { Ana: 'lobisomem', Bia: 'vidente', Caio: 'anjo', Duda: 'aldeia', Edu: 'aldeia', Fer: 'aldeia' },
    vivos: [...J], dia: 1, ultimoProtegido: null, visoes: [], saidas: [],
    buscas: [], par: null, marca: null, acontecimento: null, acontecimentosUsados: [], historia: [],
  };
}
const nada: AcoesNoite = SEM_ACOES;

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

describe('papéis novos', () => {
  const tudo: ConfigCidade = { ...CONFIG_PADRAO_CIDADE, pavio: true, cupido: true, cumplice: true, coringa: true };
  const com = (papeis: Partial<Partida['papeis']>, resto: Partial<Partida> = {}): Partida => ({ ...partida(), papeis: { ...partida().papeis, ...papeis } as Partida['papeis'], ...resto });

  it('ligaram mais papéis do que cabem: sorteia, sem repetir, e sobra alguém na aldeia', () => {
    expect(especiaisLigados(tudo)).toHaveLength(6);
    expect(vagasEspeciais(tudo, 6)).toBe(4);
    const vistos = new Set<string>();
    for (let i = 0; i < 80; i++) {
      const papeis = Object.values(novaPartida(J, tudo).papeis);
      const especiais = papeis.filter((x) => x !== 'lobisomem' && x !== 'aldeia');
      expect(especiais).toHaveLength(4);
      expect(new Set(especiais).size).toBe(4);
      expect(papeis.filter((x) => x === 'aldeia')).toHaveLength(1);
      especiais.forEach((x) => vistos.add(x));
    }
    expect(vistos.size, 'todos aparecem em alguma partida').toBe(6);
  });

  it('Pavio curto leva junto quem marcou: no ataque da noite e na votação do dia', () => {
    const p = com({ Duda: 'pavio' });
    const noite = resolverNoite(p, { ...nada, ataques: { Ana: 'Duda' }, marca: 'Ana' }, primeiro);
    expect(noite.resultado.saidas.map((s) => [s.nome, s.como])).toEqual([['Duda', 'ataque'], ['Ana', 'pavio']]);
    expect(vencedor(noite.partida)).toBe('cidade');

    const calma = resolverNoite(p, { ...nada, marca: 'Edu' }, primeiro).partida;
    expect(calma.vivos).toHaveLength(6);
    expect(eliminarNaVotacao(calma, 'Duda').vivos).toEqual(['Ana', 'Bia', 'Caio', 'Fer']);
    expect(eliminarNaVotacao(calma, 'Edu').vivos, 'tirar a pessoa marcada não puxa ninguém').toHaveLength(5);
    expect(resolverNoite(p, { ...nada, ataques: { Ana: 'Duda' }, protegido: 'Duda', marca: 'Ana' }, primeiro).partida.vivos, 'o anjo segura a explosão').toHaveLength(6);
  });

  it('o par do Cupido só vale a partir da manhã; depois, um leva o outro', () => {
    const p = com({ Duda: 'cupido' });
    const n1 = resolverNoite(p, { ...nada, ataques: { Ana: 'Edu' }, par: ['Duda', 'Edu'] }, primeiro).partida;
    expect(n1.vivos).toContain('Duda');
    const calma = resolverNoite(p, { ...nada, par: ['Duda', 'Edu'] }, primeiro).partida;
    expect([parDe(calma, 'Duda'), parDe(calma, 'Edu'), parDe(calma, 'Ana')]).toEqual(['Edu', 'Duda', null]);
    const depois = eliminarNaVotacao(calma, 'Edu');
    expect(depois.saidas.map((s) => [s.nome, s.como])).toEqual([['Edu', 'votacao'], ['Duda', 'par']]);
    expect(resolverNoite(calma, nada, primeiro).partida.par, 'o par continua nas outras noites').toEqual(['Duda', 'Edu']);
  });

  it('par e pavio em cadeia não entram em laço', () => {
    const p = com({ Duda: 'pavio' }, { par: ['Edu', 'Duda'], marca: 'Edu' });
    expect(eliminarNaVotacao(p, 'Edu').saidas.map((s) => s.nome)).toEqual(['Edu', 'Duda']);
    const longe = com({ Duda: 'pavio' }, { par: ['Edu', 'Duda'], marca: 'Fer' });
    expect(eliminarNaVotacao(longe, 'Edu').saidas.map((s) => [s.nome, s.como])).toEqual([['Edu', 'votacao'], ['Duda', 'par'], ['Fer', 'pavio']]);
  });

  it('Coringa vence só se for votado; Cúmplice vence com os lobisomens e não conta como lobisomem', () => {
    const p = com({ Duda: 'coringa', Edu: 'cumplice' });
    expect(vencedor(eliminarNaVotacao(p, 'Duda'))).toBe('coringa');
    expect(vencedor(resolverNoite(p, { ...nada, ataques: { Ana: 'Duda' } }, primeiro).partida)).toBeNull();
    const semLobo = eliminarNaVotacao(p, 'Ana');
    expect(vencedor(semLobo)).toBe('cidade');
    expect(resolverNoite(p, { ...nada, visao: 'Edu', busca: 'Ana' }, primeiro).partida).toMatchObject({
      visoes: [{ alvo: 'Edu', ehLobisomem: false }], buscas: [{ alvo: 'Ana', ehLobisomem: true }],
    });
    const lobos = registrarPartida({}, p, 'lobisomens');
    expect([lobos.Ana, lobos.Edu, lobos.Duda, lobos.Bia].map((x) => x.vitorias)).toEqual([1, 1, 0, 0]);
    expect(Object.values(registrarPartida({}, p, 'coringa')).reduce((s, x) => s + x.vitorias, 0)).toBe(1);
  });
});

describe('fantasmas e acontecimentos', () => {
  it('os fantasmas jogam no fim da noite e sussurram dois nomes vivos: um deles é o escolhido', () => {
    const p: Partida = { ...eliminarNaVotacao(partida(), 'Fer') };
    expect(ordemDaNoite(p, true)).toEqual(['Ana', 'Bia', 'Caio', 'Duda', 'Edu', 'Fer']);
    expect(ordemDaNoite(p, false)).toHaveLength(5);
    expect(pessoasNaNoite(p, 'Fer')).toHaveLength(5);
    for (let i = 0; i < 20; i++) {
      const { sussurro } = resolverNoite(p, { ...nada, sussurros: { Fer: 'Ana' } }).resultado;
      expect(sussurro).toContain('Ana');
      expect(new Set(sussurro).size).toBe(2);
      expect(sussurro!.every((n) => p.vivos.includes(n))).toBe(true);
    }
    expect(resolverNoite(p, { ...nada, ataques: { Ana: 'Edu' }, sussurros: { Fer: 'Edu' } }).resultado.sussurro, 'o escolhido saiu nesta noite').toBeNull();
    expect(resolverNoite(p, nada).resultado.sussurro).toBeNull();
  });

  it('acontecimentos: só com a opção ligada, sem repetir e só os que fazem diferença', () => {
    const liga: ConfigCidade = { ...CONFIG_PADRAO_CIDADE, acontecimentos: true };
    expect(sortearAcontecimento(partida(), CONFIG_PADRAO_CIDADE, () => 0).acontecimento).toBeNull();
    expect(sortearAcontecimento(partida(), liga, () => 0.99).acontecimento).toBeNull();
    let p = partida();
    for (let i = 0; i < ACONTECIMENTOS.length; i++) p = sortearAcontecimento(p, liga, () => 0);
    expect(new Set(p.acontecimentosUsados).size).toBe(ACONTECIMENTOS.length);
    let q = partida();
    for (let i = 0; i < 30; i++) q = sortearAcontecimento(q, { ...liga, tempoConversa: 0, votacao: 'secreta' }, () => 0);
    expect(q.acontecimentosUsados).not.toEqual(expect.arrayContaining(['tempestade']));
    for (const id of ['tempestade', 'feriado', 'urna']) expect(q.acontecimentosUsados).not.toContain(id);
    expect(new Set(ACONTECIMENTOS.map((a) => a.id)).size).toBe(ACONTECIMENTOS.length);
  });

  it('o acontecimento muda o dia, e só aquele dia', () => {
    const c = { ...CONFIG_PADRAO_CIDADE, acontecimentos: true };
    const dia = (acontecimento: string | null) => regrasDoDia({ ...partida(), acontecimento }, c);
    expect(dia(null)).toEqual({ tempo: 180, secreta: false, alguemSai: false });
    expect([dia('tempestade').tempo, dia('feriado').tempo, dia('urna').secreta, dia('decisao').alguemSai]).toEqual([90, 360, true, true]);
    expect(eliminarNaVotacao({ ...partida(), acontecimento: 'urna' }, null).acontecimento).toBeNull();
  });
});

describe('fim da partida', () => {
  it('a história conta as noites e os dias, na ordem', () => {
    let p: Partida = { ...partida(), papeis: { ...partida().papeis, Duda: 'cupido' } };
    p = resolverNoite(p, { ...nada, ataques: { Ana: 'Edu' }, protegido: 'Edu', visao: 'Ana', par: ['Duda', 'Fer'], suspeitas: { Edu: 'Ana', Fer: 'Bia' } }, primeiro).partida;
    p = eliminarNaVotacao(p, 'Fer');
    p = resolverNoite(p, { ...nada, ataques: { Ana: 'Bia' }, suspeitas: { Edu: 'Ana' } }, primeiro).partida;
    const h = contarHistoria(p);
    expect(h.map((x) => x.titulo)).toEqual(['🌙 Noite 1', '☀️ Dia 1', '🌙 Noite 2']);
    expect(h[0].linhas).toEqual(['💘 Duda formou par com Fer', '🔮 Bia olhou Ana: lobisomem!', '😇 Caio protegeu Edu', '🐺 A matilha atacou Edu, mas o anjo salvou']);
    expect(h[1].linhas).toEqual(['🗳️ A cidade tirou Fer (🏡 Aldeia)', '💘 Duda foi junto: formava par']);
    expect(h[2].linhas).toEqual(['🐺 A matilha atacou Bia']);
    expect(melhorFaro(p)).toEqual({ nomes: ['Edu'], acertos: 2 });
    expect(melhorFaro(partida())).toBeNull();
  });

  it('jeitos prontos: o clássico é o padrão; o maluco cabe em qualquer grupo', () => {
    expect({ ...CONFIG_PADRAO_CIDADE, ...montagem('classica', 6) }).toEqual(CONFIG_PADRAO_CIDADE);
    for (let n = 5; n <= 15; n++) {
      const c = { ...CONFIG_PADRAO_CIDADE, ...montagem('maluca', n) };
      expect(especiaisLigados(c).length, `${n} pessoas`).toBeLessThanOrEqual(vagasEspeciais(c, n));
    }
    expect(ESPECIAIS).toHaveLength(6);
  });
});
