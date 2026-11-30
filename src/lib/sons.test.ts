import { describe, expect, it } from 'vitest';
import { ajustarForca, passosTateis, TATIL, VIBRACOES } from './sons';
import { ehMaisNova } from './atualizacao';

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

describe('resposta tátil (app Android)', () => {
  it('todo momento do vocabulário tem uma versão tátil', () => {
    expect(Object.keys(TATIL).sort()).toEqual(Object.keys(VIBRACOES).sort());
  });

  it('suave usa efeitos leves; forte sobe um nível', () => {
    expect(passosTateis('passar', false)).toEqual([{ efeito: 'tap', espera: 0 }, { efeito: 'tap', espera: 110 }]);
    expect(passosTateis('passar', true)).toEqual([{ efeito: 'tecla', espera: 0 }, { efeito: 'tecla', espera: 110 }]);
    expect(passosTateis('leve', false)[0].efeito).toBe('tick');
  });

  it('confirmar e rejeitar não mudam com a força', () => {
    expect(passosTateis('confirmar', true)[0].efeito).toBe('confirmar');
    expect(passosTateis('errou', false)[0].efeito).toBe('rejeitar');
  });
});

describe('comparar versões', () => {
  it('sabe qual versão é mais nova', () => {
    expect(ehMaisNova('v0.9.0', '0.8.0')).toBe(true);
    expect(ehMaisNova('0.8.1', '0.8.0')).toBe(true);
    expect(ehMaisNova('1.0.0', '0.12.5')).toBe(true);
    expect(ehMaisNova('0.8.0', '0.8.0')).toBe(false);
    expect(ehMaisNova('0.7.9', '0.8.0')).toBe(false);
  });
});
