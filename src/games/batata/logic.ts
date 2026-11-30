// ============================================================
// Regras da Batata quente (sem nada de tela).
// ============================================================
import temas from '../../data/batata/temas.json';
import { sortearUm } from '../../lib/sorteio';
import type { ConfigBatata, DuracaoBatata, Vidas } from './types';

export const TEMAS: string[] = temas.temas;

export const CONFIG_PADRAO_BATATA: ConfigBatata = { modo: 'mao', duracao: 'media', vidas: 2 };

/** Faixa de tempo (em segundos) de cada duração. O tempo exato é sorteado e fica secreto. */
export const FAIXAS: Record<DuracaoBatata, [number, number]> = {
  curta: [10, 25],
  media: [20, 45],
  longa: [35, 70],
};

/** Sorteia quantos milissegundos a bomba vai durar. */
export function sortearTempoBomba(duracao: DuracaoBatata, aleatorio = Math.random): number {
  const [min, max] = FAIXAS[duracao];
  return Math.round((min + aleatorio() * (max - min)) * 1000);
}

/** Sorteia um tema, evitando os que saíram há pouco. */
export function sortearTema(recentes: string[]): string {
  const novos = TEMAS.filter((t) => !recentes.includes(t));
  return sortearUm(novos.length > 0 ? novos : TEMAS);
}

/** Todos começam com a mesma quantidade de vidas. */
export function vidasIniciais(jogadores: string[], vidas: number): Vidas {
  return Object.fromEntries(jogadores.map((j) => [j, vidas]));
}

/** Quem ainda está no jogo (com vidas), na ordem da roda. */
export function vivos(jogadores: string[], vidas: Vidas): string[] {
  return jogadores.filter((j) => (vidas[j] ?? 0) > 0);
}

/** Próximo da roda (pulando quem já saiu). */
export function proximo(jogadores: string[], vidas: Vidas, atual: string): string {
  const restantes = vivos(jogadores, vidas);
  if (restantes.length === 0) return atual;
  const i = jogadores.indexOf(atual);
  for (let passo = 1; passo <= jogadores.length; passo++) {
    const candidato = jogadores[(i + passo) % jogadores.length];
    if ((vidas[candidato] ?? 0) > 0) return candidato;
  }
  return atual;
}

/** Tira uma vida de quem ficou com a batata. */
export function perderVida(vidas: Vidas, quem: string): Vidas {
  return { ...vidas, [quem]: Math.max(0, (vidas[quem] ?? 0) - 1) };
}

/** Sobrou só um? Então ele venceu. */
export function vencedor(jogadores: string[], vidas: Vidas): string | null {
  const restantes = vivos(jogadores, vidas);
  return restantes.length === 1 ? restantes[0] : null;
}
