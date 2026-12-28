import { describe, expect, it } from 'vitest';
import {
  classificar, conferir, contarCertas, CORES, mudou, novaMesa, QUANTIDADES, registrarVitoria, renomearPlacar, resultadoDe, trocar, vencedores,
} from './logic';
import type { IdCor, Mesa, ResultadoCores } from './types';

const R: IdCor[] = ['vermelho', 'amarelo', 'verde', 'azul'];
const mesa = (ordem: IdCor[], resto: Partial<Mesa> = {}): Mesa => ({ resposta: R, ordem, conferidas: 0, ultima: null, segundos: 0, ...resto });
const res = (quem: string, acertou: boolean, conferidas: number, segundos: number, certas = 0): ResultadoCores => ({ quem, acertou, conferidas, segundos, certas });

describe('garrafas', () => {
  it('10 cores, todas com nome, cor e símbolo diferentes', () => {
    expect(CORES).toHaveLength(Math.max(...QUANTIDADES));
    for (const campo of ['id', 'nome', 'cor', 'simbolo'] as const) expect(new Set(CORES.map((c) => c[campo])).size, campo).toBe(CORES.length);
  });

  it('sorteia as mesmas cores nas duas fileiras e nunca começa quase pronto', () => {
    for (const n of QUANTIDADES) for (let i = 0; i < 200; i++) {
      const m = novaMesa(n);
      expect(m.resposta).toHaveLength(n);
      expect([...m.ordem].sort()).toEqual([...m.resposta].sort());
      expect(contarCertas(m.ordem, m.resposta)).toBeLessThanOrEqual(1);
    }
  });

  it('troca duas de lugar sem mexer nas outras', () => {
    expect(trocar(R, 0, 3)).toEqual(['azul', 'amarelo', 'verde', 'vermelho']);
    expect(R[0]).toBe('vermelho');
  });
});

describe('conferir', () => {
  it('conta a tentativa, diz quantas e só acerta com todas', () => {
    const a = conferir(mesa(trocar(R, 0, 1)));
    expect([a.certas, a.acertou, a.mesa.conferidas]).toEqual([2, false, 1]);
    const b = conferir({ ...a.mesa, ordem: R });
    expect([b.certas, b.acertou, b.mesa.conferidas]).toEqual([4, true, 2]);
  });

  it('não deixa conferir a mesma ordem duas vezes', () => {
    const m = mesa(trocar(R, 0, 1));
    expect(mudou(m)).toBe(true);
    const depois = conferir(m).mesa;
    expect(mudou(depois)).toBe(false);
    expect(mudou({ ...depois, ordem: trocar(depois.ordem, 0, 2) })).toBe(true);
    expect(mudou({ ...depois, ordem: trocar(trocar(depois.ordem, 0, 2), 0, 2) }), 'trocou e destrocou').toBe(false);
  });
});

describe('quem vence', () => {
  it('completou > menos conferidas > menos tempo; sem completar, mais no lugar', () => {
    const lista = [res('Ana', false, 9, 180, 2), res('Bia', true, 5, 90, 4), res('Caio', true, 5, 60, 4), res('Duda', true, 7, 20, 4), res('Edu', false, 1, 180, 1)];
    expect(classificar(lista).map((r) => r.quem)).toEqual(['Caio', 'Bia', 'Duda', 'Ana', 'Edu']);
    expect(vencedores(lista)).toEqual(['Caio']);
  });

  it('empate vence junto; zero garrafas certas não vence', () => {
    expect(vencedores([res('Ana', true, 5, 60), res('Bia', true, 5, 60)])).toEqual(['Ana', 'Bia']);
    expect(vencedores([res('Ana', false, 5, 60, 2), res('Bia', false, 1, 60, 2)])).toEqual(['Ana', 'Bia']);
    expect(vencedores([res('Ana', false, 5, 60, 0)])).toEqual([]);
  });

  it('quem estava com tudo certo quando o tempo acabou também completou', () => {
    expect(resultadoDe('Ana', mesa(R, { conferidas: 3, segundos: 120 }))).toEqual(res('Ana', true, 3, 120, 4));
  });

  it('placar de vitórias acompanha a troca de nome', () => {
    expect(renomearPlacar(registrarVitoria({ Ana: 1 }, ['Ana', 'Bia']), 'Ana', 'Aninha')).toEqual({ Bia: 1, Aninha: 2 });
  });
});
