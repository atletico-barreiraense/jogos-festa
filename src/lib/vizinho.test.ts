import { describe, expect, it } from 'vitest';
import { vizinho, type Caixa } from './vizinho';

const c = (x: number, y: number, w = 100, h = 60): Caixa => ({ x, y, w, h });

describe('setas do teclado e do controle', () => {
  // 0 1 2
  // 3 4 5
  const grade = [c(0, 0), c(110, 0), c(220, 0), c(0, 70), c(110, 70), c(220, 70)];

  it('anda para o item do lado, de cima e de baixo', () => {
    expect(vizinho(grade[1], grade, 'direita')).toBe(2);
    expect(vizinho(grade[1], grade, 'esquerda')).toBe(0);
    expect(vizinho(grade[1], grade, 'baixo')).toBe(4);
    expect(vizinho(grade[4], grade, 'cima')).toBe(1);
  });

  it('na ponta, não há para onde ir', () => {
    expect(vizinho(grade[0], grade, 'esquerda')).toBe(-1);
    expect(vizinho(grade[0], grade, 'cima')).toBe(-1);
    expect(vizinho(grade[5], grade, 'direita')).toBe(-1);
    expect(vizinho(grade[5], grade, 'baixo')).toBe(-1);
    expect(vizinho(grade[0], [], 'baixo')).toBe(-1);
  });

  it('o botão largo lá embaixo é alcançado de qualquer coluna', () => {
    const itens = [...grade, c(0, 200, 320, 60)];
    expect(vizinho(grade[3], itens, 'baixo')).toBe(6);
    expect(vizinho(grade[5], itens, 'baixo')).toBe(6);
  });

  it('a estrela dentro do cartão não rouba a vez do cartão seguinte', () => {
    const estrela = c(65, 5, 30, 30);
    const itens = [estrela, ...grade];
    expect(vizinho(grade[0], itens, 'direita')).toBe(2); // o cartão do lado
    expect(vizinho(grade[3], itens, 'cima')).toBe(1);    // o cartão de cima, e não a estrela dele
  });
});
