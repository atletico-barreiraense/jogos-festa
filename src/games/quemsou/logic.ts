// ============================================================
// Regras do Quem sou eu? (sem nada de tela).
// ============================================================
import type { Categoria } from '../../data/palavras';
import { embaralhar } from '../../lib/sorteio';
import type { Carta, ConfigQuemSou, Totais } from './types';

export const CONFIG_PADRAO_QUEMSOU: ConfigQuemSou = {
  categorias: ['famosos', 'animais', 'filmes', 'profissoes'],
  tempo: 60,
  rodadas: 1,
};

/** Junta as palavras das categorias escolhidas e embaralha (as usadas há pouco vão para o fim). */
export function montarBaralho(categorias: Categoria[], escolhidas: string[], usadas: string[] = []): Carta[] {
  const cartas: Carta[] = categorias
    .filter((c) => escolhidas.includes(c.id))
    .flatMap((c) => c.palavras.map((p) => ({ palavra: p.palavra, categoria: c.nome, icone: c.icone })));
  const novas = embaralhar(cartas.filter((c) => !usadas.includes(c.palavra)));
  const repetidas = embaralhar(cartas.filter((c) => usadas.includes(c.palavra)));
  return [...novas, ...repetidas];
}

// ------------------------------------------------------------
// Sensor de movimento
// O sensor mede a gravidade em 3 direções do celular: x (para a direita),
// y (para cima) e z (saindo da tela). Com o celular em pé, z ≈ 0.
// Tela virada para o chão: z fica negativo. Para o teto: positivo.
// ------------------------------------------------------------

export const LIMITE_INCLINAR = 6.5; // |z| acima disso = inclinou bastante (~40°)
export const LIMITE_NEUTRO = 4;     // |z| abaixo disso = voltou para a posição de jogo

export type Gesto = 'acertou' | 'passou' | null;

/**
 * Lê o "z" do sensor e diz se a pessoa abaixou (acertou) ou levantou (passou) a cabeça.
 * "armado" = o celular já voltou para a posição normal depois do último gesto
 * (assim um único movimento não conta duas vezes).
 */
export function lerGesto(z: number, armado: boolean): { gesto: Gesto; armado: boolean } {
  if (!armado) return { gesto: null, armado: Math.abs(z) < LIMITE_NEUTRO };
  if (z <= -LIMITE_INCLINAR) return { gesto: 'acertou', armado: false };
  if (z >= LIMITE_INCLINAR) return { gesto: 'passou', armado: false };
  return { gesto: null, armado: true };
}

/**
 * Para que lado girar o texto para ele ficar "em pé", seja como for que o celular
 * está deitado. x e y = gravidade medida no plano da tela; anguloTela = quanto o
 * navegador já girou a tela sozinho (0, 90, 180 ou 270).
 * Devolve 0, 90, 180 ou -90 graus (girando no sentido horário).
 */
export function anguloTexto(x: number, y: number, anguloTela = 0): number {
  const graus = (Math.atan2(x, y) * 180) / Math.PI - anguloTela;
  const reto = Math.round(graus / 90) * 90;
  const normalizado = ((reto % 360) + 360) % 360; // 0..359
  return normalizado === 270 ? -90 : normalizado;
}

/** Quem fez mais acertos (empatados vencem juntos). */
export function vencedores(totais: Totais): string[] {
  const maior = Math.max(0, ...Object.values(totais));
  if (maior === 0) return [];
  return Object.keys(totais).filter((n) => totais[n] === maior);
}
