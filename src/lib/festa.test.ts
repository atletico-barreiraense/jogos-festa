import { describe, expect, it } from 'vitest';
import {
  alternarColocacao, alternarJogo, guardarNoite, jogosDaFesta, MAX_JOGOS_FESTA, novaFesta, rankingDaNoite,
  registrarResultado, sortearJogos, vencedoresDaNoite, vitoriasDeNoites,
  jogosJogados, type Festa,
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
