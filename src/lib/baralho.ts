// ============================================================
// Baralho de palavras: usado pelos jogos que mostram uma palavra
// por vez (Quem sou eu?, Mímica…).
// ============================================================
import type { Categoria } from '../data/palavras';
import { embaralhar } from './sorteio';

// Uma carta do baralho
export type Carta = { palavra: string; categoria: string; icone: string };

/** Junta as palavras das categorias escolhidas e embaralha (as usadas há pouco vão para o fim). */
export function montarBaralho(categorias: Categoria[], escolhidas: string[], usadas: string[] = []): Carta[] {
  const cartas: Carta[] = categorias
    .filter((c) => escolhidas.includes(c.id))
    .flatMap((c) => c.palavras.map((p) => ({ palavra: p.palavra, categoria: c.nome, icone: c.icone })));
  const novas = embaralhar(cartas.filter((c) => !usadas.includes(c.palavra)));
  const repetidas = embaralhar(cartas.filter((c) => usadas.includes(c.palavra)));
  return [...novas, ...repetidas];
}
