// ============================================================
// Regras do Termômetro (sem nada de tela: fácil de testar).
// Posições na escala vão de 0 (ponta esquerda) a 100 (ponta direita).
// ============================================================
import dados from '../../data/termometro/escalas.json';
import { embaralhar } from '../../lib/sorteio';
import type { Time } from '../../lib/times';
import type { ConfigTermometro, Escala } from './types';

export const ESCALAS: Escala[] = dados.escalas;
export const MIN_JOGADORES_TERMOMETRO = 2;

export const CONFIG_PADRAO_TERMOMETRO: ConfigTermometro = { modo: 'juntos', rodadas: 8, tempo: 0 };

/** As faixas de pontos em volta do alvo: distância máxima -> pontos. */
export const FAIXAS = [
  { distancia: 4, pontos: 4 },   // na mosca
  { distancia: 10, pontos: 3 },
  { distancia: 16, pontos: 2 },
];
export const PONTOS_MAXIMOS = FAIXAS[0].pontos;

/** Pontos de um palpite: quanto mais perto do alvo, mais pontos. */
export function pontuar(alvo: number, palpite: number): number {
  const d = Math.abs(alvo - palpite);
  return FAIXAS.find((f) => d <= f.distancia)?.pontos ?? 0;
}

/** Sorteia o alvo secreto (longe das pontas, para a faixa de pontos caber inteira). */
export function sortearAlvo(aleatorio: () => number = Math.random): number {
  return Math.round(6 + aleatorio() * 88);
}

/** Sorteia uma escala que ainda não saiu neste perfil (quando acabam, recomeça). */
export function sortearEscala(usadas: string[], lista: Escala[] = ESCALAS, evitar?: Escala): Escala {
  const chave = (e: Escala) => `${e.esquerda}|${e.direita}`;
  const livres = lista.filter((e) => !usadas.includes(chave(e)) && (!evitar || chave(e) !== chave(evitar)));
  return embaralhar(livres.length ? livres : lista.filter((e) => !evitar || chave(e) !== chave(evitar)))[0];
}
export const chaveEscala = (e: Escala) => `${e.esquerda}|${e.direita}`;

/** Total de dicas: no modo times, arredonda para cima para todos os times jogarem o mesmo tanto. */
export function totalDeVezes(config: ConfigTermometro, quantosTimes: number): number {
  return config.modo === 'times' ? Math.ceil(config.rodadas / quantosTimes) * quantosTimes : config.rodadas;
}

/** Quem dá a dica na vez número "vez" (0, 1, 2…). */
export function quemDaDica(config: ConfigTermometro, jogadores: string[], times: Time[], vez: number): { pessoa: string; indiceTime: number } {
  if (config.modo === 'juntos') return { pessoa: jogadores[vez % jogadores.length], indiceTime: 0 };
  const indiceTime = vez % times.length;
  const time = times[indiceTime];
  return { pessoa: time.jogadores[Math.floor(vez / times.length) % time.jogadores.length], indiceTime };
}

/** Avaliação do grupo no modo "todos juntos" (pela porcentagem dos pontos possíveis). */
export function avaliacao(pontos: number, vezes: number): { emoji: string; titulo: string } {
  const p = vezes ? pontos / (vezes * PONTOS_MAXIMOS) : 0;
  if (p >= 0.8) return { emoji: '🧠', titulo: 'Sintonia total! Vocês leem mentes.' };
  if (p >= 0.6) return { emoji: '🔥', titulo: 'Mandaram muito bem!' };
  if (p >= 0.4) return { emoji: '😎', titulo: 'Boa sintonia!' };
  if (p >= 0.2) return { emoji: '🤔', titulo: 'Dá para melhorar…' };
  return { emoji: '🙈', titulo: 'Cada um numa frequência diferente!' };
}

// ---------- Geometria do medidor (meia-lua) ----------
/** Ângulo (em radianos) de uma posição: 0 = ponta esquerda (180°), 100 = ponta direita (0°). */
export function anguloDe(valor: number): number {
  return Math.PI - (valor / 100) * Math.PI;
}

/** Posição na escala a partir de um ponto tocado (em relação ao centro do medidor). */
export function valorDoPonto(dx: number, dy: number): number {
  // dy positivo = para cima. Abaixo do centro, gruda na ponta mais próxima.
  let angulo = Math.atan2(dy, dx);
  if (angulo < 0) angulo = dx < 0 ? Math.PI : 0;
  return Math.round(Math.min(100, Math.max(0, ((Math.PI - angulo) / Math.PI) * 100)));
}
