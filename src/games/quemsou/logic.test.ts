import { describe, expect, it } from 'vitest';
import { CATEGORIAS } from '../../data/palavras';
import {
  anguloTexto, contarAcertos, corrigirJogada, jogadorDaVez, lerGesto, montarBaralho, sinalDaGravidade, vencedores, vezesPorRodada,
} from './logic';
import { pontosDosTimes, type Time } from '../../lib/times';
import type { Jogada } from './types';

describe('Quem sou eu?', () => {
  it('monta o baralho só com as categorias escolhidas', () => {
    const baralho = montarBaralho(CATEGORIAS, ['animais', 'famosos']);
    const animais = CATEGORIAS.find((c) => c.id === 'animais')!.palavras.length;
    const famosos = CATEGORIAS.find((c) => c.id === 'famosos')!.palavras.length;
    expect(baralho).toHaveLength(animais + famosos);
    expect(new Set(baralho.map((c) => c.categoria))).toEqual(new Set(['Animais', 'Famosos']));
  });

  it('palavras usadas há pouco vão para o fim do baralho', () => {
    const usadas = CATEGORIAS.find((c) => c.id === 'animais')!.palavras.slice(0, 5).map((p) => p.palavra);
    const baralho = montarBaralho(CATEGORIAS, ['animais'], usadas);
    expect(baralho.slice(-5).map((c) => c.palavra).sort()).toEqual([...usadas].sort());
  });

  it('abaixar a cabeça = acertou; levantar = passou', () => {
    expect(lerGesto(-8, true)).toEqual({ gesto: 'acertou', armado: false });
    expect(lerGesto(8, true)).toEqual({ gesto: 'passou', armado: false });
    expect(lerGesto(2, true)).toEqual({ gesto: null, armado: true });
  });

  it('um movimento só conta uma vez: precisa voltar para a posição normal', () => {
    let estado = lerGesto(-8, true);           // acertou
    estado = lerGesto(-8.5, estado.armado);    // ainda inclinado
    expect(estado.gesto).toBeNull();
    estado = lerGesto(-5, estado.armado);      // no meio do caminho: ainda não rearma
    expect(estado.armado).toBe(false);
    estado = lerGesto(1, estado.armado);       // voltou para a testa
    expect(estado.armado).toBe(true);
    expect(lerGesto(-8, estado.armado).gesto).toBe('acertou');
  });

  it('gira o texto para ficar em pé, de qualquer lado', () => {
    expect(anguloTexto(0, 9.8)).toBe(0);      // celular em pé normal
    expect(anguloTexto(9.8, 0)).toBe(90);     // deitado, lado direito para cima
    expect(anguloTexto(-9.8, 0)).toBe(-90);   // deitado, lado esquerdo para cima
    expect(anguloTexto(0, -9.8)).toBe(180);   // de cabeça para baixo
    expect(anguloTexto(9, 2)).toBe(90);       // meio torto: arredonda
    expect(anguloTexto(9.8, 0, 90)).toBe(0);  // o navegador já girou a tela: não gira de novo
  });

  it('descobre se o aparelho mede a gravidade com o sinal trocado (iPhone)', () => {
    // [x, y, z, beta, gama] no padrão: em pé, deitado na mesa, de lado, tela para baixo
    const poses = [[0, 9.8, 0, 90, 0], [0, 0, 9.8, 0, 0], [9.8, 0, 0, 0, -90], [-9.8, 0, 0, 0, 90], [0, 0, -9.8, 180, 0]];
    for (const [x, y, z, b, g] of poses) {
      expect(sinalDaGravidade(x, y, z, b, g)).toBe(1);
      expect(sinalDaGravidade(-x, -y, -z, b, g)).toBe(-1);
    }
    expect(sinalDaGravidade(1, 1, 1, 0, 0)).toBeNull(); // não dá para saber
  });

  it('quem acertou mais vence (empate: todos os empatados)', () => {
    expect(vencedores({ Ana: 5, Bia: 3 })).toEqual(['Ana']);
    expect(vencedores({ Ana: 4, Bia: 4, Caio: 1 }).sort()).toEqual(['Ana', 'Bia']);
    expect(vencedores({ Ana: 0, Bia: 0 })).toEqual([]);
  });
});

describe('times e correção', () => {
  const times = [{ jogadores: ['Ana', 'Bia', 'Caio'] }, { jogadores: ['Duda', 'Edu'] }] as Time[];

  it('em times, todos jogam pelo menos uma vez e os times jogam o mesmo tanto', () => {
    const J = ['Ana', 'Bia', 'Caio', 'Duda', 'Edu'];
    const n = vezesPorRodada(J, times);
    const vezes = Array.from({ length: n }, (_, v) => jogadorDaVez(J, times, v));
    expect(vezes).toEqual(['Ana', 'Duda', 'Bia', 'Edu', 'Caio', 'Duda']);
    expect(new Set(vezes)).toEqual(new Set(J));
    expect(vezesPorRodada(J, null)).toBe(5);
    expect(jogadorDaVez(J, null, 6)).toBe('Bia');
    expect(pontosDosTimes(times, { Ana: 2, Caio: 1, Edu: 4 })).toEqual([3, 4]);
  });

  it('corrigir troca entre acertou e não acertou, só na palavra tocada', () => {
    const carta = { palavra: 'Gato', categoria: 'Animais', icone: '🐾' };
    const j: Jogada[] = [{ carta, resultado: 'acertou' }, { carta, resultado: 'tempo' }];
    expect(contarAcertos(corrigirJogada(j, 1))).toBe(2);
    expect(corrigirJogada(j, 0).map((x) => x.resultado)).toEqual(['pulou', 'tempo']);
  });
});
