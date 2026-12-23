import { describe, expect, it } from 'vitest';
import {
  alternarColocacao, alternarJogo, guardarNoite, jogosDaFesta, MAX_JOGOS_FESTA, novaFesta, rankingDaNoite,
  registrarResultado, sortearJogos, vencedoresDaNoite, vitoriasDeNoites,
  festaParaContinuar, jogosJogados, quandoComecou, renomearNaFesta, renomearNasNoites, type Festa,
} from './festa';
import type { FichaDoJogo } from '../games/tipos';

const J = ['Ana', 'Bia', 'Caio', 'Duda'];
const jogos = [{ id: 'a', minJogadores: 2 }, { id: 'b', minJogadores: 3 }, { id: 'c', minJogadores: 5 }, { id: 'd', minJogadores: 2 }] as FichaDoJogo[];

describe('modo festa', () => {
  it('só entram brincadeiras que dão para jogar com a turma; escolha de até 6', () => {
    expect(jogosDaFesta(jogos, 3).map((j) => j.id)).toEqual(['a', 'b', 'd']);
    let lista: string[] = [];
    for (const id of ['1', '2', '3', '4', '5', '6', '7']) lista = alternarJogo(lista, id);
    expect(lista).toHaveLength(MAX_JOGOS_FESTA);
    expect(alternarJogo(lista, '3')).not.toContain('3');
  });

  it('sortear: brincadeiras diferentes', () => {
    const s = sortearJogos(jogos, 3);
    expect(new Set(s).size).toBe(3);
  });

  it('pódio: tocar põe na próxima colocação; tocar de novo tira e os outros sobem', () => {
    let p: string[] = [];
    for (const n of ['Bia', 'Ana', 'Caio', 'Duda']) p = alternarColocacao(p, n);
    expect(p).toEqual(['Bia', 'Ana', 'Caio']); // só 3 colocações
    expect(alternarColocacao(p, 'Bia')).toEqual(['Ana', 'Caio']);
  });

  it('3, 2 e 1 pontos; pular não dá pontos; acaba depois da última', () => {
    let f: Festa = { ...novaFesta(0), jogos: ['a', 'b', 'd'], fase: 'proxima' };
    f = registrarResultado(f, ['Bia', 'Ana', 'Caio']);
    expect(f.pontos).toEqual({ Bia: 3, Ana: 2, Caio: 1 });
    expect(f.fase).toBe('proxima');
    f = registrarResultado(f, null);
    f = registrarResultado(f, ['Ana']);
    expect(f.pontos).toEqual({ Bia: 3, Ana: 5, Caio: 1 });
    expect(f.fase).toBe('fim');
    expect(rankingDaNoite(J, f.pontos)).toEqual(['Ana', 'Bia', 'Caio', 'Duda']);
    expect(vencedoresDaNoite(J, f.pontos)).toEqual(['Ana']);
  });

  it('guarda a noite (empate: todos vencem) e conta as noites vencidas', () => {
    const f = { ...novaFesta(0), jogos: ['a', 'b', 'd'], podios: [['Ana'], ['Bia']], pontos: { Ana: 3, Bia: 3 } };
    const noites = guardarNoite([], f, J, 99);
    expect(noites).toEqual([{ data: 99, jogos: ['a', 'b'], pontos: { Ana: 3, Bia: 3 }, vencedores: ['Ana', 'Bia'] }]);
    expect(guardarNoite(noites, novaFesta(0), J)).toBe(noites); // ninguém pontuou: não guarda
    expect(vitoriasDeNoites([...noites, ...noites])).toEqual({ Ana: 2, Bia: 2 });
    // Brincadeira pulada não conta como jogada; "ninguém pontua" conta
    const comPulo = { ...f, podios: [['Ana'], null, []] };
    expect(jogosJogados(comPulo)).toEqual(['a', 'd']);
  });
});

describe('continuar a festa de onde parou', () => {
  const ids = ['a', 'b', 'd'];
  const f: Festa = { ...novaFesta(0), jogos: ids, atual: 1, pontos: { Ana: 3, Bia: 2 }, podios: [['Ana', 'Bia']], fase: 'proxima' };

  it('volta igual, entre uma brincadeira e outra ou marcando quem ganhou', () => {
    expect(festaParaContinuar(JSON.parse(JSON.stringify(f)), ids)).toEqual(f);
    expect(festaParaContinuar({ ...f, fase: 'resultado' }, ids)?.fase).toBe('resultado');
  });

  it('fechou no meio da partida: volta para antes dela, com o placar', () => {
    const v = festaParaContinuar({ ...f, fase: 'jogando' }, ids)!;
    expect(v).toMatchObject({ fase: 'proxima', interrompida: true, atual: 1, pontos: f.pontos });
    expect(registrarResultado(v, ['Bia']).interrompida).toBe(false);
  });

  it('nada para continuar: escolhendo, terminada, ou dado estragado', () => {
    for (const ruim of [
      null, 'x', [], {}, { ...f, fase: 'escolher' }, { ...f, fase: 'fim' }, { ...f, atual: 3 }, { ...f, atual: -1 },
      { ...f, jogos: ['a', 'sumiu', 'd'] }, { ...f, jogos: [] }, { ...f, pontos: null }, { ...f, podios: 'x' }, { ...f, inicio: undefined },
    ]) expect(festaParaContinuar(ruim, ids), JSON.stringify(ruim)).toBeNull();
  });

  it('mudar de nome no meio da festa leva os pontos junto', () => {
    const r = renomearNaFesta({ ...f, podios: [['Ana', 'Bia'], null] }, 'Ana', 'Aninha');
    expect(r.pontos).toEqual({ Aninha: 3, Bia: 2 });
    expect(r.podios).toEqual([['Aninha', 'Bia'], null]);
    expect(renomearNasNoites([{ data: 1, jogos: [], pontos: { Ana: 3 }, vencedores: ['Ana'] }], 'Ana', 'Aninha'))
      .toEqual([{ data: 1, jogos: [], pontos: { Aninha: 3 }, vencedores: ['Aninha'] }]);
  });

  it('diz quando começou', () => {
    const t = (d: number, h: number) => new Date(2026, 11, d, h, 5).getTime();
    expect(quandoComecou(t(24, 21), t(24, 23))).toBe('hoje às 21:05');
    expect(quandoComecou(t(24, 23), t(25, 1))).toBe('ontem às 23:05');
    expect(quandoComecou(t(20, 20), t(25, 1))).toBe('20/12 às 20:05');
  });
});
