import { describe, expect, it } from 'vitest';
import { mesmoFormato } from './storage';

describe('dados salvos com formato errado (corrompidos)', () => {
  it('aceita o formato certo', () => {
    expect(mesmoFormato(['Ana'], [])).toBe(true);
    expect(mesmoFormato({ Ana: 3 }, {})).toBe(true);
    expect(mesmoFormato(5, 0)).toBe(true);
    expect(mesmoFormato(true, false)).toBe(true);
  });

  it('recusa o formato errado (o app usa o padrão)', () => {
    expect(mesmoFormato(null, {})).toBe(false);
    expect(mesmoFormato('texto', [])).toBe(false);
    expect(mesmoFormato([], {})).toBe(false);
    expect(mesmoFormato({}, [])).toBe(false);
    expect(mesmoFormato('3', 0)).toBe(false);
  });
});
