import { describe, expect, it } from 'vitest';
import { APIMENTADAS, CONFIG_PADRAO_PROVAVEL, darTitulo, LEVES, maisVotadosSecreto, ranking, sortearPerguntas } from './logic';

describe('Quem é mais provável…', () => {
  it('tem perguntas leves e apimentadas, sem repetir', () => {
    expect(LEVES.length).toBeGreaterThanOrEqual(60);
    expect(APIMENTADAS.length).toBeGreaterThanOrEqual(30);
    const todas = [...LEVES, ...APIMENTADAS];
    expect(new Set(todas).size).toBe(todas.length);
  });

  it('sem 🌶️, só sorteia perguntas leves; na quantidade escolhida', () => {
    const p = sortearPerguntas({ ...CONFIG_PADRAO_PROVAVEL, quantidade: 15 });
    expect(p).toHaveLength(15);
    expect(p.every((x) => LEVES.includes(x))).toBe(true);
  });

  it('com 🌶️, as apimentadas também podem sair', () => {
    const p = sortearPerguntas({ ...CONFIG_PADRAO_PROVAVEL, apimentado: true, quantidade: 120 });
    expect(p.some((x) => APIMENTADAS.includes(x))).toBe(true);
  });

  it('evita perguntas que saíram há pouco', () => {
    const usadas = LEVES.slice(0, LEVES.length - 5);
    const p = sortearPerguntas({ ...CONFIG_PADRAO_PROVAVEL, quantidade: 5 }, usadas);
    expect(p.every((x) => !usadas.includes(x))).toBe(true);
  });

  it('títulos e ranking (empate: os dois ganham o título)', () => {
    let t = darTitulo({}, ['Ana'], 'chorar em filme');
    t = darTitulo(t, ['Ana', 'Bia'], 'rir em velório');
    expect(t.Ana).toHaveLength(2);
    expect(t.Bia).toEqual(['rir em velório']);
    expect(ranking(['Caio', 'Bia', 'Ana'], t)).toEqual(['Ana', 'Bia', 'Caio']);
  });

  it('voto secreto: conta e acha o mais votado (pode votar em si mesmo)', () => {
    const r = maisVotadosSecreto({ Ana: 'Ana', Bia: 'Ana', Caio: 'Bia' });
    expect(r.ganhadores).toEqual(['Ana']);
    expect(r.contagem).toEqual({ Ana: 2, Bia: 1 });
    expect(maisVotadosSecreto({ Ana: 'Bia', Bia: 'Ana' }).ganhadores.sort()).toEqual(['Ana', 'Bia']);
  });
});
