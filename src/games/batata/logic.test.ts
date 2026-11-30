import { describe, expect, it } from 'vitest';
import {
  FAIXAS, perderVida, proximo, sortearTema, sortearTempoBomba, TEMAS, vencedor, vidasIniciais, vivos,
} from './logic';
import { estaEmQuedaLivre } from '../../lib/queda';

const J = ['Ana', 'Bia', 'Caio', 'Duda'];

describe('Batata quente', () => {
  it('tem pelo menos 60 temas, sem repetir', () => {
    expect(TEMAS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(TEMAS).size).toBe(TEMAS.length);
  });

  it('o tempo da bomba fica dentro da faixa escolhida', () => {
    for (const duracao of ['curta', 'media', 'longa'] as const) {
      const [min, max] = FAIXAS[duracao];
      expect(sortearTempoBomba(duracao, () => 0)).toBe(min * 1000);
      expect(sortearTempoBomba(duracao, () => 0.999999)).toBeLessThanOrEqual(max * 1000);
    }
  });

  it('evita repetir temas recentes', () => {
    const recentes = TEMAS.slice(1);
    expect(sortearTema(recentes)).toBe(TEMAS[0]);
  });

  it('a vez passa para o próximo da roda, pulando quem saiu', () => {
    const vidas = vidasIniciais(J, 1);
    expect(proximo(J, vidas, 'Ana')).toBe('Bia');
    expect(proximo(J, vidas, 'Duda')).toBe('Ana'); // dá a volta
    const semBia = perderVida(vidas, 'Bia');
    expect(proximo(J, semBia, 'Ana')).toBe('Caio');
  });

  it('perder vidas e sair do jogo', () => {
    let vidas = vidasIniciais(J, 2);
    vidas = perderVida(vidas, 'Caio');
    expect(vidas.Caio).toBe(1);
    expect(vivos(J, vidas)).toContain('Caio');
    vidas = perderVida(vidas, 'Caio');
    expect(vivos(J, vidas)).not.toContain('Caio');
    expect(perderVida(vidas, 'Caio').Caio).toBe(0); // não fica negativo
  });

  it('o último que sobrar vence', () => {
    let vidas = vidasIniciais(J, 1);
    expect(vencedor(J, vidas)).toBeNull();
    for (const j of ['Ana', 'Bia', 'Duda']) vidas = perderVida(vidas, j);
    expect(vencedor(J, vidas)).toBe('Caio');
  });

  it('detecta celular em queda livre (jogado), mas não passado de mão em mão', () => {
    expect(estaEmQuedaLivre(0.8, 200)).toBe(true);   // voando
    expect(estaEmQuedaLivre(0.8, 50)).toBe(false);   // tranco rápido
    expect(estaEmQuedaLivre(9.6, 500)).toBe(false);  // parado ou na mão
    expect(estaEmQuedaLivre(6.5, 500)).toBe(false);  // movimento normal de passar
  });
});
