import { describe, expect, it } from 'vitest';
import { ajustarForca, VIBRACOES } from './sons';

describe('força da vibração', () => {
  it('suave: deixa como está', () => {
    expect(ajustarForca([60, 90, 60], false)).toEqual([60, 90, 60]);
  });

  it('forte: dobra os pulsos e mantém as pausas', () => {
    expect(ajustarForca([60, 90, 60], true)).toEqual([120, 90, 120]);
    expect(ajustarForca(50, true)).toBe(100);
  });

  it('nenhum pulso passa de meio segundo', () => {
    expect(ajustarForca([400], true)).toEqual([500]);
  });

  it('nenhum pulso do vocabulário é curto demais para sentir (mín. 35 ms)', () => {
    for (const padrao of Object.values(VIBRACOES)) {
      const lista = typeof padrao === 'number' ? [padrao] : padrao.filter((_, i) => i % 2 === 0);
      for (const ms of lista) expect(ms).toBeGreaterThanOrEqual(35);
    }
  });
});
