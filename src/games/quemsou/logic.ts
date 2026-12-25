// ============================================================
// Regras do Quem sou eu? (sem nada de tela).
// ============================================================
import { quemJoga } from '../mimica/logic';
import type { Time } from '../../lib/times';
import type { ConfigQuemSou, Jogada, Totais } from './types';

// O baralho fica em src/lib/baralho.ts (é usado também pela Mímica)
export { montarBaralho } from '../../lib/baralho';

export const CONFIG_PADRAO_QUEMSOU: ConfigQuemSou = {
  categorias: ['famosos', 'animais', 'filmes', 'profissoes'],
  tempo: 60,
  rodadas: 1,
  modo: 'cada',
};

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
 * O iPhone mede a gravidade com o sinal trocado em relação ao Android. Para não depender do modelo,
 * comparamos com a inclinação do aparelho (beta e gama), que é igual em todos: ela diz para onde fica "cima".
 * Devolve 1 (sinal normal), -1 (trocado) ou null (não dá para saber agora).
 */
export function sinalDaGravidade(x: number, y: number, z: number, beta: number, gama: number): 1 | -1 | null {
  const b = (beta * Math.PI) / 180, g = (gama * Math.PI) / 180;
  const acordo = -x * Math.cos(b) * Math.sin(g) + y * Math.sin(b) + z * Math.cos(b) * Math.cos(g);
  if (Math.abs(acordo) < 6) return null; // celular em movimento: espera uma leitura melhor
  return acordo > 0 ? 1 : -1;
}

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

/** De quem é a vez: em roda, ou alternando os times. */
export const jogadorDaVez = (jogadores: string[], times: Time[] | null, vez: number): string =>
  times ? quemJoga(times, vez).ator : jogadores[vez % jogadores.length];

/** Quantas vezes por rodada: todos jogam (em times, o time menor repete alguém, para ficar justo). */
export const vezesPorRodada = (jogadores: string[], times: Time[] | null): number =>
  times ? times.length * Math.max(...times.map((t) => t.jogadores.length)) : jogadores.length;

export const contarAcertos = (jogadas: Jogada[]) => jogadas.filter((j) => j.resultado === 'acertou').length;

/** O sensor errou? No resumo, tocar na palavra troca entre acertou e não acertou. */
export const corrigirJogada = (jogadas: Jogada[], indice: number): Jogada[] =>
  jogadas.map((j, i) => (i === indice ? { ...j, resultado: j.resultado === 'acertou' ? 'pulou' : 'acertou' } : j));

/** Quem fez mais acertos (empatados vencem juntos). */
export function vencedores(totais: Totais): string[] {
  const maior = Math.max(0, ...Object.values(totais));
  if (maior === 0) return [];
  return Object.keys(totais).filter((n) => totais[n] === maior);
}
