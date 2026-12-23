import { describe, expect, it } from 'vitest';
import { ehPainelDaTv, painelDosTimes, placarDePessoas, placarDeTimes, placarDeVidas } from './painel';
import { painelDoResultado } from '../games/impostor/screens/ResultScreen';
import type { Decisao, Partida, Resultado } from '../games/impostor/types';

const times = [{ nome: 'Laranja', emoji: '🔶', cor: '#f80' }, { nome: 'Azul', emoji: '🔷', cor: '#18b' }];

describe('painel da TV', () => {
  it('só a página com ?tv é o painel', () => {
    expect(ehPainelDaTv('?tv')).toBe(true);
    expect(ehPainelDaTv('?tv=1')).toBe(true);
    expect(ehPainelDaTv('')).toBe(false);
    expect(ehPainelDaTv('?outra=tv')).toBe(false);
  });

  it('placar de pessoas em ordem de pontos', () => {
    expect(placarDePessoas(['Ana', 'Bia', 'Caio'], { Bia: 3, Ana: 1 }).map((l) => `${l.nome} ${l.pontos}`)).toEqual(['Bia 3', 'Ana 1', 'Caio 0']);
  });

  it('placar de times, com ou sem trilha', () => {
    expect(placarDeTimes(times, [1, 4]).map((l) => `${l.nome} ${l.pontos}`)).toEqual(['Azul 4', 'Laranja 1']);
    expect(placarDeTimes(times, [3, 0], 10)[0].pontos).toBe('3/10');
  });

  it('vidas ficam na ordem da roda, e quem perdeu todas sai', () => {
    expect(placarDeVidas(['Ana', 'Bia'], { Ana: 0, Bia: 2 })).toEqual([
      { nome: 'Ana', pontos: '💀', fora: true }, { nome: 'Bia', pontos: '❤️❤️', fora: false },
    ]);
  });

  it('fim em times: vitória, empate e ninguém', () => {
    expect(painelDosTimes(times, [1]).titulo).toBe('Venceu o time 🔷 Azul!');
    expect(painelDosTimes(times, [0, 1]).titulo).toBe('Empate: times 🔶 Laranja e 🔷 Azul!');
    expect(painelDosTimes(times, []).festa).toBe(false);
  });
});

describe('painel do resultado do Impostor: nada antes da hora', () => {
  const partida = {
    modo: 'classico', jogadores: ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'], impostores: ['Ana'], palavra: { palavra: 'Girassol' },
    palavraImpostor: 'Margarida', palhaco: null, testemunha: 'Bia', surpresa: null, ordemFala: [],
  } as unknown as Partida;
  const resultado: Resultado = { votos: { Bia: 'Ana', Caio: 'Ana', Ana: 'Bia' }, acusado: 'Ana' };
  const texto = (etapa: Parameters<typeof painelDoResultado>[2], decisao: Decisao | null = null) => JSON.stringify(painelDoResultado(partida, resultado, etapa, decisao));

  it('a palavra e a testemunha só aparecem no final', () => {
    for (const etapa of ['votos', 'suspense', 'revelado', 'testemunha'] as const) {
      expect(texto(etapa)).not.toMatch(/Girassol|Margarida/);
      expect(texto(etapa)).not.toContain('Bia","detalhe":"🔍');
    }
    const fim = texto('revelado', { desfecho: 'grupo' } as Decisao);
    expect(fim).toContain('Girassol');
    expect(fim).toContain('Testemunha');
  });

  it('durante os votos e o suspense, a TV não diz se acertaram', () => {
    expect(texto('votos')).not.toContain('Pegaram');
    expect(texto('suspense')).toContain('???');
    expect(texto('suspense')).not.toContain('Pegaram');
  });

  it('acusaram uma pessoa inocente: a TV espera o final', () => {
    expect(painelDoResultado(partida, { ...resultado, acusado: 'Caio' }, 'revelado', null)).toBeNull();
  });
});
