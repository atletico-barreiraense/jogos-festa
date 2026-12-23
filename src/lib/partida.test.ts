import { describe, expect, it } from 'vitest';
import { partidaValida, situacaoDaFase, trocarNome, VALIDADE_PARTIDA, type PartidaGuardada } from './partida';
import { alternarPresenca, quemEstaFora, VALIDADE_AUSENTES } from './presenca';
import { noPlacarDaNoite } from './festa';
import { ehDoPerfil } from './storage';
import { novoJogador } from './jogadores';

const p: PartidaGuardada = { versao: '1', quando: 1000, jogadores: ['Ana', 'Bia'], config: { rodadas: 3 }, resumo: 'Rodada 1 de 3', estado: { fase: { nome: 'vez' }, vez: 2 } };

describe('partida guardada', () => {
  it('volta igual depois de salva', () => {
    expect(partidaValida(JSON.parse(JSON.stringify(p)), '1', 2000)).toEqual(p);
  });
  it('não vale: velha, de outra versão do app ou estragada', () => {
    expect(partidaValida(p, '1', 1000 + VALIDADE_PARTIDA)).toBeNull();
    expect(partidaValida(p, '2', 2000)).toBeNull();
    for (const ruim of [null, 'x', [], {}, { ...p, jogadores: [] }, { ...p, jogadores: [1] }, { ...p, estado: null }, { ...p, estado: {} }, { ...p, quando: 'x' }]) {
      expect(partidaValida(ruim, '1', 2000), JSON.stringify(ruim)).toBeNull();
    }
  });
  it('mudar de nome troca nas listas e nos pontos, sem mexer em textos parecidos', () => {
    const e = { ordem: ['Ana', 'Bia'], pontos: { Ana: 3, Bia: 1 }, fase: { quem: 'Ana', texto: 'Ana Maria' }, nada: null };
    expect(trocarNome(e, 'Ana', 'Aninha')).toEqual({ ordem: ['Aninha', 'Bia'], pontos: { Aninha: 3, Bia: 1 }, fase: { quem: 'Aninha', texto: 'Ana Maria' }, nada: null });
  });
  it('sabe o que fazer em cada fase', () => {
    expect(['config', 'vez', 'jogando', 'fim', 'fim-times'].map((f) => situacaoDaFase(f, ['jogando']))).toEqual(['fora', 'guardar', 'manter', 'acabou', 'acabou']);
  });
  it('a partida e os ausentes são de cada perfil', () => {
    expect(ehDoPerfil('quiz:partida') && ehDoPerfil('ausentes')).toBe(true);
  });
});

describe('fora hoje', () => {
  const grupo = ['Ana', 'Bia', 'Caio'].map((n) => novoJogador(n, []));
  it('só conta quem existe, e só por 12 horas', () => {
    const a = { nomes: ['Bia', 'Sumiu'], quando: 1000 };
    expect(quemEstaFora(a, grupo, 2000)).toEqual(['Bia']);
    expect(quemEstaFora(a, grupo, 1000 + VALIDADE_AUSENTES)).toEqual([]);
    for (const ruim of [null, {}, { nomes: 'Bia', quando: 1 }]) expect(quemEstaFora(ruim, grupo, 2)).toEqual([]);
  });
  it('liga e desliga', () => {
    expect(alternarPresenca(alternarPresenca([], 'Bia'), 'Caio')).toEqual(['Bia', 'Caio']);
    expect(alternarPresenca(['Bia', 'Caio'], 'Bia')).toEqual(['Caio']);
  });
  it('quem foi embora continua no placar da noite se já pontuou', () => {
    expect(noPlacarDaNoite(['Ana'], { Ana: 1, Bia: 3, Caio: 0 })).toEqual(['Ana', 'Bia']);
  });
});
