import { describe, expect, it } from 'vitest';
import { cortarSilencio, darNota, desenhoDaOnda, inverter, nivelar } from './nota';
import { falar } from './falaDeMentira';

const frase = falar('a-i-o-e-u-a');

describe('nota da imitação', () => {
  it('a mesma frase tira nota alta: igual, com outra voz, mais devagar, mais baixo ou noutra taxa', () => {
    expect(darNota(frase, frase)).toBeGreaterThan(95);
    expect(darNota(frase, falar('a-i-o-e-u-a', { voz: 1.12 }))).toBeGreaterThan(65);
    expect(darNota(frase, falar('a-i-o-e-u-a', { ritmo: 1.2 }))).toBeGreaterThan(65);
    expect(darNota(frase, falar('a-i-o-e-u-a', { volume: 0.08 }))).toBeGreaterThan(90);
    expect(darNota(frase, falar('a-i-o-e-u-a', { taxa: 48000 }))).toBeGreaterThan(65);
  });
  it('outra coisa tira nota baixa: outra frase, sem desvirar, um som só', () => {
    expect(darNota(frase, falar('u-e-a-u-i-o'))).toBeLessThan(35);
    expect(darNota(frase, inverter(frase))).toBeLessThan(35);
    expect(darNota(frase, falar('oooooo'))).toBeLessThan(35);
  });
  it('acertar metade fica entre acertar tudo e errar tudo', () => {
    const metade = darNota(frase, falar('a-i-o-u-i-o'));
    expect(metade).toBeLessThan(darNota(frase, frase));
    expect(metade).toBeGreaterThan(darNota(frase, falar('u-e-a-u-i-o')));
  });
  it('silêncio e barulhinho não valem nada', () => {
    const mudo = { taxa: 16000, amostras: new Float32Array(32000) };
    expect(cortarSilencio(mudo).amostras).toHaveLength(0);
    expect(darNota(frase, mudo)).toBe(0);
    expect(cortarSilencio({ taxa: 16000, amostras: mudo.amostras.map((_, i) => (i % 2 ? 0.002 : -0.002)) }).amostras).toHaveLength(0);
  });
});

describe('mexer no som', () => {
  it('inverter duas vezes volta ao normal, sem estragar o original', () => {
    const a = { taxa: 8000, amostras: Float32Array.of(1, 2, 3) };
    expect([...inverter(a).amostras]).toEqual([3, 2, 1]);
    expect([...inverter(inverter(a)).amostras]).toEqual([1, 2, 3]);
    expect([...a.amostras]).toEqual([1, 2, 3]);
  });
  it('corta o silêncio das pontas e deixa a fala', () => {
    const longe = { taxa: 16000, amostras: Float32Array.from([...new Array(16000).fill(0), ...frase.amostras, ...new Array(16000).fill(0)]) };
    const cortado = cortarSilencio(longe).amostras.length;
    expect(cortado).toBeLessThan(frase.amostras.length + 1600);
    expect(cortado).toBeGreaterThan(frase.amostras.length * 0.7);
  });
  it('nivelar aumenta a voz baixa sem estourar; a onda vai de 0 a 1', () => {
    const maior = Math.max(...nivelar(falar('a-i', { volume: 0.1 })).amostras.map(Math.abs));
    expect(maior).toBeGreaterThan(0.5);
    expect(maior).toBeLessThanOrEqual(0.901);
    const onda = desenhoDaOnda(frase, 30);
    expect(onda).toHaveLength(30);
    expect(Math.max(...onda)).toBe(1);
  });
});
