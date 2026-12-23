// ============================================================
// 💤 "Fora hoje": quem está no grupo, mas não vai jogar agora.
// A pessoa continua cadastrada, com placar e tudo. Só não entra nas
// brincadeiras até voltar (ou depois de 12 horas: a lista se apaga sozinha).
// ============================================================
import type { Jogador } from './jogadores';

export type Ausentes = { nomes: string[]; quando: number };

export const NINGUEM_FORA: Ausentes = { nomes: [], quando: 0 };

/** Horas sem mexer na lista até todo mundo voltar sozinho. */
export const VALIDADE_AUSENTES = 12 * 60 * 60 * 1000;

/** Quem está fora agora (só nomes que existem, e só se a lista ainda valer). */
export function quemEstaFora(salvo: unknown, jogadores: Jogador[], agora = Date.now()): string[] {
  const a = salvo as Partial<Ausentes> | null;
  if (!a || !Array.isArray(a.nomes) || typeof a.quando !== 'number' || agora - a.quando >= VALIDADE_AUSENTES) return [];
  return jogadores.map((j) => j.nome).filter((n) => a.nomes!.includes(n));
}

/** Liga/desliga alguém. */
export const alternarPresenca = (fora: string[], nome: string): string[] =>
  (fora.includes(nome) ? fora.filter((n) => n !== nome) : [...fora, nome]);
