// ============================================================
// Regras do Quem é mais provável… (sem nada de tela).
// ============================================================
import perguntas from '../../data/provavel/perguntas.json';
import { embaralhar } from '../../lib/sorteio';
import type { ConfigProvavel, Titulos } from './types';

export const LEVES: string[] = perguntas.leve;
export const APIMENTADAS: string[] = perguntas.apimentado;

export const CONFIG_PADRAO_PROVAVEL: ConfigProvavel = { modo: 'apontar', apimentado: false, quantidade: 10 };

/** Sorteia as perguntas da partida (evitando as que saíram há pouco). */
export function sortearPerguntas(config: ConfigProvavel, usadas: string[] = []): string[] {
  const todas = config.apimentado ? [...LEVES, ...APIMENTADAS] : LEVES;
  const novas = embaralhar(todas.filter((p) => !usadas.includes(p)));
  const repetidas = embaralhar(todas.filter((p) => usadas.includes(p)));
  return [...novas, ...repetidas].slice(0, config.quantidade);
}

/** Dá o título da pergunta para quem foi escolhido (empate: todos os empatados). */
export function darTitulo(titulos: Titulos, ganhadores: string[], pergunta: string): Titulos {
  const novo = { ...titulos };
  for (const g of ganhadores) novo[g] = [...(novo[g] ?? []), pergunta];
  return novo;
}

/** Quem tem mais títulos primeiro. */
export function ranking(jogadores: string[], titulos: Titulos): string[] {
  return [...jogadores].sort((a, b) => (titulos[b]?.length ?? 0) - (titulos[a]?.length ?? 0));
}

/** Quem levou mais títulos (empate: todos; sem títulos: ninguém). */
export function campeoes(jogadores: string[], titulos: Titulos): string[] {
  const maior = Math.max(0, ...jogadores.map((j) => titulos[j]?.length ?? 0));
  return maior === 0 ? [] : ranking(jogadores, titulos).filter((j) => (titulos[j]?.length ?? 0) === maior);
}

/** Conta os votos do modo secreto e devolve quem teve mais (empate: todos). */
export function maisVotadosSecreto(votos: Record<string, string>): { ganhadores: string[]; contagem: Record<string, number> } {
  const contagem: Record<string, number> = {};
  for (const alvo of Object.values(votos)) contagem[alvo] = (contagem[alvo] ?? 0) + 1;
  const maior = Math.max(0, ...Object.values(contagem));
  return { ganhadores: Object.keys(contagem).filter((n) => contagem[n] === maior && maior > 0), contagem };
}
