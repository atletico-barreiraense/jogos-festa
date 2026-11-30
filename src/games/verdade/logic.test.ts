import { describe, expect, it } from 'vitest';
import {
  CARTAS, CONFIG_PADRAO_VERDADE, girarGarrafa, lideres, NIVEIS, preencher, registrar, segundosDo, sortearCarta, textosDisponiveis,
} from './logic';

const J = ['Ana', 'Bia', 'Caio'];

describe('cartas do Verdade ou desafio', () => {
  it('cada nível tem pelo menos 15 verdades e 15 desafios, sem repetir', () => {
    for (const n of NIVEIS) {
      expect(CARTAS[n].verdades.length, n).toBeGreaterThanOrEqual(15);
      expect(CARTAS[n].desafios.length, n).toBeGreaterThanOrEqual(15);
    }
    const todas = NIVEIS.flatMap((n) => [...CARTAS[n].verdades, ...CARTAS[n].desafios]);
    expect(new Set(todas).size).toBe(todas.length);
  });

  it('nada de bebida nos desafios', () => {
    const todas = NIVEIS.flatMap((n) => [...CARTAS[n].verdades, ...CARTAS[n].desafios]).join(' ').toLowerCase();
    for (const proibida of ['bebida alcoólica', 'cerveja', 'shot', 'beber ']) expect(todas).not.toContain(proibida);
  });
});

describe('regras', () => {
  it('cada nível inclui os anteriores', () => {
    expect(textosDisponiveis('familia', 'verdade')).toHaveLength(CARTAS.familia.verdades.length);
    expect(textosDisponiveis('ousado', 'desafio')).toHaveLength(
      CARTAS.familia.desafios.length + CARTAS.amigos.desafios.length + CARTAS.ousado.desafios.length,
    );
  });

  it('{alguem} vira o nome de outro jogador, nunca o da própria pessoa', () => {
    for (let i = 0; i < 30; i++) {
      const t = preencher('Imite {alguem} por 30 segundos.', 'Ana', J);
      expect(t).toMatch(/Imite (Bia|Caio) por 30 segundos\./);
    }
  });

  it('desafios com tempo ganham cronômetro', () => {
    expect(segundosDo('Fique num pé só por 30 segundos.')).toBe(30);
    expect(segundosDo('Conte uma piada.')).toBeNull();
  });

  it('a carta sorteada é do tipo escolhido', () => {
    const c = sortearCarta(CONFIG_PADRAO_VERDADE, 'desafio', 'Ana', J, []);
    expect(c.tipo).toBe('desafio');
    expect(c.texto).not.toContain('{alguem}');
  });

  it('a garrafa nunca para na mesma pessoa duas vezes seguidas', () => {
    for (let i = 0; i < 30; i++) expect(girarGarrafa(J, 'Ana')).not.toBe('Ana');
  });

  it('placar: cumpriu soma ponto; arregou soma galinha', () => {
    let p = registrar({}, 'Ana', true);
    p = registrar(p, 'Ana', true);
    p = registrar(p, 'Bia', false);
    expect(p).toEqual({ Ana: { pontos: 2, galinhas: 0 }, Bia: { pontos: 0, galinhas: 1 } });
    expect(lideres(p, 'pontos')).toEqual(['Ana']);
    expect(lideres(p, 'galinhas')).toEqual(['Bia']);
  });
});
