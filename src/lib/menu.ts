// ============================================================
// O menu da tela inicial: filtros, favoritas e "jogar de novo".
// (Só regras: as telas ficam em HomeScreen.tsx.)
// ============================================================
import type { FichaDoJogo, GrupoDoJogo } from '../games/tipos';

export type Filtro = 'todas' | 'favoritas' | GrupoDoJogo;

export const FILTROS: { id: Filtro; nome: string }[] = [
  { id: 'todas', nome: 'Todas' },
  { id: 'favoritas', nome: '⭐ Favoritas' },
  { id: 'rapida', nome: '⚡ Rápidas' },
  { id: 'times', nome: '🤝 Em times' },
  { id: 'segredo', nome: '🕵️ Segredo e blefe' },
  { id: 'raciocinio', nome: '🧠 Raciocínio' },
  { id: 'rir', nome: '😂 Para rir' },
];

export const MAX_RECENTES = 3;

/** As brincadeiras que aparecem com o filtro escolhido (favoritas sempre primeiro). */
export function jogosDoMenu(jogos: FichaDoJogo[], filtro: Filtro, favoritas: string[]): FichaDoJogo[] {
  const lista = jogos.filter((j) =>
    filtro === 'todas' ? true : filtro === 'favoritas' ? favoritas.includes(j.id) : (j.grupos ?? []).includes(filtro));
  // Favoritas na frente, mantendo a ordem do cardápio entre elas
  return [...lista].sort((a, b) => Number(favoritas.includes(b.id)) - Number(favoritas.includes(a.id)));
}

/** Liga/desliga uma favorita. */
export function alternarFavorita(favoritas: string[], id: string): string[] {
  return favoritas.includes(id) ? favoritas.filter((f) => f !== id) : [...favoritas, id];
}

/** Guarda que uma brincadeira foi aberta agora (a mais recente fica na frente). */
export function registrarRecente(recentes: string[], id: string): string[] {
  return [id, ...recentes.filter((r) => r !== id)].slice(0, MAX_RECENTES);
}
