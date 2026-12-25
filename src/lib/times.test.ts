import { describe, expect, it } from 'vitest';
import { ajustarTimes, maxTimes, moverParaProximoTime, sortearTimes, timesValidos } from './times';

const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];

describe('times', () => {
  it('quantos times cabem (2 pessoas ou mais em cada)', () => {
    expect(maxTimes(3)).toBe(1);
    expect(maxTimes(4)).toBe(2);
    expect(maxTimes(7)).toBe(3);
    expect(maxTimes(15)).toBe(4);
  });

  it('sorteio equilibrado: todo mundo em um time, diferença de no máximo 1', () => {
    const times = sortearTimes(J, 2);
    expect(times.flatMap((t) => t.jogadores).sort()).toEqual([...J].sort());
    const tamanhos = times.map((t) => t.jogadores.length);
    expect(Math.max(...tamanhos) - Math.min(...tamanhos)).toBeLessThanOrEqual(1);
    expect(times.map((t) => t.nome)).toEqual(['Laranja', 'Azul']);
  });

  it('reaproveita os times salvos, tira quem saiu e encaixa quem chegou', () => {
    const salvos = [
      { nome: 'Laranja', emoji: '🔶', cor: '', jogadores: ['Ana', 'Bia', 'Zé'] },
      { nome: 'Azul', emoji: '🔷', cor: '', jogadores: ['Caio'] },
    ];
    const times = ajustarTimes(salvos, J, 2);
    expect(times[0].jogadores.slice(0, 2)).toEqual(['Ana', 'Bia']); // continuam no mesmo time
    expect(times[0].jogadores).not.toContain('Zé');                 // Zé saiu da lista
    expect(times[1].jogadores).toEqual(['Caio', 'Duda']);            // Duda entrou no time menor
    // Edu chegou com os times empatados (2 x 2): vai para o primeiro
    expect(times[0].jogadores).toContain('Edu');
    expect(times.flatMap((t) => t.jogadores).sort()).toEqual([...J].sort()); // ninguém ficou de fora
  });

  it('times salvos estragados não travam, e ninguém fica em dois times', () => {
    const salvos = [{ jogadores: ['Ana', 'Ana', 'Bia'] }, { jogadores: ['Ana'] }] as never;
    expect(ajustarTimes(salvos, J, 2).flatMap((t) => t.jogadores).sort()).toEqual([...J].sort());
    expect(ajustarTimes([null, { jogadores: 'x' }] as never, J, 2).flatMap((t) => t.jogadores).sort()).toEqual([...J].sort());
  });

  it('tocar no jogador passa para o próximo time', () => {
    let times = sortearTimes(['Ana', 'Bia', 'Caio', 'Duda'], 2);
    const deOnde = times.findIndex((t) => t.jogadores.includes('Ana'));
    times = moverParaProximoTime(times, 'Ana');
    expect(times[(deOnde + 1) % 2].jogadores).toContain('Ana');
    expect(times[deOnde].jogadores).not.toContain('Ana');
  });

  it('times precisam de 2 pessoas ou mais', () => {
    expect(timesValidos(sortearTimes(['Ana', 'Bia', 'Caio', 'Duda'], 2))).toBe(true);
    expect(timesValidos(moverParaProximoTime(sortearTimes(['Ana', 'Bia', 'Caio', 'Duda'], 2), 'Ana'))).toBe(false);
  });
});
