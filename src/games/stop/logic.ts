// ============================================================
// Regras do Stop relâmpago (sem nada de tela: fácil de testar).
// ============================================================
import dados from '../../data/stop/categorias.json';
import type { Categoria, ConfigStop } from './types';

export const CATEGORIAS: Categoria[] = dados.categorias;
export const MIN_JOGADORES_STOP = 2;
export const TEMPO_MINIMO = 3;

/** Letras comuns (sempre) e difíceis (opcional). K, W, X e Y ficam de fora. */
export const LETRAS_COMUNS = 'ABCDEFGLMNPRSTV'.split('');
export const LETRAS_DIFICEIS = 'HIJOQUZ'.split('');

export const CONFIG_PADRAO_STOP: ConfigStop = { tempo: 8, vidas: 3, acelerar: true, dificeis: false };

/** Sorteia uma letra (diferente da anterior). */
export function sortearLetra(config: ConfigStop, anterior: string | null, aleatorio: () => number = Math.random): string {
  const letras = [...LETRAS_COMUNS, ...(config.dificeis ? LETRAS_DIFICEIS : [])].filter((l) => l !== anterior);
  return letras[Math.floor(aleatorio() * letras.length)];
}

/** Sorteia uma categoria que ainda não saiu com esta letra. */
export function sortearCategoria(usadas: string[], aleatorio: () => number = Math.random, lista: Categoria[] = CATEGORIAS): Categoria {
  const livres = lista.filter((c) => !usadas.includes(c.nome));
  const opcoes = livres.length ? livres : lista;
  return opcoes[Math.floor(aleatorio() * opcoes.length)];
}

/** Segundos para responder na letra número "n" (a primeira é 0). */
export function tempoDaLetra(config: ConfigStop, n: number): number {
  return config.acelerar ? Math.max(TEMPO_MINIMO, config.tempo - n) : config.tempo;
}

/** Quem ainda está no jogo (com vidas), na ordem da roda. */
export function vivos(jogadores: string[], vidas: Record<string, number>): string[] {
  return jogadores.filter((j) => (vidas[j] ?? 0) > 0);
}

/** O próximo da roda que ainda está no jogo. */
export function proximoVivo(jogadores: string[], vidas: Record<string, number>, atual: string): string {
  const i = jogadores.indexOf(atual);
  for (let k = 1; k <= jogadores.length; k++) {
    const j = jogadores[(i + k) % jogadores.length];
    if ((vidas[j] ?? 0) > 0) return j;
  }
  return atual;
}

/** Tira uma vida de alguém. */
export function perderVida(vidas: Record<string, number>, quem: string): Record<string, number> {
  return { ...vidas, [quem]: Math.max(0, (vidas[quem] ?? 0) - 1) };
}

/** Sobrou só um? Esse é o vencedor. */
export function vencedor(jogadores: string[], vidas: Record<string, number>): string | null {
  const restam = vivos(jogadores, vidas);
  return restam.length === 1 ? restam[0] : null;
}
