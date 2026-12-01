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

// ============================================================
// 🎲 "Não sei o que jogar": sorteia uma brincadeira.
// ============================================================

/** As brincadeiras que podem sair: dá para jogar com essa turma, e a última jogada fica de fora. */
export function candidatasDoSorteio(jogos: FichaDoJogo[], totalJogadores: number, ultima?: string): FichaDoJogo[] {
  const cabem = jogos.filter((j) => j.minJogadores <= Math.max(totalJogadores, 2));
  const lista = cabem.length > 0 ? cabem : jogos;
  const semUltima = lista.filter((j) => j.id !== ultima);
  return semUltima.length > 0 ? semUltima : lista;
}

/** Escolhe uma das candidatas. */
export function sortearBrincadeira(candidatas: FichaDoJogo[], aleatorio: () => number = Math.random): FichaDoJogo {
  return candidatas[Math.min(candidatas.length - 1, Math.floor(aleatorio() * candidatas.length))];
}

/**
 * A roleta: a sequência de ícones que passam até parar na sorteada, e a espera (ms) antes de cada um.
 * Começa rápido e vai freando, como uma roleta de verdade.
 */
export function passosDaRoleta(candidatas: FichaDoJogo[], sorteada: FichaDoJogo, voltas = 18): { jogo: FichaDoJogo; espera: number }[] {
  const fim = candidatas.indexOf(sorteada);
  const inicio = ((fim - voltas) % candidatas.length + candidatas.length) % candidatas.length;
  return Array.from({ length: voltas + 1 }, (_, i) => ({
    jogo: candidatas[(inicio + i) % candidatas.length],
    espera: Math.round(45 + 330 * (i / voltas) ** 2.2),
  }));
}
