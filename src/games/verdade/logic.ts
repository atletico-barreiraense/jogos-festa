// ============================================================
// Regras do Verdade ou desafio (sem nada de tela).
// ============================================================
import cartas from '../../data/verdade/cartas.json';
import { sortearUm } from '../../lib/sorteio';
import type { Carta, ConfigVerdade, Nivel, PlacarVerdade, Tipo } from './types';

export const NIVEIS: Nivel[] = ['familia', 'amigos', 'ousado'];
export const CARTAS = cartas as Record<Nivel, { verdades: string[]; desafios: string[] }>;

export const CONFIG_PADRAO_VERDADE: ConfigVerdade = { nivel: 'familia', rodadas: 20 };

/** Escolheu verdade tantas vezes seguidas? Então a próxima tem que ser desafio. */
export const MAX_VERDADES_SEGUIDAS = 2;

/** Textos do tipo escolhido, do nível escolhido e dos anteriores. */
export function textosDisponiveis(nivel: Nivel, tipo: Tipo): string[] {
  const ate = NIVEIS.slice(0, NIVEIS.indexOf(nivel) + 1);
  return ate.flatMap((n) => (tipo === 'verdade' ? CARTAS[n].verdades : CARTAS[n].desafios));
}

/** Desafios com tempo: "por 30 segundos" vira um cronômetro de 30 s. */
export function segundosDo(texto: string): number | null {
  const achado = texto.match(/(\d+)\s*segundos/);
  return achado ? Number(achado[1]) : null;
}

/** Troca {alguem} pelo nome de outro jogador (nunca a própria pessoa). */
export function preencher(texto: string, quem: string, jogadores: string[]): string {
  const outros = jogadores.filter((j) => j !== quem);
  return texto.replace(/\{alguem\}/g, () => sortearUm(outros.length > 0 ? outros : jogadores));
}

/** Sorteia uma carta (evitando as que saíram há pouco). */
export function sortearCarta(config: ConfigVerdade, tipo: Tipo, quem: string, jogadores: string[], usadas: string[]): Carta {
  const todos = textosDisponiveis(config.nivel, tipo);
  const novos = todos.filter((t) => !usadas.includes(t));
  const original = sortearUm(novos.length > 0 ? novos : todos);
  return { tipo, texto: preencher(original, quem, jogadores), segundos: segundosDo(original) };
}

/** Sorteia quem vai jogar (a garrafa nunca para na mesma pessoa duas vezes seguidas). */
export function girarGarrafa(jogadores: string[], anterior: string | null): string {
  const opcoes = jogadores.filter((j) => j !== anterior);
  return sortearUm(opcoes.length > 0 ? opcoes : jogadores);
}

/** Registra o resultado: cumpriu (+1 ponto) ou arregou (+1 galinha). */
export function registrar(placar: PlacarVerdade, quem: string, cumpriu: boolean): PlacarVerdade {
  const atual = placar[quem] ?? { pontos: 0, galinhas: 0 };
  return { ...placar, [quem]: cumpriu ? { ...atual, pontos: atual.pontos + 1 } : { ...atual, galinhas: atual.galinhas + 1 } };
}

/** Quem tem mais (pontos ou galinhas); empatados aparecem juntos; ninguém se for zero. */
export function lideres(placar: PlacarVerdade, campo: 'pontos' | 'galinhas'): string[] {
  const maior = Math.max(0, ...Object.values(placar).map((p) => p[campo]));
  if (maior === 0) return [];
  return Object.keys(placar).filter((n) => placar[n][campo] === maior);
}
