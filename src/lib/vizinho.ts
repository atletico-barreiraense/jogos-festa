// A conta por trás das setas: dado onde está o item escolhido, qual é o próximo naquela direção?
export type Direcao = 'cima' | 'baixo' | 'esquerda' | 'direita';
export type Caixa = { x: number; y: number; w: number; h: number };

/** Posição (na lista) do melhor vizinho naquela direção, ou -1 se não houver nenhum. */
export function vizinho(atual: Caixa, outras: Caixa[], direcao: Direcao): number {
  const deitado = direcao === 'esquerda' || direcao === 'direita';
  const sentido = direcao === 'direita' || direcao === 'baixo' ? 1 : -1;
  // "frente" = o eixo da seta; "lado" = o outro eixo
  const frente = (c: Caixa) => (deitado ? [c.x, c.x + c.w] : [c.y, c.y + c.h]);
  const lado = (c: Caixa) => (deitado ? [c.y, c.y + c.h] : [c.x, c.x + c.w]);
  const meio = ([a, b]: number[]) => (a + b) / 2;
  const [f1, f2] = frente(atual), l = lado(atual);

  let melhor = -1, menor = Infinity;
  outras.forEach((c, i) => {
    const [c1, c2] = frente(c), cl = lado(c);
    // Precisa começar depois da metade do item atual, no sentido da seta
    const vale = sentido > 0 ? c1 >= meio([f1, f2]) : c2 <= meio([f1, f2]);
    if (!vale) return;
    const distancia = Math.abs(sentido > 0 ? c1 - f2 : f1 - c2);
    const desvio = Math.max(0, cl[0] - l[1], l[0] - cl[1]);       // 0 = está na mesma linha (ou coluna)
    const nota = distancia + desvio * 3 + Math.abs(meio(cl) - meio(l)) * 0.2;
    if (nota < menor) { menor = nota; melhor = i; }
  });
  return melhor;
}
